import React, { useRef, useState } from 'react';
import api from '../../services/api';
import { useAdminLanguage } from '../../context/useAdminLanguage';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export default function ImageUrlUploadField({
  label,
  value = '',
  onChangeUrl,
  placeholder,
  error = '',
  required = false,
  helperText = '',
  previewHeight = 140,
}) {
  const { adminLang } = useAdminLanguage();
  const isMr = adminLang === 'mr';
  const resolvedPlaceholder = placeholder || (isMr ? 'https://... किंवा फोटो अपलोड करा' : 'https://... or upload a photo');
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadSuccess, setUploadSuccess] = useState('');

  const resolvedPreviewSrc = (() => {
    const trimmed = String(value || '').trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('/uploads/')) {
      const apiBase = (api.defaults?.baseURL || '').replace(/\/api(\/v1)?\/?$/, '');
      return `${apiBase}${trimmed}`;
    }
    return trimmed;
  })();

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError('');
    setUploadSuccess('');

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setUploadError(isMr ? 'फक्त PNG, JPG, JPEG आणि WebP फोटो अपलोड करता येतात.' : 'Only PNG, JPG, JPEG, and WebP images are allowed.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setUploadError(isMr ? 'फोटोचा आकार ५ MB किंवा त्यापेक्षा कमी असावा.' : 'Image size must be 5 MB or less.');
      return;
    }

    setUploading(true);
    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error(isMr ? 'फोटो वाचताना त्रुटी आली.' : 'Failed to read image file.'));
        reader.readAsDataURL(file);
      });

      const res = await api.post('/admin/upload/image', {
        fileName: file.name,
        mimeType: file.type,
        data: base64Data,
      });

      const uploaded = res?.data?.data;
      if (uploaded?.url) {
        onChangeUrl(uploaded.url, uploaded.publicId || '');
        setUploadSuccess(isMr ? 'फोटो यशस्वीरित्या अपलोड झाला.' : 'Photo uploaded successfully.');
      } else {
        throw new Error(isMr ? 'सर्व्हरकडून अवैध प्रतिसाद आला.' : 'Invalid upload response from server.');
      }
    } catch (err) {
      setUploadError(err?.response?.data?.message || err.message || (isMr ? 'फोटो अपलोड अयशस्वी झाले.' : 'Photo upload failed.'));
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setUploadError('');
    setUploadSuccess('');
    onChangeUrl('', '');
  };

  return (
    <div className="mb-3">
      {label && (
        <label className="form-label fw-semibold small">
          {label} {required && <span className="text-danger">*</span>}
        </label>
      )}

      <div className="input-group">
        <input
          type="text"
          className={`form-control ${error || uploadError ? 'is-invalid' : ''}`}
          placeholder={resolvedPlaceholder}
          value={value || ''}
          onChange={(e) => {
            setUploadError('');
            setUploadSuccess('');
            onChangeUrl(e.target.value, '');
          }}
        />
        <button
          type="button"
          className="btn btn-outline-primary"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <>
              <span className="spinner-border spinner-border-sm me-1" role="status"></span>
              {isMr ? 'अपलोड होत आहे...' : 'Uploading...'}
            </>
          ) : (
            <>
              <i className="bi bi-cloud-upload me-1"></i>
              {value ? (isMr ? 'फोटो बदला' : 'Replace Photo') : (isMr ? 'फोटो अपलोड करा' : 'Upload Photo')}
            </>
          )}
        </button>
        {value && (
          <button
            type="button"
            className="btn btn-outline-danger"
            disabled={uploading}
            onClick={handleRemove}
            title={isMr ? 'फोटो काढा' : 'Remove Image'}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="d-none"
        onChange={handleFileSelected}
      />

      {helperText && <div className="form-text">{helperText}</div>}
      {error && <div className="text-danger small mt-1">{error}</div>}
      {uploadError && <div className="text-danger small mt-1">{uploadError}</div>}
      {uploadSuccess && <div className="text-success small mt-1">{uploadSuccess}</div>}

      {resolvedPreviewSrc && (
        <div className="mt-2 p-2 bg-light rounded border d-inline-block">
          <img
            src={resolvedPreviewSrc}
            alt="Preview"
            style={{ maxHeight: `${previewHeight}px`, maxWidth: '100%', objectFit: 'contain' }}
            className="rounded"
          />
        </div>
      )}
    </div>
  );
}

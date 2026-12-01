import { useState, useEffect } from 'react';
import { useAdminLanguage } from '../../../context/useAdminLanguage';
import { generateSlug } from '../../../services/packageAdminService';

const EMPTY_MENU_COURSE = {
  category: { en: '', mr: '' },
  items: { en: '', mr: '' },
  isAlternative: false,
};

const DEFAULT_FORM = {
  nameEn: '',
  nameMr: '',
  taglineEn: '',
  taglineMr: '',
  category: 'basic',
  packageType: 'with-material',
  shortDescEn: '',
  shortDescMr: '',
  fullDescEn: '',
  fullDescMr: '',
  minGuests: 50,
  maxGuests: 1000,
  fixedGuests: 100,
  priceAmount: '',
  currency: 'INR',
  priceType: 'fixed',
  pricingBasis: 'fixed_package',
  priceNotesEn: '',
  priceNotesMr: '',
  serviceTypes: ['with_material'],
  sampleMenuStructure: [
    {
      category: { en: 'Bhaji (भाजी)', mr: 'भाजी' },
      items: { en: '1 Type (Batata / Mix Veg / Chana)', mr: '१ प्रकार (बटाटा / मिक्स व्हेज / चवळी)' },
      isAlternative: false,
    },
    {
      category: { en: 'Rice (भात)', mr: 'भात' },
      items: { en: '1 Type (Steamed Rice)', mr: '१ प्रकार (साधा भात)' },
      isAlternative: false,
    },
    {
      category: { en: 'Chapati OR Puri (पोळी किंवा पुरी)', mr: 'पोळी किंवा पुरी' },
      items: { en: 'Choose Any One', mr: 'पोळी किंवा पुरी यापैकी एक पर्याय' },
      isAlternative: true,
    },
  ],
  inclusionsEn: [''],
  inclusionsMr: [''],
  exclusionsEn: [''],
  exclusionsMr: [''],
  termsEn: '',
  termsMr: '',
  imageUrl: '',
  displayOrder: 1,
  featured: false,
  status: 'draft',
  slug: '',
};

export default function PackageModal({
  isOpen,
  initialData = null,
  onClose,
  onSave,
}) {
  const { at, adminLang } = useAdminLanguage();
  const t = at?.packageAdmin || {};

  const isEdit = !!initialData?.id;
  const [activeTab, setActiveTab] = useState('basic');
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        nameEn: initialData.name?.en || '',
        nameMr: initialData.name?.mr || '',
        taglineEn: initialData.tagline?.en || '',
        taglineMr: initialData.tagline?.mr || '',
        category: initialData.category || 'custom',
        packageType: initialData.packageType || 'with-material',
        shortDescEn: initialData.shortDescription?.en || '',
        shortDescMr: initialData.shortDescription?.mr || '',
        fullDescEn: initialData.description?.en || '',
        fullDescMr: initialData.description?.mr || '',
        minGuests: initialData.guestCount?.min || initialData.minimumGuests || 50,
        maxGuests: initialData.guestCount?.max || 1000,
        fixedGuests: initialData.guestCount?.fixed || initialData.price?.guestBase || 100,
        priceAmount: initialData.price?.amount ?? initialData.pricing?.amount ?? '',
        currency: initialData.price?.currency || initialData.pricing?.currency || 'INR',
        priceType: initialData.pricing?.priceType || 'fixed',
        pricingBasis: initialData.price?.pricingBasis || 'fixed_package',
        priceNotesEn: initialData.price?.notes?.en || '',
        priceNotesMr: initialData.price?.notes?.mr || '',
        serviceTypes: initialData.serviceTypes?.length ? initialData.serviceTypes : ['with_material'],
        sampleMenuStructure:
          initialData.sampleMenuStructure && initialData.sampleMenuStructure.length > 0
            ? initialData.sampleMenuStructure.map((row) => ({
                category: { en: row.category?.en || '', mr: row.category?.mr || '' },
                items: { en: row.items?.en || '', mr: row.items?.mr || '' },
                isAlternative: !!row.isAlternative,
              }))
            : [{ ...EMPTY_MENU_COURSE }],
        inclusionsEn:
          initialData.inclusions?.en && initialData.inclusions.en.length > 0
            ? initialData.inclusions.en
            : [''],
        inclusionsMr:
          initialData.inclusions?.mr && initialData.inclusions.mr.length > 0
            ? initialData.inclusions.mr
            : [''],
        exclusionsEn:
          initialData.exclusions?.en && initialData.exclusions.en.length > 0
            ? initialData.exclusions.en
            : [''],
        exclusionsMr:
          initialData.exclusions?.mr && initialData.exclusions.mr.length > 0
            ? initialData.exclusions.mr
            : [''],
        termsEn: initialData.terms?.en || initialData.conditions?.en || '',
        termsMr: initialData.terms?.mr || initialData.conditions?.mr || '',
        imageUrl: initialData.image?.url || '',
        displayOrder: initialData.displayOrder || 1,
        featured: !!(initialData.featured || initialData.isFeatured),
        status: initialData.status || 'draft',
        slug: initialData.slug || '',
      });
    } else {
      setFormData(DEFAULT_FORM);
    }
    setActiveTab('basic');
    setErrors({});
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleTextChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'nameEn' && !isEdit && !prev.slug) {
        next.slug = generateSlug(value);
      }
      return next;
    });

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleServiceTypeToggle = (type) => {
    setFormData((prev) => {
      const current = prev.serviceTypes || [];
      if (current.includes(type)) {
        if (current.length === 1) return prev;
        return { ...prev, serviceTypes: current.filter((item) => item !== type) };
      }
      return { ...prev, serviceTypes: [...current, type] };
    });
  };

  const handleArrayChange = (field, index, val) => {
    const list = [...formData[field]];
    list[index] = val;
    setFormData((prev) => ({ ...prev, [field]: list }));
  };

  const handleAddRow = (field) => {
    setFormData((prev) => ({ ...prev, [field]: [...prev[field], ''] }));
  };

  const handleRemoveRow = (field, index) => {
    const list = formData[field].filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, [field]: list.length > 0 ? list : [''] }));
  };

  // Package Menu Structure Handlers (User-Side sampleMenuStructure)
  const handleMenuCourseChange = (idx, section, langKey, val) => {
    setFormData((prev) => {
      const updated = prev.sampleMenuStructure.map((row, i) => {
        if (i !== idx) return row;
        if (section === 'isAlternative') {
          return { ...row, isAlternative: !!val };
        }
        return {
          ...row,
          [section]: { ...row[section], [langKey]: val },
        };
      });
      return { ...prev, sampleMenuStructure: updated };
    });
  };

  const handleAddMenuCourse = () => {
    setFormData((prev) => ({
      ...prev,
      sampleMenuStructure: [
        ...prev.sampleMenuStructure,
        { category: { en: '', mr: '' }, items: { en: '', mr: '' }, isAlternative: false },
      ],
    }));
  };

  const handleRemoveMenuCourse = (idx) => {
    setFormData((prev) => {
      const next = prev.sampleMenuStructure.filter((_, i) => i !== idx);
      return {
        ...prev,
        sampleMenuStructure: next.length > 0 ? next : [{ category: { en: '', mr: '' }, items: { en: '', mr: '' }, isAlternative: false }],
      };
    });
  };

  const validate = () => {
    const errs = {};
    if (!formData.nameEn.trim()) {
      errs.nameEn = adminLang === 'mr' ? 'इंग्रजी पॅकेजचे नाव आवश्यक आहे.' : 'English Package Name is required.';
    }
    if (!formData.displayOrder || isNaN(formData.displayOrder) || Number(formData.displayOrder) < 1) {
      errs.displayOrder = adminLang === 'mr' ? 'प्रदर्शन क्रम धन पूर्णांक असावा.' : 'Display order must be a positive integer.';
    }
    if (Number(formData.minGuests) > Number(formData.maxGuests)) {
      errs.minGuests = adminLang === 'mr' ? 'किमान पाहुणे कमाल पाहुण्यांपेक्षा जास्त नसावेत.' : 'Minimum guests cannot exceed maximum guests.';
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      if (errs.nameEn || errs.nameMr) setActiveTab('basic');
      else if (errs.minGuests) setActiveTab('pricing');
      else setActiveTab('settings');
      return;
    }

    setSubmitting(true);
    try {
      const numericAmount = formData.priceAmount !== '' && formData.priceAmount !== null
        ? parseFloat(formData.priceAmount)
        : undefined;
      const guestBase = parseInt(formData.fixedGuests, 10) || 100;
      const approxPerPerson =
        numericAmount && guestBase > 0 ? Math.round(numericAmount / guestBase) : undefined;

      const cleanedMenuStructure = formData.sampleMenuStructure
        .filter((r) => r.category.en.trim() || r.category.mr.trim() || r.items.en.trim() || r.items.mr.trim())
        .map((r) => ({
          category: { en: r.category.en.trim(), mr: r.category.mr.trim() },
          items: { en: r.items.en.trim(), mr: r.items.mr.trim() },
          isAlternative: !!r.isAlternative,
        }));

      const payload = {
        name: {
          en: formData.nameEn.trim(),
          mr: formData.nameMr.trim(),
        },
        tagline: {
          en: formData.taglineEn.trim(),
          mr: formData.taglineMr.trim(),
        },
        category: formData.category,
        packageType: formData.packageType,
        shortDescription: {
          en: formData.shortDescEn.trim(),
          mr: formData.shortDescMr.trim(),
        },
        description: {
          en: formData.fullDescEn.trim(),
          mr: formData.fullDescMr.trim(),
        },
        minimumGuests: parseInt(formData.minGuests, 10) || 50,
        guestCount: {
          min: parseInt(formData.minGuests, 10) || 50,
          max: parseInt(formData.maxGuests, 10) || 1000,
          fixed: guestBase,
          note: { en: '', mr: '' },
        },
        pricing: {
          amount: numericAmount,
          currency: formData.currency,
          priceType: formData.priceType,
        },
        price: {
          amount: numericAmount,
          currency: formData.currency,
          unit: formData.pricingBasis === 'custom_quote' ? 'custom-quote' : 'fixed',
          guestBase,
          approxPerPerson,
          pricingBasis: formData.pricingBasis,
          notes: {
            en: formData.priceNotesEn.trim(),
            mr: formData.priceNotesMr.trim(),
          },
          showPublicly: true,
        },
        serviceTypes: formData.serviceTypes,
        sampleMenuStructure: cleanedMenuStructure,
        inclusions: {
          en: formData.inclusionsEn.map((i) => i.trim()).filter(Boolean),
          mr: formData.inclusionsMr.map((i) => i.trim()).filter(Boolean),
        },
        exclusions: {
          en: formData.exclusionsEn.map((ex) => ex.trim()).filter(Boolean),
          mr: formData.exclusionsMr.map((ex) => ex.trim()).filter(Boolean),
        },
        terms: {
          en: formData.termsEn.trim(),
          mr: formData.termsMr.trim(),
        },
        image: {
          url: formData.imageUrl.trim(),
          alt: {
            en: formData.nameEn.trim(),
            mr: formData.nameMr.trim(),
          },
        },
        displayOrder: parseInt(formData.displayOrder, 10) || 1,
        featured: formData.featured,
        isFeatured: formData.featured,
        status: formData.status,
        slug: formData.slug || generateSlug(formData.nameEn),
      };

      await onSave(payload, isEdit ? initialData.id : null);
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="modal-backdrop fade show" onClick={onClose} style={{ zIndex: 1050 }}></div>

      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="package-modal-title"
        aria-modal="true"
        style={{ zIndex: 1055 }}
      >
        <div className="modal-dialog modal-dialog-centered modal-lg modal-dialog-scrollable">
          <div className="modal-content border-0 shadow rounded-4">
            <div className="modal-header border-bottom px-4 py-3 bg-light rounded-top-4">
              <h5 className="modal-title fw-bold text-dark" id="package-modal-title">
                <i
                  className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle-fill'} me-2`}
                  style={{ color: '#641e2b' }}
                ></i>
                {isEdit ? (t.modalEditTitle || 'Edit Catering Package') : (t.modalAddTitle || 'Add New Catering Package')}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={onClose}
                aria-label={t.closeBtn || 'Close modal'}
              ></button>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column overflow-hidden">
              <div className="modal-body px-4 py-3" style={{ maxHeight: '72vh', overflowY: 'auto' }}>
                {/* Tabs */}
                <ul className="nav nav-pills nav-fill mb-4 p-1 bg-light rounded-3">
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link small fw-semibold ${activeTab === 'basic' ? 'active' : ''}`}
                      style={activeTab === 'basic' ? { backgroundColor: '#641e2b' } : {}}
                      onClick={() => setActiveTab('basic')}
                    >
                      <i className="bi bi-info-circle me-1"></i> {t.tabBasic || 'Basic & Descriptions'}
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link small fw-semibold ${activeTab === 'pricing' ? 'active' : ''}`}
                      style={activeTab === 'pricing' ? { backgroundColor: '#641e2b' } : {}}
                      onClick={() => setActiveTab('pricing')}
                    >
                      <i className="bi bi-currency-rupee me-1"></i> {t.tabPricing || 'Price & People'}
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link small fw-semibold ${activeTab === 'menu' ? 'active' : ''}`}
                      style={activeTab === 'menu' ? { backgroundColor: '#641e2b' } : {}}
                      onClick={() => setActiveTab('menu')}
                    >
                      <i className="bi bi-list-stars me-1"></i> {t.tabMenu || 'Menu Structure & Terms'}
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className={`nav-link small fw-semibold ${activeTab === 'settings' ? 'active' : ''}`}
                      style={activeTab === 'settings' ? { backgroundColor: '#641e2b' } : {}}
                      onClick={() => setActiveTab('settings')}
                    >
                      <i className="bi bi-sliders me-1"></i> {t.tabSettings || 'Image & Display'}
                    </button>
                  </li>
                </ul>

                {/* Tab 1: Basic & Descriptions */}
                {activeTab === 'basic' && (
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.nameEnLabel || 'Package Name (English)'} <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={`form-control ${errors.nameEn ? 'is-invalid' : ''}`}
                        placeholder={t.nameEnPlaceholder || 'e.g. Basic Budget Package'}
                        value={formData.nameEn}
                        onChange={(e) => handleTextChange('nameEn', e.target.value)}
                      />
                      {errors.nameEn && <div className="invalid-feedback">{errors.nameEn}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.nameMrLabel || 'पॅकेजचे नाव (मराठी)'} {formData.status === 'published' && <span className="text-danger">*</span>}
                      </label>
                      <input
                        type="text"
                        className={`form-control ${errors.nameMr ? 'is-invalid' : ''}`}
                        placeholder={t.nameMrPlaceholder || 'उदा. बेसिक बजेट पॅकेज'}
                        value={formData.nameMr}
                        onChange={(e) => handleTextChange('nameMr', e.target.value)}
                      />
                      {errors.nameMr && <div className="invalid-feedback">{errors.nameMr}</div>}
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.taglineEnLabel || 'Tagline (English)'}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Simple & Affordable Catering for 100 People"
                        value={formData.taglineEn}
                        onChange={(e) => handleTextChange('taglineEn', e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.taglineMrLabel || 'टॅगलाईन (मराठी)'}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="उदा. १०० लोकांसाठी साधी व परवडणारी जेवण व्यवस्था"
                        value={formData.taglineMr}
                        onChange={(e) => handleTextChange('taglineMr', e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.categoryLabel || 'Package Tier / Category'}
                      </label>
                      <select
                        className="form-select"
                        value={formData.category}
                        onChange={(e) => handleTextChange('category', e.target.value)}
                      >
                        <option value="basic">Basic Budget Tier</option>
                        <option value="standard">Standard Budget Tier</option>
                        <option value="premium">Premium Budget Tier</option>
                        <option value="luxury">Luxury / Customized</option>
                        <option value="with-material">With Material Catering Model</option>
                        <option value="without-material">Without Material Catering Model</option>
                        <option value="custom">Custom Package</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.packageTypeLabel || 'Package Type'}
                      </label>
                      <select
                        className="form-select"
                        value={formData.packageType}
                        onChange={(e) => handleTextChange('packageType', e.target.value)}
                      >
                        <option value="with-material">{t.withMaterialOption || 'With Material'}</option>
                        <option value="without-material">{t.withoutMaterialOption || 'Without Material'}</option>
                        <option value="custom">Custom</option>
                      </select>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.shortDescEnLabel || 'Short Description (English)'}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Brief overview shown on package card..."
                        value={formData.shortDescEn}
                        onChange={(e) => handleTextChange('shortDescEn', e.target.value)}
                      ></textarea>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.shortDescMrLabel || 'संक्षिप्त माहिती (मराठी)'}
                      </label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="पॅकेज कार्डवर दिसणारा संक्षिप्त तपशील..."
                        value={formData.shortDescMr}
                        onChange={(e) => handleTextChange('shortDescMr', e.target.value)}
                      ></textarea>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.fullDescEnLabel || 'Full Description (English)'}
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Detailed explanation for package details page..."
                        value={formData.fullDescEn}
                        onChange={(e) => handleTextChange('fullDescEn', e.target.value)}
                      ></textarea>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.fullDescMrLabel || 'सविस्तर माहिती (मराठी)'}
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="पॅकेजच्या तपशील पृष्ठासाठी सविस्तर माहिती..."
                        value={formData.fullDescMr}
                        onChange={(e) => handleTextChange('fullDescMr', e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                )}

                {/* Tab 2: Price & Number of People */}
                {activeTab === 'pricing' && (
                  <div className="row g-3">
                    <div className="col-md-4">
                      <label className="form-label fw-semibold small text-dark">
                        {t.priceAmountLabel || 'Price Amount (₹)'}
                      </label>
                      <input
                        type="number"
                        min="0"
                        className="form-control"
                        placeholder="e.g. 10000"
                        value={formData.priceAmount}
                        onChange={(e) => handleTextChange('priceAmount', e.target.value)}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small text-dark">
                        {t.pricingBasisLabel || 'Pricing Basis'}
                      </label>
                      <select
                        className="form-select"
                        value={formData.pricingBasis}
                        onChange={(e) => handleTextChange('pricingBasis', e.target.value)}
                      >
                        <option value="fixed_package">{t.basisFixed || 'Fixed Package Price'}</option>
                        <option value="per_person">{t.basisPerPerson || 'Per Person / Per Plate'}</option>
                        <option value="custom_quote">Custom Quote (Price on Request)</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small text-dark">
                        Price Label Type
                      </label>
                      <select
                        className="form-select"
                        value={formData.priceType}
                        onChange={(e) => handleTextChange('priceType', e.target.value)}
                      >
                        <option value="fixed">Fixed</option>
                        <option value="starting_from">Starting From</option>
                        <option value="indicative">Indicative</option>
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small text-dark">
                        {t.fixedGuestsLabel || 'Number of People (Base Guests)'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={formData.fixedGuests}
                        onChange={(e) => handleTextChange('fixedGuests', e.target.value)}
                      />
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small text-dark">
                        {t.minGuestsLabel || 'Minimum Guests'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className={`form-control ${errors.minGuests ? 'is-invalid' : ''}`}
                        value={formData.minGuests}
                        onChange={(e) => handleTextChange('minGuests', e.target.value)}
                      />
                      {errors.minGuests && <div className="invalid-feedback">{errors.minGuests}</div>}
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold small text-dark">
                        {t.maxGuestsLabel || 'Maximum Guests'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className="form-control"
                        value={formData.maxGuests}
                        onChange={(e) => handleTextChange('maxGuests', e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.priceNotesEnLabel || 'Price Clarification Notes (English)'}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Proposed price for 100 guests (~₹100/person)"
                        value={formData.priceNotesEn}
                        onChange={(e) => handleTextChange('priceNotesEn', e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.priceNotesMrLabel || 'किमतीचे स्पष्टीकरण (मराठी)'}
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="उदा. १०० पाहुण्यांसाठी प्रस्तावित दर (~₹१००/व्यक्ती)"
                        value={formData.priceNotesMr}
                        onChange={(e) => handleTextChange('priceNotesMr', e.target.value)}
                      />
                    </div>

                    <div className="col-12">
                      <label className="form-label fw-semibold small text-dark d-block">
                        {t.serviceTypeLabel || 'Applicable Service Types'}
                      </label>
                      <div className="d-flex flex-wrap gap-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="svcWithMaterial"
                            checked={formData.serviceTypes.includes('with_material')}
                            onChange={() => handleServiceTypeToggle('with_material')}
                          />
                          <label className="form-check-label small" htmlFor="svcWithMaterial">
                            {t.withMaterialOption || 'With Material'}
                          </label>
                        </div>
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="svcWithoutMaterial"
                            checked={formData.serviceTypes.includes('without_material')}
                            onChange={() => handleServiceTypeToggle('without_material')}
                          />
                          <label className="form-check-label small" htmlFor="svcWithoutMaterial">
                            {t.withoutMaterialOption || 'Without Material'}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 3: Package Menu Structure (User Side) & Inclusions / Terms */}
                {activeTab === 'menu' && (
                  <div className="row g-3">
                    {/* Package Menu Structure */}
                    <div className="col-12">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <div>
                          <label className="form-label fw-bold small text-dark mb-0">
                            <i className="bi bi-list-stars me-1" style={{ color: '#641e2b' }}></i>
                            {t.menuStructureLabel || 'Package Menu Structure (User Side)'}
                          </label>
                          <p className="text-muted small mb-0" style={{ fontSize: '0.78rem' }}>
                            {t.menuStructureDesc || 'Define the food courses and choices shown on the package card & detail page.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          onClick={handleAddMenuCourse}
                        >
                          <i className="bi bi-plus-lg me-1"></i> {t.addMenuCourseBtn || 'Add Menu Course'}
                        </button>
                      </div>

                      <div className="d-flex flex-column gap-2">
                        {formData.sampleMenuStructure.map((course, idx) => (
                          <div key={idx} className="card border bg-light-subtle p-3 rounded-3">
                            <div className="row g-2 align-items-end">
                              <div className="col-md-6">
                                <label className="form-label small text-muted mb-1">
                                  {t.courseCatEnLabel || 'Course / Category (English)'}
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="e.g. Bhaji (भाजी) or Chapati OR Puri"
                                  value={course.category.en}
                                  onChange={(e) => handleMenuCourseChange(idx, 'category', 'en', e.target.value)}
                                />
                              </div>
                              <div className="col-md-6">
                                <label className="form-label small text-muted mb-1">
                                  {t.courseCatMrLabel || 'प्रकार / विभाग (मराठी)'}
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="उदा. भाजी किंवा पोळी किंवा पुरी"
                                  value={course.category.mr}
                                  onChange={(e) => handleMenuCourseChange(idx, 'category', 'mr', e.target.value)}
                                />
                              </div>

                              <div className="col-md-6">
                                <label className="form-label small text-muted mb-1">
                                  {t.courseItemsEnLabel || 'Items / Options (English)'}
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="e.g. 1 Type (Batata / Mix Veg / Chana)"
                                  value={course.items.en}
                                  onChange={(e) => handleMenuCourseChange(idx, 'items', 'en', e.target.value)}
                                />
                              </div>
                              <div className="col-md-6">
                                <label className="form-label small text-muted mb-1">
                                  {t.courseItemsMrLabel || 'पदार्थ / पर्याय (मराठी)'}
                                </label>
                                <input
                                  type="text"
                                  className="form-control form-control-sm"
                                  placeholder="उदा. १ प्रकार (बटाटा / मिक्स व्हेज)"
                                  value={course.items.mr}
                                  onChange={(e) => handleMenuCourseChange(idx, 'items', 'mr', e.target.value)}
                                />
                              </div>

                              <div className="col-12 d-flex justify-content-between align-items-center pt-1">
                                <div className="form-check">
                                  <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`alt-${idx}`}
                                    checked={!!course.isAlternative}
                                    onChange={(e) => handleMenuCourseChange(idx, 'isAlternative', null, e.target.checked)}
                                  />
                                  <label className="form-check-label small text-dark" htmlFor={`alt-${idx}`}>
                                    {t.isAlternativeLabel || 'Choose Any One (OR Choice)'}
                                  </label>
                                </div>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-outline-danger py-0 px-2"
                                  onClick={() => handleRemoveMenuCourse(idx)}
                                >
                                  <i className="bi bi-trash me-1"></i>{t.removeBtn || 'Remove'}
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Inclusions EN / MR */}
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.inclusionsEnLabel || 'Inclusions (English)'}
                      </label>
                      {formData.inclusionsEn.map((inc, idx) => (
                        <div key={idx} className="input-group input-group-sm mb-2">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="e.g. Skilled Cooks & Fresh Preparation"
                            value={inc}
                            onChange={(e) => handleArrayChange('inclusionsEn', idx, e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => handleRemoveRow('inclusionsEn', idx)}
                          >
                            <i className="bi bi-x"></i>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => handleAddRow('inclusionsEn')}
                      >
                        <i className="bi bi-plus"></i> {t.addInclusion || 'Add Inclusion'}
                      </button>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.inclusionsMrLabel || 'समाविष्ट बाबी (मराठी)'}
                      </label>
                      {formData.inclusionsMr.map((inc, idx) => (
                        <div key={idx} className="input-group input-group-sm mb-2">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="उदा. अनुभवी स्वयंपाकी व ताजा स्वयंपाक"
                            value={inc}
                            onChange={(e) => handleArrayChange('inclusionsMr', idx, e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-outline-danger"
                            onClick={() => handleRemoveRow('inclusionsMr', idx)}
                          >
                            <i className="bi bi-x"></i>
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => handleAddRow('inclusionsMr')}
                      >
                        <i className="bi bi-plus"></i> {t.addInclusion || 'समाविष्ट बाब जोडा'}
                      </button>
                    </div>

                    {/* Terms / Conditions */}
                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.conditionsEnLabel || 'Terms & Conditions (English)'}
                      </label>
                      <textarea
                        className="form-control form-control-sm"
                        rows="2"
                        placeholder="e.g. Choice between Chapati OR Puri must be confirmed prior..."
                        value={formData.termsEn}
                        onChange={(e) => handleTextChange('termsEn', e.target.value)}
                      ></textarea>
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">
                        {t.conditionsMrLabel || 'अटी व शर्ती (मराठी)'}
                      </label>
                      <textarea
                        className="form-control form-control-sm"
                        rows="2"
                        placeholder="उदा. पोळी किंवा पुरी यापैकी एकाची निवड आधी निश्चित करावी..."
                        value={formData.termsMr}
                        onChange={(e) => handleTextChange('termsMr', e.target.value)}
                      ></textarea>
                    </div>
                  </div>
                )}

                {/* Tab 4: Image & Display */}
                {activeTab === 'settings' && (
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="form-label fw-semibold small text-dark">
                        {t.imageUrlLabel || 'Package Image URL (Optional)'}
                      </label>
                      <input
                        type="url"
                        className="form-control"
                        placeholder="https://images.unsplash.com/..."
                        value={formData.imageUrl}
                        onChange={(e) => handleTextChange('imageUrl', e.target.value)}
                      />
                    </div>

                    <div className="col-md-6">
                      <label className="form-label fw-semibold small text-dark">URL Slug</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. basic-budget-package"
                        value={formData.slug}
                        onChange={(e) => handleTextChange('slug', e.target.value)}
                      />
                    </div>

                    <div className="col-md-3">
                      <label className="form-label fw-semibold small text-dark">
                        {t.displayOrderLabel || 'Display Order'}
                      </label>
                      <input
                        type="number"
                        min="1"
                        className={`form-control ${errors.displayOrder ? 'is-invalid' : ''}`}
                        value={formData.displayOrder}
                        onChange={(e) => handleTextChange('displayOrder', e.target.value)}
                      />
                      {errors.displayOrder && <div className="invalid-feedback">{errors.displayOrder}</div>}
                    </div>

                    <div className="col-md-3">
                      <label className="form-label fw-semibold small text-dark">
                        {t.statusLabel || 'Status'}
                      </label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={(e) => handleTextChange('status', e.target.value)}
                      >
                        <option value="draft">{t.statusDraft || 'Draft'}</option>
                        <option value="published">{t.statusPublished || 'Published'}</option>
                        <option value="unpublished">{t.statusUnpublished || 'Unpublished'}</option>
                      </select>
                    </div>

                    <div className="col-12">
                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="pkgFeaturedSwitch"
                          checked={formData.featured}
                          onChange={(e) => handleTextChange('featured', e.target.checked)}
                        />
                        <label className="form-check-label small fw-semibold" htmlFor="pkgFeaturedSwitch">
                          {t.featuredLabel || 'Highlight as Featured / Popular Package'}
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="modal-footer border-top px-4 py-3 bg-light rounded-bottom-4">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={onClose}
                  disabled={submitting}
                >
                  {t.cancelBtn || 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="btn btn-primary px-4"
                  style={{ backgroundColor: '#641e2b', borderColor: '#641e2b' }}
                  disabled={submitting}
                >
                  {submitting ? (t.savingBtn || 'Saving...') : (t.saveBtn || 'Save Package')}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

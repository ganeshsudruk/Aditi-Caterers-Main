import { Link } from 'react-router-dom';
import { useAdminLanguage } from '../../../context/useAdminLanguage';

const ACTIONS = [
  {
    path: '/admin/bookings',
    labelEn: 'All Enquiries & Bookings',
    labelMr: 'सर्व चौकशी आणि बुकिंग',
    descEn: 'Review and update received customer requests',
    descMr: 'आलेल्या ग्राहक विनंत्या तपासा आणि अद्ययावत करा',
    icon: 'bi-envelope-paper-fill',
    color: '#641e2b',
    bg: '#fcf0f2',
  },
  {
    path: '/admin/menu',
    labelEn: 'Food Menu',
    labelMr: 'खाद्य मेनू',
    descEn: 'Manage dish categories, items, and pricing',
    descMr: 'पदार्थांच्या श्रेणी, मेनू आणि दर व्यवस्थापित करा',
    icon: 'bi-egg-fried',
    color: '#d97706',
    bg: '#fef3c7',
  },
  {
    path: '/admin/packages',
    labelEn: 'Packages',
    labelMr: 'पॅकेजेस',
    descEn: 'Configure Silver, Gold & Platinum packages',
    descMr: 'सिल्व्हर, गोल्ड आणि प्लॅटिनम पॅकेजेस सेट करा',
    icon: 'bi-box-seam-fill',
    color: '#2563eb',
    bg: '#dbeafe',
  },
  {
    path: '/admin/gallery',
    labelEn: 'Gallery Photos',
    labelMr: 'गॅलरी फोटो',
    descEn: 'Manage event, food, and award photographs',
    descMr: 'कार्यक्रम, भोजन आणि पुरस्कारांचे फोटो व्यवस्थापित करा',
    icon: 'bi-images',
    color: '#059669',
    bg: '#d1fae5',
  },
  {
    path: '/admin/faqs',
    labelEn: 'FAQs',
    labelMr: 'नेहमीचे प्रश्न',
    descEn: 'Update common questions and catering answers',
    descMr: 'सामान्य प्रश्न आणि केटरिंग उत्तरे अद्ययावत करा',
    icon: 'bi-question-circle-fill',
    color: '#7c3aed',
    bg: '#ede9fe',
  },
  {
    path: '/admin/settings',
    labelEn: 'Website Settings',
    labelMr: 'वेबसाइट सेटिंग्ज',
    descEn: 'Business contact details, notice banners & hours',
    descMr: 'व्यवसाय संपर्क तपशील, वेळा आणि बॅनर सेटिंग्ज',
    icon: 'bi-gear-fill',
    color: '#475569',
    bg: '#f1f5f9',
  },
];

export default function DashboardQuickActions() {
  const { adminLang } = useAdminLanguage();
  const isMr = adminLang === 'mr';

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4 mb-4">
      <h2 className="h5 fw-bold text-dark mb-1">{isMr ? 'जलद शॉर्टकट्स' : 'Quick Shortcuts'}</h2>
      <p className="small text-muted mb-3">
        {isMr ? 'प्रशासकीय कामांसाठी त्वरित नेव्हिगेशन' : 'Instant navigation to administrative operations'}
      </p>

      <div className="row g-3">
        {ACTIONS.map((act) => (
          <div key={act.path} className="col-12 col-sm-6 col-md-4">
            <Link
              to={act.path}
              className="text-decoration-none border rounded-3 p-3 d-flex align-items-center gap-3 bg-white h-100 transition-hover"
              style={{ transition: 'all 0.2s ease' }}
            >
              <div
                className="rounded-3 d-flex align-items-center justify-content-center p-2 flex-shrink-0"
                style={{ backgroundColor: act.bg, color: act.color, width: '44px', height: '44px' }}
                aria-hidden="true"
              >
                <i className={`bi ${act.icon} fs-5`}></i>
              </div>
              <div className="min-w-0">
                <div className="fw-semibold text-dark text-truncate">{isMr ? act.labelMr : act.labelEn}</div>
                <div className="text-muted small text-truncate" style={{ fontSize: '0.78rem' }}>
                  {isMr ? act.descMr : act.descEn}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import BrandLogo from './BrandLogo';
import BookNowButton from './BookNowButton';
import { getAllServices } from '../../services/serviceService';

/**
 * MobileMenu – Right-side slide-in drawer for mobile navigation.
 *
 * Props:
 *  isOpen  – boolean
 *  onClose – callback
 */
export default function MobileMenu({ isOpen, onClose }) {
  const { t, language } = useLanguage();
  const location = useLocation();
  const [openSub, setOpenSub] = useState(null); // 'services' | 'menu' | null
  const [publishedServices, setPublishedServices] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const loadServices = () => {
      getAllServices()
        .then((data) => {
          if (isMounted && Array.isArray(data)) {
            setPublishedServices(data);
          }
        })
        .catch(() => {});
    };

    loadServices();
    window.addEventListener('services-updated', loadServices);

    return () => {
      isMounted = false;
      window.removeEventListener('services-updated', loadServices);
    };
  }, []);

  // Close drawer on route change
  useEffect(() => { onClose(); }, [location.pathname]);

  // Disable body scroll while open
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  const toggleSub = (key) => setOpenSub((prev) => (prev === key ? null : key));

  const isActive = (path) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  const getServiceLabel = (s) => {
    if (!s) return '';
    if (language === 'mr') {
      return (
        (typeof s.title?.mr === 'string' && s.title.mr.trim()) ||
        (typeof s.name?.mr === 'string' && s.name.mr.trim()) ||
        (typeof s.title?.en === 'string' && s.title.en.trim()) ||
        (typeof s.name?.en === 'string' && s.name.en.trim()) ||
        (typeof s.title === 'string' && s.title.trim()) ||
        (typeof s.name === 'string' && s.name.trim()) ||
        s.slug
      );
    }
    return (
      (typeof s.title?.en === 'string' && s.title.en.trim()) ||
      (typeof s.name?.en === 'string' && s.name.en.trim()) ||
      (typeof s.title?.mr === 'string' && s.title.mr.trim()) ||
      (typeof s.name?.mr === 'string' && s.name.mr.trim()) ||
      (typeof s.title === 'string' && s.title.trim()) ||
      (typeof s.name === 'string' && s.name.trim()) ||
      s.slug
    );
  };

  // Dynamic service items fetched directly from MongoDB via API
  const serviceItems = publishedServices
    .filter((s) => s && s.slug && (s.status === 'published' || !s.status) && s.isActive !== false)
    .map((s) => ({
      label: getServiceLabel(s),
      route: `/services/${s.slug}`,
    }));

  const menuItems = [
    { label: t.menu.breakfast,     route: '/menu/breakfast'     },
    { label: t.menu.starters,      route: '/menu/starters'      },
    { label: t.menu.mainCourse,    route: '/menu/main-course'   },
    { label: t.menu.maharashtrian, route: '/menu/maharashtrian' },
    { label: t.menu.punjabi,       route: '/menu/punjabi'       },
    { label: t.menu.southIndian,   route: '/menu/south-indian'  },
    { label: t.menu.desserts,      route: '/menu/desserts'      },
    { label: t.menu.beverages,     route: '/menu/beverages'     },
  ];

  return (
    <>
      {/* Dark overlay */}
      <div
        className={`ac-drawer-overlay ${isOpen ? 'ac-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        id="mobile-nav-drawer"
        className={`ac-drawer ${isOpen ? 'ac-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={t.aria.mainNav}
      >
        {/* Header */}
        <div className="ac-drawer-head">
          <BrandLogo />
          <button
            type="button"
            className="ac-drawer-close"
            onClick={onClose}
            aria-label={t.aria.closeMenu}
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <nav className="ac-drawer-body" aria-label={t.aria.mainNav}>

          <Link to="/"       className={`ac-drawer-link ${isActive('/')        ? 'active' : ''}`}>{t.nav.home}</Link>
          <Link to="/about"  className={`ac-drawer-link ${isActive('/about')   ? 'active' : ''}`}>{t.nav.about}</Link>

          {/* Services accordion */}
          <button
            type="button"
            className={`ac-drawer-toggle ${isActive('/services') ? 'active' : ''}`}
            onClick={() => toggleSub('services')}
            aria-expanded={openSub === 'services'}
            aria-controls="drawer-services-sub"
          >
            {t.nav.services}
            <i className="bi bi-chevron-down ac-caret" aria-hidden="true" />
          </button>
          <div
            id="drawer-services-sub"
            className={`ac-drawer-sub ${openSub === 'services' ? 'ac-open' : ''}`}
          >
            {serviceItems.length === 0 ? (
              <Link
                to="/services"
                className="ac-drawer-sub-link text-muted"
                onClick={onClose}
              >
                {t.nav.services}
              </Link>
            ) : (
              serviceItems.map(({ label, route }) => (
                <Link
                  key={route}
                  to={route}
                  className={`ac-drawer-sub-link ${location.pathname === route ? 'active' : ''}`}
                >
                  {label}
                </Link>
              ))
            )}
          </div>

          {/* Food Menu accordion */}
          <button
            type="button"
            className={`ac-drawer-toggle ${isActive('/menu') ? 'active' : ''}`}
            onClick={() => toggleSub('menu')}
            aria-expanded={openSub === 'menu'}
            aria-controls="drawer-menu-sub"
          >
            {t.nav.menu}
            <i className="bi bi-chevron-down ac-caret" aria-hidden="true" />
          </button>
          <div
            id="drawer-menu-sub"
            className={`ac-drawer-sub ${openSub === 'menu' ? 'ac-open' : ''}`}
          >
            {menuItems.map(({ label, route }) => (
              <Link
                key={route}
                to={route}
                className={`ac-drawer-sub-link ${location.pathname === route ? 'active' : ''}`}
              >
                {label}
              </Link>
            ))}
          </div>

          <Link to="/packages"  className={`ac-drawer-link ${isActive('/packages')  ? 'active' : ''}`}>{t.nav.packages}</Link>
          <Link to="/gallery"   className={`ac-drawer-link ${isActive('/gallery')   ? 'active' : ''}`}>{t.nav.gallery}</Link>
          <Link to="/awards"    className={`ac-drawer-link ${isActive('/awards')    ? 'active' : ''}`}>{t.nav.awards}</Link>
          <Link to="/contact"   className={`ac-drawer-link ${isActive('/contact')   ? 'active' : ''}`}>{t.nav.contact}</Link>

        </nav>

        {/* Footer CTA */}
        <div className="ac-drawer-foot">
          <BookNowButton fullWidth onClick={onClose} />
        </div>
      </div>
    </>
  );
}

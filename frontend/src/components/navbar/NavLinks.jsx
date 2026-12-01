import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import NavDropdown from './NavDropdown';
import { getAllServices } from '../../services/serviceService';

/**
 * NavLinks – Horizontal desktop navigation list (centre column).
 */
export default function NavLinks() {
  const { t, language } = useLanguage();
  const location  = useLocation();
  const [openKey, setOpenKey] = useState(null); // 'services' | 'menu' | null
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
        .catch((err) => {
          console.error('Failed to load services for navbar:', err);
        });
    };

    loadServices();
    window.addEventListener('services-updated', loadServices);

    return () => {
      isMounted = false;
      window.removeEventListener('services-updated', loadServices);
    };
  }, []);

  // Ensure services are fetched when dropdown is opened/hovered if not already loaded
  useEffect(() => {
    if (openKey === 'services' && publishedServices.length === 0) {
      getAllServices().then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPublishedServices(data);
        }
      });
    }
  }, [openKey, publishedServices.length]);

  const toggle = (key) => (val) =>
    setOpenKey(typeof val === 'boolean' ? (val ? key : null) : openKey === key ? null : key);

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

  // Dynamic published services from MongoDB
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
    <ul className="ac-nav-links" role="menubar" aria-label={t.aria.mainNav}>

      <li className="ac-nav-item" role="none">
        <Link to="/" role="menuitem" className={`ac-nav-link ${isActive('/') ? 'active' : ''}`}>
          {t.nav.home}
        </Link>
      </li>

      <li className="ac-nav-item" role="none">
        <Link to="/about" role="menuitem" className={`ac-nav-link ${isActive('/about') ? 'active' : ''}`}>
          {t.nav.about}
        </Link>
      </li>

      <NavDropdown
        label={t.nav.services}
        items={serviceItems}
        basePath="/services"
        isOpen={openKey === 'services'}
        onToggle={toggle('services')}
        id="dd-services"
      />

      <NavDropdown
        label={t.nav.menu}
        items={menuItems}
        basePath="/menu"
        isOpen={openKey === 'menu'}
        onToggle={toggle('menu')}
        id="dd-menu"
      />

      <li className="ac-nav-item" role="none">
        <Link to="/packages" role="menuitem" className={`ac-nav-link ${isActive('/packages') ? 'active' : ''}`}>
          {t.nav.packages}
        </Link>
      </li>

      <li className="ac-nav-item" role="none">
        <Link to="/gallery" role="menuitem" className={`ac-nav-link ${isActive('/gallery') ? 'active' : ''}`}>
          {t.nav.gallery}
        </Link>
      </li>

      <li className="ac-nav-item" role="none">
        <Link to="/awards" role="menuitem" className={`ac-nav-link ${isActive('/awards') ? 'active' : ''}`}>
          {t.nav.awards}
        </Link>
      </li>

      <li className="ac-nav-item" role="none">
        <Link to="/contact" role="menuitem" className={`ac-nav-link ${isActive('/contact') ? 'active' : ''}`}>
          {t.nav.contact}
        </Link>
      </li>

    </ul>
  );
}

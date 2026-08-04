import { useEffect, useRef, useState } from 'react';

const navItems = [
  { id: 'top', label: 'Home' },
  { id: 'about-us', label: 'About Us' },
  { id: 'services', label: 'Services' },
  { id: 'social-media', label: 'Instagram' },
  { id: 'recruitment', label: 'Recruitment' },
  { id: 'contact', label: 'Contact Us' },
];

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('top');
  const [logoFailed, setLogoFailed] = useState(false);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'dark');
  const clickLockRef = useRef(false);
  const unlockTimerRef = useRef(null);

  useEffect(() => {
    let animationFrameId = null;

    const updateActiveSection = () => {
      if (clickLockRef.current) {
        return;
      }

      const pageBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 12;

      if (pageBottom) {
        setActiveSection('contact');
        return;
      }

      const scrollMarker = window.scrollY + window.innerHeight * 0.32;
      const currentSection = navItems.reduce((currentItem, item) => {
        const section = document.getElementById(item.id);

        if (section && section.offsetTop <= scrollMarker) {
          return item.id;
        }

        return currentItem;
      }, 'top');

      setActiveSection((currentActiveSection) =>
        currentActiveSection === currentSection ? currentActiveSection : currentSection
      );
    };

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 16);

      if (animationFrameId) {
        return;
      }

      animationFrameId = window.requestAnimationFrame(() => {
        updateActiveSection();
        animationFrameId = null;
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateActiveSection);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateActiveSection);

      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }

      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('naturals-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'));
  };

  const closeMenu = (sectionId) => {
    if (sectionId) {
      clickLockRef.current = true;
      setActiveSection(sectionId);

      if (unlockTimerRef.current) {
        window.clearTimeout(unlockTimerRef.current);
      }

      unlockTimerRef.current = window.setTimeout(() => {
        clickLockRef.current = false;
      }, 650);
    }

    setIsOpen(false);
  };

  return (
    <header className={isScrolled ? 'navbar scrolled' : 'navbar'}>
      <a className="nav-brand" href="#top" aria-label="Naturals home" onClick={() => closeMenu('top')}>
        {logoFailed ? (
          <span className="nav-logo-fallback">Naturals</span>
        ) : (
          <img
            className="navbar-logo"
            src="/images/naturals-navbar-logo.png"
            alt="Naturals Logo"
            onError={(event) => {
              event.currentTarget.style.display = 'none';
              setLogoFailed(true);
            }}
          />
        )}
      </a>
      <button
        className={isOpen ? 'menu-toggle open' : 'menu-toggle'}
        onClick={() => setIsOpen((currentState) => !currentState)}
        type="button"
        aria-label="Toggle navigation menu"
        aria-expanded={isOpen}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>
      <nav className={isOpen ? 'nav-links open' : 'nav-links'} aria-label="Primary navigation">
        {navItems.map((item) => (
          <a
            className={activeSection === item.id ? 'active' : undefined}
            href={`#${item.id}`}
            key={item.id}
            onClick={() => closeMenu(item.id)}
          >
            {item.label}
          </a>
        ))}
      </nav>
      <button
        className="theme-toggle"
        type="button"
        onClick={toggleTheme}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      >
        <span className="theme-toggle-track" aria-hidden="true">
          <svg className="theme-icon theme-icon-sun" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3.5" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42" />
          </svg>
          <svg className="theme-icon theme-icon-moon" viewBox="0 0 24 24">
            <path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z" />
          </svg>
          <span className="theme-toggle-thumb" />
        </span>
      </button>
      <a className="nav-appointment" href="#contact" onClick={() => closeMenu('contact')}>
        Book Appointment
      </a>
    </header>
  );
}

export default Navbar;

import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROUTE_ROLES } from '../auth/access';
import { errorMessage } from '../api/client';
import RequestError from './RequestError';
import './layout.css';

const NAV = [
  { to: '/', label: 'Overview', icon: 'overview', end: true },
  { to: '/availability', label: 'Availability & reservations', icon: 'calendar' },
  { to: '/desk', label: 'Check-out & check-in', icon: 'desk' },
  { to: '/tracking', label: 'Item tracking', icon: 'tracking' },
  { to: '/overdue', label: 'Overdue loans', icon: 'clock' },
  { to: '/safety', label: 'Safety briefings', icon: 'shield' },
  { to: '/catalog', label: 'Equipment catalog', icon: 'catalog' },
];

const PAGE_NAMES: Record<string, string> = {
  '/': 'Overview',
  '/availability': 'Availability & reservations',
  '/desk': 'Check-out & check-in',
  '/tracking': 'Item tracking',
  '/overdue': 'Overdue loans',
  '/safety': 'Safety briefings',
  '/catalog': 'Equipment catalog',
};

function NavIcon({ name }: { name: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, strokeWidth: 1.8 };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" {...common}>
      {name === 'overview' && <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>}
      {name === 'calendar' && <><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17M8 13h2M14 13h2M8 16.5h2" /></>}
      {name === 'desk' && <><path d="M4 7h13M14 4l3 3-3 3M20 17H7m3-3-3 3 3 3" /></>}
      {name === 'tracking' && <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></>}
      {name === 'clock' && <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>}
      {name === 'shield' && <><path d="M12 21s7-3.6 7-9V5l-7-2-7 2v7c0 5.4 7 9 7 9Z" /><path d="m9 12 2 2 4-4" /></>}
      {name === 'catalog' && <><path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z" /><path d="M3.5 12 12 16.5 20.5 12M3.5 16.5 12 21l8.5-4.5" /></>}
    </svg>
  );
}

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const [themeError, setThemeError] = useState('');
  const pageName = PAGE_NAMES[location.pathname] ?? 'MakerLoan';
  const initials = user?.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() ?? 'ML';

  // Show each user only the pages their role may open (same list as the route protection in App.tsx).
  const visibleNav = NAV.filter((item) => {
    const allowed = ROUTE_ROLES[item.to];
    return !allowed || (!!user && allowed.includes(user.role));
  });

  const signOut = async () => {
    if (logoutBusy) return;
    setLogoutBusy(true);
    setLogoutError('');
    try {
      await logout();
    } catch (error) {
      setLogoutError(errorMessage(error));
    } finally {
      setLogoutBusy(false);
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
    setThemeError('');
    try {
      localStorage.setItem('makerloan-theme', nextTheme);
    } catch {
      setThemeError('Theme changed for this session, but browser storage is unavailable.');
    }
  };

  return (
    <div className="app-shell">
      {menuOpen && <button aria-label="Close navigation" className="sidebar-scrim" onClick={() => setMenuOpen(false)} />}
      <aside className={`app-sidebar ${menuOpen ? 'is-open' : ''}`}>
        <Link className="brand-lockup" to="/" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">M</span>
          <span className="brand-name">maker<span>loan</span><small>MAKERSPACE OPERATIONS</small></span>
        </Link>

        <div className="sidebar-section-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {visibleNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
              {item.to === '/safety' && <span className="nav-new-dot" aria-label="Safety feature" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-status"><span className="status-indicator" /><span><strong>Prototype workspace</strong><small>Milestone 1</small></span></div>
          <div className="sidebar-version">MAKERLOAN · GIU</div>
        </div>
      </aside>

      <div className="app-main-column">
        <header className="app-topbar">
          <button className="mobile-menu-button icon-hit-area" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
            <span /><span /><span />
          </button>
          <div className="topbar-location"><span>Workspace</span><span className="location-divider">/</span><strong>{pageName}</strong></div>
          <div className="topbar-account">
            <div className="account-copy"><strong>{user?.fullName}</strong><span>{user?.role?.replaceAll('_', ' ')}</span></div>
            <span className="account-avatar" aria-hidden="true">{initials}</span>
            <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? 'Light mode' : 'Dark mode'}
            </button>
            <button className="logout-button" onClick={() => void signOut()} disabled={logoutBusy}>
              {logoutBusy ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </header>

        {logoutError && <div className="layout-request-error"><RequestError message={logoutError} onRetry={signOut} retrying={logoutBusy} /></div>}
        {themeError && <p className="theme-error" role="status">{themeError}</p>}
        <div className="app-content"><Outlet /></div>
        <footer className="app-footer"><span>MakerLoan</span><span>Equipment lending, organized.</span></footer>
      </div>
    </div>
  );
}
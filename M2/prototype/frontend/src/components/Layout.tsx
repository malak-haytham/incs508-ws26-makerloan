import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROUTE_ROLES } from '../auth/access';
import { errorMessage } from '../api/client';
import RequestError from './RequestError';
import { WORKSPACE_LINKS, WorkspaceIcon } from './workspaceLinks';
import './layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const [theme, setTheme] = useState(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  const [themeError, setThemeError] = useState('');
  const pageName = WORKSPACE_LINKS.find((item) => item.to === location.pathname)?.label ?? 'MakerLoan';
  const initials = user?.fullName.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() ?? 'ML';

  // Show each user only the pages their role may open (same list as the route protection in App.tsx).
  const visibleNav = WORKSPACE_LINKS.filter((item) => {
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
    <div className="app-shell" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        document.querySelector<HTMLButtonElement>('.mobile-menu-button')?.focus();
      }
    }}>
      <a className="skip-link" href="#workspace-content">Skip to content</a>
      {menuOpen && <button aria-label="Close navigation" className="sidebar-scrim" onClick={() => setMenuOpen(false)} />}
      <aside id="workspace-sidebar" className={`app-sidebar ${menuOpen ? 'is-open' : ''}`}>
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
              <WorkspaceIcon name={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="workspace-status"><span className="status-indicator" /><span><strong>Prototype workspace</strong><small>Milestone 2</small></span></div>
          <div className="sidebar-version">MAKERLOAN · GIU</div>
        </div>
      </aside>

      <div className="app-main-column">
        <header className="app-topbar">
          <button className="mobile-menu-button icon-hit-area" aria-label="Open navigation" aria-controls="workspace-sidebar" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)}>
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
        <div id="workspace-content" className="app-content" tabIndex={-1}><Outlet /></div>
        <footer className="app-footer"><span>MakerLoan</span><span>GIU Makerspace</span></footer>
      </div>
    </div>
  );
}
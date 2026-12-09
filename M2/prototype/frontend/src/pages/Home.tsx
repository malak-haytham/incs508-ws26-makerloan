import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ROUTE_ROLES } from '../auth/access';
import { WORKSPACE_LINKS, WorkspaceIcon } from '../components/workspaceLinks';
import './home.css';

export default function Home() {
  const { user } = useAuth();
  const firstName = user?.fullName.trim().split(/\s+/)[0] ?? 'there';
  const links = WORKSPACE_LINKS.filter(({ to }) => {
    const roles = ROUTE_ROLES[to];
    return to !== '/' && (!roles || (user && roles.includes(user.role)));
  });

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="home-eyebrow">GIU Makerspace</p>
          <h1>Welcome back,<br />{firstName}.</h1>
          <p>Find the equipment you need for your next project.</p>
          <Link to="/availability" className="home-primary-link">Browse equipment <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="home-hero-art" aria-hidden="true" />
      </section>

      <section className="home-workspace" aria-labelledby="workspace-heading">
        <h2 id="workspace-heading">Workspace</h2>
        <div className="home-feature-grid">
          {links.map(({ to, label, description, icon }) => (
            <Link className="home-feature-card" key={to} to={to}>
              <span className="home-feature-icon"><WorkspaceIcon name={icon} /></span>
              <div><h3>{label}</h3><p>{description}</p></div>
              <span className="home-feature-arrow" aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

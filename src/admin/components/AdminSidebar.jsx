import { NavLink, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';

const adminSections = [
  { label: 'Bookings', to: '/admin/bookings' },
  { label: 'Recruitment', to: '/admin/recruitment' },
  { label: 'Analytics', to: '/admin/analytics' },
];

function AdminSidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) console.error('Unable to sign out:', error);
    navigate('/admin/login', { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <img src="/images/naturals-logo.png" alt="Naturals" />
        <span>Admin</span>
      </div>

      <nav className="admin-nav" aria-label="Admin navigation">
        <NavLink to="/admin" end>Overview</NavLink>
        {adminSections.map((section) => (
          <NavLink to={section.to} key={section.to}>
            {section.label}
          </NavLink>
        ))}
      </nav>

      <button className="admin-logout" type="button" onClick={handleLogout}>Logout</button>
    </aside>
  );
}

export default AdminSidebar;

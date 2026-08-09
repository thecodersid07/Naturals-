function AdminPageHeader({ eyebrow, title, description }) {
  return (
    <header className="admin-dashboard-header">
      <p>{eyebrow}</p>
      <h1>{title}</h1>
      <span>{description}</span>
    </header>
  );
}

export default AdminPageHeader;

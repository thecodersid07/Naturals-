function AdminTableState({ loading, error, isEmpty, emptyMessage }) {
  if (loading) return <div className="admin-data-message" role="status">Loading records…</div>;
  if (error) return <div className="admin-data-message is-error" role="alert">{error}</div>;
  if (isEmpty) return <div className="admin-data-message">{emptyMessage}</div>;
  return null;
}

export default AdminTableState;

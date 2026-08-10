import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import AdminPageHeader from '../components/AdminPageHeader.jsx';
import AdminTableState from '../components/AdminTableState.jsx';
import ClearAllModal from '../components/ClearAllModal.jsx';
import { displayValue, formatDate } from '../utils/adminData.js';

const applicationStatuses = ['New', 'Contacted', 'Shortlisted', 'Rejected', 'Hired'];
const branchFilters = ['Perumbakkam', 'Sholinganallur', 'ECR Link Road', 'Nookampalayam'];

const normalizeStatus = (status) => (
  applicationStatuses.find((option) => option.toLowerCase() === String(status || 'new').toLowerCase()) ?? 'New'
);

const matchesBranch = (value, filter) => !filter || String(value || '').toLowerCase().includes(filter.toLowerCase());

const createWhatsAppLink = (application) => {
  const phone = String(application.phone || '').replace(/\D/g, '');
  const message = `Hello ${application.full_name || 'there'}, this is Naturals Salon regarding your application for the ${application.applying_for || 'selected'} position.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

const safeExternalUrl = (value) => {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
};

function TrashIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" /></svg>;
}

function ApplicationDetailsModal({ application, onClose }) {
  const resumeUrl = safeExternalUrl(application.resume_url);
  const photoUrl = safeExternalUrl(application.photo_url);
  const details = [
    ['Full Name', application.full_name],
    ['Email', application.email],
    ['Phone', application.phone],
    ['Applying For', application.applying_for],
    ['Preferred Branch', application.preferred_branch],
    ['Message', application.message],
    ['Status', normalizeStatus(application.status)],
    ['Submitted Date', formatDate(application.created_at, true)],
  ];

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="application-details-title">
        <header><div><span>Application details</span><h2 id="application-details-title">{displayValue(application.full_name)}</h2></div><button type="button" onClick={onClose} aria-label="Close application details">×</button></header>
        <dl className="admin-booking-details">
          {details.map(([label, value]) => <div key={label} className={label === 'Message' ? 'is-wide' : ''}><dt>{label}</dt><dd>{displayValue(value)}</dd></div>)}
        </dl>
        {(resumeUrl || photoUrl) && <div className="admin-application-files">{resumeUrl && <a href={resumeUrl} target="_blank" rel="noopener noreferrer">View Resume</a>}{photoUrl && <a href={photoUrl} target="_blank" rel="noopener noreferrer">View Photo</a>}</div>}
        <footer><button type="button" className="admin-button-secondary" onClick={onClose}>Close</button></footer>
      </section>
    </div>
  );
}

function DeleteApplicationModal({ deleting, onCancel, onConfirm }) {
  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) onCancel(); }}>
      <section className="admin-modal admin-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-application-title" aria-describedby="delete-application-description">
        <h2 id="delete-application-title">Delete this application?</h2>
        <p id="delete-application-description">This action cannot be undone.</p>
        <div className="admin-modal-actions"><button type="button" className="admin-button-secondary" onClick={onCancel} disabled={deleting}>Cancel</button><button type="button" className="admin-button-danger" onClick={onConfirm} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete Application'}</button></div>
      </section>
    </div>
  );
}

function RecruitmentPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [applicationToDelete, setApplicationToDelete] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [showClearAll, setShowClearAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [notification, setNotification] = useState(null);
  const notificationTimer = useRef(null);

  const showNotification = (type, message) => {
    window.clearTimeout(notificationTimer.current);
    setNotification({ type, message });
    notificationTimer.current = window.setTimeout(() => setNotification(null), 4000);
  };

  useEffect(() => () => window.clearTimeout(notificationTimer.current), []);

  useEffect(() => {
    let isMounted = true;
    const loadApplications = async () => {
      const { data, error } = await supabase.from('job_applications').select('*').order('created_at', { ascending: false });
      if (!isMounted) return;
      if (error) {
        console.error('Unable to load job applications:', error);
        setErrorMessage('Unable to load job applications. Please check your access and try again.');
      } else {
        setApplications(data ?? []);
      }
      setLoading(false);
    };
    loadApplications();
    return () => { isMounted = false; };
  }, []);

  const filteredApplications = useMemo(() => {
    const term = search.trim().toLowerCase();
    return applications.filter((application) => {
      const matchesSearch = !term || [application.full_name, application.phone, application.applying_for].some((value) => String(value || '').toLowerCase().includes(term));
      return matchesSearch && matchesBranch(application.preferred_branch, branchFilter) && (!statusFilter || normalizeStatus(application.status) === statusFilter);
    });
  }, [applications, branchFilter, search, statusFilter]);

  const updateApplicationStatus = async (application, status) => {
    const previousStatus = application.status;
    setUpdatingId(application.id);
    setApplications((current) => current.map((item) => item.id === application.id ? { ...item, status } : item));

    const { data, error } = await supabase.from('job_applications').update({ status }).eq('id', application.id).select('id').single();
    if (error || !data) {
      const actualError = error ?? new Error('Supabase returned no updated application row.');
      console.error('Application status update failed:', actualError);
      setApplications((current) => current.map((item) => item.id === application.id ? { ...item, status: previousStatus } : item));
      showNotification('error', `Unable to update application status. ${actualError.code ? `${actualError.code}: ` : ''}${actualError.message}`);
    } else {
      showNotification('success', 'Application status updated successfully.');
    }
    setUpdatingId(null);
  };

  const deleteApplication = async () => {
    const application = applicationToDelete;
    setDeleting(true);
    const { data, error } = await supabase.from('job_applications').delete().eq('id', application.id).select('id').single();
    if (error || !data) {
      const actualError = error ?? new Error('Supabase returned no deleted application row.');
      console.error('Application deletion failed:', actualError);
      showNotification('error', `Unable to delete application. ${actualError.code ? `${actualError.code}: ` : ''}${actualError.message}`);
      setDeleting(false);
      return;
    }
    setApplications((current) => current.filter((item) => item.id !== application.id));
    setApplicationToDelete(null);
    setDeleting(false);
    showNotification('success', 'Application deleted successfully.');
  };

  const clearAllApplications = async () => {
    setClearingAll(true);
    const { data, error } = await supabase.from('job_applications').delete().not('id', 'is', null).select('id');

    if (error) {
      console.error('Clear all job applications failed:', error);
      showNotification('error', `Unable to clear job applications. ${error.code ? `${error.code}: ` : ''}${error.message}`);
      setClearingAll(false);
      return;
    }

    const deletedIds = new Set((data ?? []).map((record) => record.id));
    if (deletedIds.size !== applications.length) {
      const incompleteError = new Error(`Supabase deleted ${deletedIds.size} of ${applications.length} visible application records.`);
      console.error('Clear all job applications failed:', incompleteError);
      setApplications((current) => current.filter((application) => !deletedIds.has(application.id)));
      showNotification('error', `Unable to clear all job applications. ${incompleteError.message}`);
      setClearingAll(false);
      return;
    }

    setApplications([]);
    setShowClearAll(false);
    setClearingAll(false);
    showNotification('success', 'All job applications cleared successfully.');
  };

  return (
    <section className="admin-dashboard">
      <div className="admin-page-heading-row">
        <AdminPageHeader eyebrow="Recruitment" title="Job Applications" description="Review applications submitted through the recruitment form." />
        <button className="admin-clear-all-button" type="button" onClick={() => setShowClearAll(true)} disabled={loading || applications.length === 0}>Clear All Applications</button>
      </div>
      {notification && <div className={`admin-notification is-${notification.type}`} role={notification.type === 'error' ? 'alert' : 'status'}>{notification.message}<button type="button" onClick={() => setNotification(null)} aria-label="Close notification">×</button></div>}
      <AdminTableState loading={loading} error={errorMessage} isEmpty={!applications.length} emptyMessage="No job applications found." />

      {!loading && !errorMessage && applications.length > 0 && (
        <>
          <div className="admin-booking-tools">
            <label className="admin-search-field"><span>Search</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, or role" /></label>
            <label><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All</option>{applicationStatuses.map((status) => <option value={status} key={status}>{status}</option>)}</select></label>
            <label><span>Preferred Branch</span><select value={branchFilter} onChange={(event) => setBranchFilter(event.target.value)}><option value="">All</option>{branchFilters.map((branch) => <option value={branch} key={branch}>{branch}</option>)}</select></label>
          </div>

          {filteredApplications.length === 0 ? <div className="admin-data-message">No applications match your search or filters.</div> : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Full Name</th><th>Phone</th><th>Email</th><th>Applying For</th><th>Preferred Branch</th><th>Status</th><th>Created At</th><th>Actions</th></tr></thead>
                <tbody>{filteredApplications.map((application) => (
                  <tr key={application.id}>
                    <td>{displayValue(application.full_name)}</td><td>{displayValue(application.phone)}</td><td>{displayValue(application.email)}</td><td>{displayValue(application.applying_for)}</td><td>{displayValue(application.preferred_branch)}</td>
                    <td><select className="admin-status-select" value={normalizeStatus(application.status)} onChange={(event) => updateApplicationStatus(application, event.target.value)} disabled={updatingId === application.id} aria-label={`Status for ${application.full_name}`}>{applicationStatuses.map((status) => <option value={status} key={status}>{status}</option>)}</select></td>
                    <td>{formatDate(application.created_at, true)}</td>
                    <td><div className="admin-row-actions"><button type="button" onClick={() => setSelectedApplication(application)}>View</button><a href={`tel:${application.phone || ''}`}>Call</a><a href={createWhatsAppLink(application)} target="_blank" rel="noopener noreferrer">WhatsApp</a><button type="button" className="admin-delete-icon" onClick={() => setApplicationToDelete(application)} aria-label={`Delete application for ${application.full_name}`}><TrashIcon /></button></div></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </>
      )}

      {selectedApplication && <ApplicationDetailsModal application={selectedApplication} onClose={() => setSelectedApplication(null)} />}
      {applicationToDelete && <DeleteApplicationModal deleting={deleting} onCancel={() => setApplicationToDelete(null)} onConfirm={deleteApplication} />}
      {showClearAll && <ClearAllModal title="Clear all job applications?" description="This will permanently delete all job application records. This action cannot be undone." confirmLabel="Clear All Applications" isClearing={clearingAll} onCancel={() => setShowClearAll(false)} onConfirm={clearAllApplications} />}
    </section>
  );
}

export default RecruitmentPage;

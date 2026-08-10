import { useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import AdminPageHeader from '../components/AdminPageHeader.jsx';
import AdminTableState from '../components/AdminTableState.jsx';
import ClearAllModal from '../components/ClearAllModal.jsx';
import { displayValue, formatDate } from '../utils/adminData.js';

const bookingStatuses = ['New', 'Confirmed', 'Completed', 'Cancelled'];

const normalizeStatus = (status) => (
  bookingStatuses.find((option) => option.toLowerCase() === String(status || 'new').toLowerCase()) ?? 'New'
);

const createWhatsAppLink = (booking) => {
  const phone = String(booking.phone || '').replace(/\D/g, '');
  const message = `Hello ${booking.full_name || 'there'}, this is Naturals Salon regarding your appointment request for ${booking.service || 'a service'} at our ${booking.branch || 'selected'} branch.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};

function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
    </svg>
  );
}

function BookingDetailsModal({ booking, onClose }) {
  const details = [
    ['Full Name', booking.full_name],
    ['Email', booking.email],
    ['Phone', booking.phone],
    ['Branch', booking.branch],
    ['Service', booking.service],
    ['Preferred Date', formatDate(booking.preferred_date)],
    ['Preferred Time', booking.preferred_time],
    ['Message', booking.message],
    ['Status', normalizeStatus(booking.status)],
    ['Created At', formatDate(booking.created_at, true)],
  ];

  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="booking-details-title">
        <header><div><span>Booking details</span><h2 id="booking-details-title">{displayValue(booking.full_name)}</h2></div><button type="button" onClick={onClose} aria-label="Close booking details">×</button></header>
        <dl className="admin-booking-details">
          {details.map(([label, value]) => <div key={label} className={label === 'Message' ? 'is-wide' : ''}><dt>{label}</dt><dd>{displayValue(value)}</dd></div>)}
        </dl>
        <footer><button type="button" className="admin-button-secondary" onClick={onClose}>Close</button></footer>
      </section>
    </div>
  );
}

function DeleteBookingModal({ booking, deleting, onCancel, onConfirm }) {
  return (
    <div className="admin-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !deleting) onCancel(); }}>
      <section className="admin-modal admin-confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-booking-title" aria-describedby="delete-booking-description">
        <h2 id="delete-booking-title">Delete this booking?</h2>
        <p id="delete-booking-description">This action cannot be undone.</p>
        <div className="admin-modal-actions">
          <button type="button" className="admin-button-secondary" onClick={onCancel} disabled={deleting}>Cancel</button>
          <button type="button" className="admin-button-danger" onClick={() => onConfirm(booking)} disabled={deleting}>{deleting ? 'Deleting…' : 'Delete Booking'}</button>
        </div>
      </section>
    </div>
  );
}

function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingToDelete, setBookingToDelete] = useState(null);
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
    const loadBookings = async () => {
      const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
      if (!isMounted) return;
      if (error) {
        console.error('Unable to load bookings:', error);
        setErrorMessage('Unable to load bookings. Please check your access and try again.');
      } else {
        setBookings(data ?? []);
      }
      setLoading(false);
    };
    loadBookings();
    return () => { isMounted = false; };
  }, []);

  const branches = useMemo(() => [...new Set(bookings.map((booking) => booking.branch).filter(Boolean))].sort(), [bookings]);
  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesSearch = !term || String(booking.full_name || '').toLowerCase().includes(term) || String(booking.phone || '').toLowerCase().includes(term);
      const matchesBranch = !branchFilter || booking.branch === branchFilter;
      const matchesStatus = !statusFilter || normalizeStatus(booking.status) === statusFilter;
      return matchesSearch && matchesBranch && matchesStatus;
    });
  }, [bookings, branchFilter, search, statusFilter]);

  const updateBookingStatus = async (booking, status) => {
    const previousStatus = booking.status;
    setUpdatingId(booking.id);
    const { data, error } = await supabase.from('bookings').update({ status }).eq('id', booking.id).select('id').single();
    if (error || !data) {
      const actualError = error ?? new Error('Supabase returned no updated booking row.');
      console.error('Booking status update failed:', actualError);
      showNotification('error', `Unable to update booking status. ${actualError.code ? `${actualError.code}: ` : ''}${actualError.message}`);
      setBookings((current) => current.map((item) => item.id === booking.id ? { ...item, status: previousStatus } : item));
    } else {
      setBookings((current) => current.map((item) => item.id === booking.id ? { ...item, status } : item));
      showNotification('success', 'Booking status updated successfully.');
    }
    setUpdatingId(null);
  };

  const deleteBooking = async (booking) => {
    setDeleting(true);
    const { data, error } = await supabase.from('bookings').delete().eq('id', booking.id).select('id').single();
    if (error || !data) {
      const actualError = error ?? new Error('Supabase returned no deleted booking row.');
      console.error('Booking deletion failed:', actualError);
      showNotification('error', `Unable to delete booking. ${actualError.code ? `${actualError.code}: ` : ''}${actualError.message}`);
      setDeleting(false);
      return;
    }
    setBookings((current) => current.filter((item) => item.id !== booking.id));
    setBookingToDelete(null);
    setDeleting(false);
    showNotification('success', 'Booking deleted successfully.');
  };

  const clearAllBookings = async () => {
    setClearingAll(true);
    const { data, error } = await supabase.from('bookings').delete().not('id', 'is', null).select('id');

    if (error) {
      console.error('Clear all bookings failed:', error);
      showNotification('error', `Unable to clear bookings. ${error.code ? `${error.code}: ` : ''}${error.message}`);
      setClearingAll(false);
      return;
    }

    const deletedIds = new Set((data ?? []).map((record) => record.id));
    if (deletedIds.size !== bookings.length) {
      const incompleteError = new Error(`Supabase deleted ${deletedIds.size} of ${bookings.length} visible booking records.`);
      console.error('Clear all bookings failed:', incompleteError);
      setBookings((current) => current.filter((booking) => !deletedIds.has(booking.id)));
      showNotification('error', `Unable to clear all bookings. ${incompleteError.message}`);
      setClearingAll(false);
      return;
    }

    setBookings([]);
    setShowClearAll(false);
    setClearingAll(false);
    showNotification('success', 'All bookings cleared successfully.');
  };

  return (
    <section className="admin-dashboard">
      <div className="admin-page-heading-row">
        <AdminPageHeader eyebrow="Bookings" title="Salon Bookings" description="Review appointment requests submitted through the website." />
        <button className="admin-clear-all-button" type="button" onClick={() => setShowClearAll(true)} disabled={loading || bookings.length === 0}>Clear All Bookings</button>
      </div>
      {notification && <div className={`admin-notification is-${notification.type}`} role={notification.type === 'error' ? 'alert' : 'status'}>{notification.message}<button type="button" onClick={() => setNotification(null)} aria-label="Close notification">×</button></div>}
      <AdminTableState loading={loading} error={errorMessage} isEmpty={!bookings.length} emptyMessage="No bookings found." />

      {!loading && !errorMessage && bookings.length > 0 && (
        <>
          <div className="admin-booking-tools">
            <label className="admin-search-field"><span>Search</span><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or phone" /></label>
            <label><span>Branch</span><select value={branchFilter} onChange={(event) => setBranchFilter(event.target.value)}><option value="">All branches</option>{branches.map((branch) => <option value={branch} key={branch}>{branch}</option>)}</select></label>
            <label><span>Status</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="">All statuses</option>{bookingStatuses.map((status) => <option value={status} key={status}>{status}</option>)}</select></label>
          </div>

          {filteredBookings.length === 0 ? <div className="admin-data-message">No bookings match your search or filters.</div> : (
            <div className="admin-table-wrap">
              <table className="admin-table admin-bookings-table">
                <thead><tr><th>Full Name</th><th>Phone</th><th>Branch</th><th>Service</th><th>Preferred Date</th><th>Preferred Time</th><th>Status</th><th>Created At</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{displayValue(booking.full_name)}</td><td>{displayValue(booking.phone)}</td><td>{displayValue(booking.branch)}</td><td>{displayValue(booking.service)}</td><td>{formatDate(booking.preferred_date)}</td><td>{displayValue(booking.preferred_time)}</td>
                      <td><select className="admin-status-select" value={normalizeStatus(booking.status)} onChange={(event) => updateBookingStatus(booking, event.target.value)} disabled={updatingId === booking.id} aria-label={`Status for ${booking.full_name}`}>{bookingStatuses.map((status) => <option value={status} key={status}>{status}</option>)}</select></td>
                      <td>{formatDate(booking.created_at, true)}</td>
                      <td><div className="admin-row-actions"><button type="button" onClick={() => setSelectedBooking(booking)}>View</button><a href={`tel:${booking.phone || ''}`}>Call</a><a href={createWhatsAppLink(booking)} target="_blank" rel="noopener noreferrer">WhatsApp</a><button type="button" className="admin-delete-icon" onClick={() => setBookingToDelete(booking)} aria-label={`Delete booking for ${booking.full_name}`}><TrashIcon /></button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {selectedBooking && <BookingDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />}
      {bookingToDelete && <DeleteBookingModal booking={bookingToDelete} deleting={deleting} onCancel={() => setBookingToDelete(null)} onConfirm={deleteBooking} />}
      {showClearAll && <ClearAllModal title="Clear all bookings?" description="This will permanently delete all booking records. This action cannot be undone." confirmLabel="Clear All Bookings" isClearing={clearingAll} onCancel={() => setShowClearAll(false)} onConfirm={clearAllBookings} />}
    </section>
  );
}

export default BookingsPage;

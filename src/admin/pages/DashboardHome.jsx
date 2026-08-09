import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { supabase } from '../../lib/supabase.js';
import { analyticsBranches, displayValue, formatDate, isInstagramClick, normalizeAnalyticsBranch } from '../utils/adminData.js';

const displayStatus = (value) => value || 'New';

function DashboardHome() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadOverview = async () => {
      const [bookingsResult, newBookingsResult, applicationsResult, clicksResult] = await Promise.all([
        supabase.from('bookings').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(5),
        supabase.from('bookings').select('*', { count: 'exact', head: true }).ilike('status', 'new'),
        supabase.from('job_applications').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(5),
        supabase.from('link_clicks').select('*'),
      ]);

      if (!isMounted) return;
      const error = bookingsResult.error || newBookingsResult.error || applicationsResult.error || clicksResult.error;

      if (error) {
        console.error('Unable to load admin overview:', error);
        setErrorMessage('Unable to load dashboard overview. Please check your access and try again.');
        setLoading(false);
        return;
      }

      const instagramByBranch = Object.fromEntries(analyticsBranches.map((branch) => [branch, 0]));
      let instagramCount = 0;
      (clicksResult.data ?? []).forEach((record) => {
        if (!isInstagramClick(record)) return;
        instagramCount += 1;
        const branch = normalizeAnalyticsBranch(record);
        if (branch) instagramByBranch[branch] += 1;
      });

      setOverview({
        bookingCount: bookingsResult.count ?? 0,
        newBookingCount: newBookingsResult.count ?? 0,
        applicationCount: applicationsResult.count ?? 0,
        instagramCount,
        instagramByBranch,
        latestBookings: bookingsResult.data ?? [],
        latestApplications: applicationsResult.data ?? [],
      });
      setLoading(false);
    };

    loadOverview();
    return () => { isMounted = false; };
  }, []);

  const summaryCards = overview ? [
    { label: 'Total Bookings', value: overview.bookingCount },
    { label: 'New Bookings', value: overview.newBookingCount },
    { label: 'Job Applications', value: overview.applicationCount },
    { label: 'Instagram Clicks', value: overview.instagramCount },
  ] : [];

  return (
    <section className="admin-dashboard" aria-labelledby="dashboard-title">
      <header className="admin-dashboard-header">
        <p>Overview</p>
        <h1 id="dashboard-title">Naturals Admin Dashboard</h1>
        <span>A simple overview of salon activity.</span>
      </header>

      {loading && <div className="admin-data-message" role="status">Loading dashboard overview…</div>}
      {errorMessage && <div className="admin-data-message is-error" role="alert">{errorMessage}</div>}

      {overview && (
        <>
          <div className="admin-summary-grid">
            {summaryCards.map((card) => (
              <article className="admin-summary-card" key={card.label}>
                <span>{card.label}</span>
                <strong>{card.value}</strong>
                <small>Current Supabase total</small>
              </article>
            ))}
          </div>

          <div className="admin-latest-grid">
            <section className="admin-latest-panel" aria-labelledby="latest-bookings-title">
              <div className="admin-panel-heading"><h2 id="latest-bookings-title">Recent Bookings</h2><NavLink to="/admin/bookings">View All Bookings</NavLink></div>
              {overview.latestBookings.length === 0 ? <p className="admin-latest-empty">No bookings found.</p> : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Name</th><th>Branch</th><th>Service</th><th>Date</th><th>Status</th></tr></thead>
                    <tbody>{overview.latestBookings.map((booking) => <tr key={booking.id}><td>{displayValue(booking.full_name)}</td><td>{displayValue(booking.branch)}</td><td>{displayValue(booking.service)}</td><td>{formatDate(booking.preferred_date)}</td><td><span className="admin-status">{displayStatus(booking.status)}</span></td></tr>)}</tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="admin-latest-panel" aria-labelledby="latest-applications-title">
              <div className="admin-panel-heading"><h2 id="latest-applications-title">Recent Job Applications</h2><NavLink to="/admin/recruitment">View All Applications</NavLink></div>
              {overview.latestApplications.length === 0 ? <p className="admin-latest-empty">No job applications found.</p> : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead><tr><th>Name</th><th>Applying For</th><th>Preferred Branch</th><th>Status</th></tr></thead>
                    <tbody>{overview.latestApplications.map((application) => <tr key={application.id}><td>{displayValue(application.full_name)}</td><td>{displayValue(application.applying_for)}</td><td>{displayValue(application.preferred_branch)}</td><td><span className="admin-status">{displayStatus(application.status)}</span></td></tr>)}</tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <section className="admin-instagram-overview" aria-labelledby="instagram-summary-title">
            <div><span>Instagram Summary</span><h2 id="instagram-summary-title">{overview.instagramCount} total clicks</h2></div>
            <dl>{analyticsBranches.map((branch) => <div key={branch}><dt>{branch}</dt><dd>{overview.instagramByBranch[branch]}</dd></div>)}</dl>
          </section>
        </>
      )}
    </section>
  );
}

export default DashboardHome;

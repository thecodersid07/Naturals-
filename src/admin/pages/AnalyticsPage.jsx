import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../lib/supabase.js';
import AdminPageHeader from '../components/AdminPageHeader.jsx';
import AdminTableState from '../components/AdminTableState.jsx';
import { analyticsBranches, countClickTypes, isInstagramClick, normalizeAnalyticsBranch } from '../utils/adminData.js';

function AnalyticsPage() {
  const [clicks, setClicks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    const loadClicks = async () => {
      const { data, error } = await supabase.from('link_clicks').select('*');
      if (!isMounted) return;
      if (error) {
        console.error('Unable to load analytics:', error);
        setErrorMessage('Unable to load analytics data. Please check your access and try again.');
      } else {
        setClicks(data ?? []);
      }
      setLoading(false);
    };
    loadClicks();
    return () => { isMounted = false; };
  }, []);

  const totals = useMemo(() => countClickTypes(clicks), [clicks]);
  const branches = useMemo(() => {
    const breakdown = new Map(analyticsBranches.map((branch) => [branch, { branch, instagram: 0 }]));
    clicks.forEach((record) => {
      const branch = normalizeAnalyticsBranch(record);
      if (!branch) return;
      const current = breakdown.get(branch);
      if (isInstagramClick(record)) current.instagram += 1;
    });
    return [...breakdown.values()];
  }, [clicks]);

  return (
    <section className="admin-dashboard">
      <AdminPageHeader eyebrow="Analytics" title="Instagram Analytics" description="Track Instagram engagement by branch." />
      <AdminTableState loading={loading} error={errorMessage} isEmpty={!clicks.length} emptyMessage="No analytics data yet." />
      {!loading && !errorMessage && clicks.length > 0 && (
        <>
          <div className="admin-summary-grid admin-summary-grid--instagram">
            <article className="admin-summary-card"><span>Total Instagram Clicks</span><strong>{totals.instagram}</strong></article>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Branch</th><th>Instagram Clicks</th></tr></thead>
              <tbody>{branches.map((row) => <tr key={row.branch}><td>{row.branch}</td><td>{row.instagram}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

export default AnalyticsPage;

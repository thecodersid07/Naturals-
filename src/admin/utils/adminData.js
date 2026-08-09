export const formatDate = (value, includeTime = false) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', includeTime
    ? { dateStyle: 'medium', timeStyle: 'short' }
    : { dateStyle: 'medium' }).format(date);
};

export const displayValue = (value) => value || '—';

const getClickType = (record) => String(
  record.click_type ?? record.link_type ?? record.platform ?? record.type ?? ''
).toLowerCase();

export const isInstagramClick = (record) => getClickType(record).includes('instagram');

export const countClickTypes = (records) => records.reduce((counts, record) => ({
  instagram: counts.instagram + (isInstagramClick(record) ? 1 : 0),
}), { instagram: 0 });

export const getBranchName = (record) => (
  record.branch ?? record.branch_name ?? record.location ?? 'Unknown branch'
);

export const analyticsBranches = [
  'Perumbakkam',
  'Sholinganallur',
  'ECR Link Road',
  'Nookampalayam',
];

export const normalizeAnalyticsBranch = (record) => {
  const branchName = String(getBranchName(record)).toLowerCase();
  return analyticsBranches.find((branch) => branchName.includes(branch.toLowerCase())) ?? null;
};

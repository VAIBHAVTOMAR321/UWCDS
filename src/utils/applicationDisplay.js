import { API_BASE_URL } from '../services/apiConfig.js';

const BANK_DETAIL_FIELDS = [
  { label: 'खाताधारक का नाम', keys: ['account_holder_name', 'account_holder', 'accountHolder'] },
  { label: 'बैंक का नाम', keys: ['bank_name', 'bank', 'bankName'] },
  { label: 'बैंक शाखा का नाम', keys: ['branch_name', 'branch', 'bank_branch', 'bankBranch'] },
  { label: 'IFSC कोड', keys: ['ifsc_code', 'ifsc', 'ifscCode'] },
];

export function resolveApplicationFileUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;

  const mediaBase = API_BASE_URL.replace(/api\/?$/i, 'media/');
  const normalizedPath = path.replace(/^\/?media\//i, '');
  try {
    return new URL(normalizedPath, new URL(mediaBase, window.location.origin)).toString();
  } catch {
    return '';
  }
}

export function getApplicationFileName(path) {
  return String(path || '').split(/[\\/]/).pop()?.split(/[?#]/)[0] || '';
}

export function getBankDetailRows(details) {
  if (!details) return [];
  const values = Array.isArray(details)
    ? details
    : BANK_DETAIL_FIELDS.map(({ keys }) => keys.map((key) => details[key]).find((value) => value !== undefined));

  return BANK_DETAIL_FIELDS
    .map(({ label }, index) => ({ label, value: values[index] }))
    .filter(({ value }) => value !== null && value !== undefined && value !== '');
}

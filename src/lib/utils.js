import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function ensureProtocol(url) {
  if (!url) return url;
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function extractRootDomain(url) {
  try {
    const withProto = ensureProtocol(url);
    const hostname = new URL(withProto).hostname;
    const parts = hostname.split('.');
    if (parts.length <= 2) return hostname;
    return parts.slice(-2).join('.');
  } catch {
    return url;
  }
}

export function parseCSV(text, separator = ';') {
  const lines = text.split(/\r?\n/).filter(l => l.trim());
  if (lines.length < 2) return [];
  const headers = lines[0].split(separator).map(h => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map(line => {
    const values = line.split(separator).map(v => v.trim().replace(/^"|"$/g, ''));
    const row = {};
    headers.forEach((h, i) => { row[h] = values[i] || ''; });
    return row;
  });
}

export function formatDateFR(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDateForInput(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toISOString().split('T')[0];
}

export async function withErrorHandling(fn) {
  try {
    return await fn();
  } catch (error) {
    console.error('[Service Error]', error);
    return { data: null, error: error.message || 'Erreur inattendue' };
  }
}

export function exportToCSV(data, filename) {
  if (!data || !data.length) return;
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(';'),
    ...data.map(row =>
      headers.map(h => {
        const val = row[h] ?? '';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      }).join(';')
    ),
  ].join('\n');

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export const ANCHOR_TYPES = [
  { value: 'brand', label: 'Ancre de marque', description: 'Nom de la marque, domaine ou variantes' },
  { value: 'exact', label: 'Ancre exacte', description: 'Mot-clé cible exact' },
  { value: 'partial', label: 'Ancre partielle', description: 'Mot-clé + autres termes' },
  { value: 'naked', label: 'Ancre nue', description: 'URL brute, texte générique' },
];

export const BACKLINK_STATUSES = [
  { value: 'active', label: 'Actif', color: 'text-success' },
  { value: 'lost', label: 'Perdu', color: 'text-danger' },
  { value: 'pending', label: 'En attente', color: 'text-warning' },
];

export const DEFAULT_ANCHOR_TARGETS = { brand: 70, exact: 10, partial: 15, naked: 5 };

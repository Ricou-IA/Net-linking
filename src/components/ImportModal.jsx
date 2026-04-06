import { useState, useRef } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { parseCSV, ANCHOR_TYPES } from '@/lib/utils';
import { Upload, FileText, Download, CheckCircle, AlertCircle, X } from 'lucide-react';

export function ImportModal({ open, onOpenChange, onImport, loading }) {
  const [rows, setRows] = useState([]);
  const [errors, setErrors] = useState([]);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef(null);

  function reset() {
    setRows([]);
    setErrors([]);
    setFileName('');
    if (fileRef.current) fileRef.current.value = '';
  }

  function handleClose() {
    reset();
    onOpenChange(false);
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      const parsed = parseCSV(text, ';');

      if (!parsed.length) {
        setErrors(['Fichier vide ou format invalide. Utilisez le séparateur point-virgule (;).']);
        setRows([]);
        return;
      }

      const requiredCols = ['donor_url', 'backlink_url', 'anchor_text', 'target_url', 'anchor_type'];
      const missingCols = requiredCols.filter(c => !(c in parsed[0]));
      if (missingCols.length) {
        setErrors([`Colonnes manquantes : ${missingCols.join(', ')}`]);
        setRows([]);
        return;
      }

      const validRows = [];
      const rowErrors = [];

      parsed.forEach((row, i) => {
        const lineErrors = [];
        if (!row.donor_url?.trim()) lineErrors.push('donor_url vide');
        if (!row.backlink_url?.trim()) lineErrors.push('backlink_url vide');
        if (!row.anchor_text?.trim()) lineErrors.push('anchor_text vide');
        if (!row.target_url?.trim()) lineErrors.push('target_url vide');
        if (!['brand', 'exact', 'partial', 'naked'].includes(row.anchor_type?.trim())) {
          lineErrors.push(`anchor_type invalide: "${row.anchor_type}"`);
        }

        if (lineErrors.length) {
          rowErrors.push(`Ligne ${i + 2}: ${lineErrors.join(', ')}`);
        } else {
          validRows.push({
            donor_url: row.donor_url.trim(),
            backlink_url: row.backlink_url.trim(),
            anchor_text: row.anchor_text.trim(),
            target_url: row.target_url.trim(),
            anchor_type: row.anchor_type.trim(),
            status: ['active', 'lost', 'pending'].includes(row.status?.trim()) ? row.status.trim() : 'active',
            notes: row.notes?.trim() || '',
          });
        }
      });

      setRows(validRows);
      setErrors(rowErrors);
    };
    reader.readAsText(file, 'UTF-8');
  }

  async function handleImport() {
    const result = await onImport(rows);
    if (result) {
      handleClose();
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleClose}
      title="Importer des backlinks"
      description="Importez en masse depuis un fichier CSV (séparateur point-virgule)."
      className="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Download example */}
        <div className="flex items-center justify-between p-3 bg-surface-50 rounded-lg border border-surface-200">
          <div className="flex items-center gap-2 text-sm text-surface-600">
            <FileText className="h-4 w-4" />
            <span>Besoin du format ? Téléchargez le fichier exemple.</span>
          </div>
          <a
            href="/import-exemple.csv"
            download="import-exemple.csv"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-500 bg-white border border-primary-200 rounded-lg hover:bg-primary-50 transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Exemple CSV
          </a>
        </div>

        {/* File input */}
        <div
          onClick={() => fileRef.current?.click()}
          className="border-2 border-dashed border-surface-300 rounded-lg p-8 text-center cursor-pointer hover:border-primary-400 hover:bg-primary-50/30 transition-colors"
        >
          <Upload className="h-8 w-8 text-surface-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-surface-700">
            {fileName || 'Cliquez pour sélectionner un fichier CSV'}
          </p>
          <p className="text-xs text-surface-500 mt-1">Format : CSV avec séparateur point-virgule (;)</p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt"
            onChange={handleFile}
            className="hidden"
          />
        </div>

        {/* Errors */}
        {errors.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 space-y-1">
            <div className="flex items-center gap-2 text-sm font-medium text-red-700">
              <AlertCircle className="h-4 w-4" />
              {errors.length} erreur(s) détectée(s)
            </div>
            <div className="max-h-32 overflow-y-auto space-y-0.5">
              {errors.map((err, i) => (
                <p key={i} className="text-xs text-red-600">{err}</p>
              ))}
            </div>
          </div>
        )}

        {/* Preview */}
        {rows.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-success">
              <CheckCircle className="h-4 w-4" />
              {rows.length} backlink(s) prêt(s) à importer
            </div>
            <div className="max-h-48 overflow-y-auto border border-surface-200 rounded-lg">
              <table className="w-full text-xs">
                <thead className="bg-surface-50 text-surface-600 sticky top-0">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Donneur</th>
                    <th className="text-left px-3 py-2 font-medium">Ancre</th>
                    <th className="text-left px-3 py-2 font-medium">Cible</th>
                    <th className="text-left px-3 py-2 font-medium">Type</th>
                    <th className="text-left px-3 py-2 font-medium">Statut</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-100">
                  {rows.slice(0, 20).map((row, i) => (
                    <tr key={i} className="hover:bg-surface-50/50">
                      <td className="px-3 py-1.5 font-mono truncate max-w-[140px]">{row.donor_url}</td>
                      <td className="px-3 py-1.5 truncate max-w-[120px]">{row.anchor_text}</td>
                      <td className="px-3 py-1.5 font-mono truncate max-w-[140px]">{row.target_url}</td>
                      <td className="px-3 py-1.5">
                        <Badge variant="blue">{ANCHOR_TYPES.find(t => t.value === row.anchor_type)?.label || row.anchor_type}</Badge>
                      </td>
                      <td className="px-3 py-1.5 capitalize">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {rows.length > 20 && (
                <p className="text-xs text-surface-500 text-center py-2">+{rows.length - 20} lignes non affichées...</p>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-surface-100">
          <Button variant="secondary" onClick={handleClose}>Annuler</Button>
          <Button
            variant="accent"
            onClick={handleImport}
            disabled={!rows.length || loading}
          >
            {loading ? 'Import en cours...' : `Importer ${rows.length} backlink(s)`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

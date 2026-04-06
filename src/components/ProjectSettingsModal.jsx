import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { projectsService } from '@/services/projects.service';
import { connectorsService, PROVIDERS } from '@/services/connectors.service';
import { useConnectors } from '@/hooks/useConnectors';
import { useAuth } from '@/contexts/AuthContext';
import { projectKeys } from '@/hooks/useProjects';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ANCHOR_TYPES, formatDateShort } from '@/lib/utils';
import { Key, ExternalLink, Trash2, CheckCircle, AlertCircle, Clock } from 'lucide-react';

export function ProjectSettingsModal({ open, onOpenChange, project }) {
  const [activeTab, setActiveTab] = useState('params');

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Paramètres du projet"
      className="max-w-lg"
    >
      {/* Tabs */}
      <div className="flex border-b border-surface-200 -mt-2 mb-4">
        {[
          { key: 'params', label: 'Cibles & calculs' },
          { key: 'connectors', label: 'Connecteurs API' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-primary-500 text-primary-500'
                : 'border-transparent text-surface-500 hover:text-surface-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'params' && <ParamsTab project={project} onClose={() => onOpenChange(false)} />}
      {activeTab === 'connectors' && <ConnectorsTab project={project} />}
    </Modal>
  );
}

// ============================================
// Params Tab (existing logic)
// ============================================
function ParamsTab({ project, onClose }) {
  const queryClient = useQueryClient();
  const [targets, setTargets] = useState({ brand: 70, exact: 10, partial: 15, naked: 5 });
  const [tolerance, setTolerance] = useState(1);
  const [rdTarget, setRdTarget] = useState(3);
  const [includeInactive, setIncludeInactive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (project) {
      setTargets(project.anchor_targets || { brand: 70, exact: 10, partial: 15, naked: 5 });
      setTolerance(project.anchor_tolerance || 1);
      setRdTarget(project.default_rd_target || 3);
      setIncludeInactive(project.include_inactive_in_calc || false);
    }
  }, [project]);

  const total = Object.values(targets).reduce((s, v) => s + Number(v || 0), 0);
  const isValid = total === 100;

  async function handleSave() {
    if (!isValid) { setError('Le total des cibles doit faire 100%'); return; }
    setError('');
    setSaving(true);
    const { error: err } = await projectsService.updateProject(project.id, {
      anchor_targets: targets,
      anchor_tolerance: Number(tolerance),
      default_rd_target: Number(rdTarget),
      include_inactive_in_calc: includeInactive,
    });
    setSaving(false);
    if (err) { setError(err); }
    else {
      queryClient.invalidateQueries({ queryKey: projectKeys.detail(project.id) });
      queryClient.invalidateQueries({ queryKey: projectKeys.anchors(project.id) });
      onClose();
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-surface-900">Cibles de répartition des ancres</h4>
        {ANCHOR_TYPES.map(type => (
          <div key={type.value} className="flex items-center justify-between">
            <label className="text-sm text-surface-700">{type.label}</label>
            <div className="flex items-center gap-2">
              <input type="number" min={0} max={100} value={targets[type.value]}
                onChange={(e) => setTargets(prev => ({ ...prev, [type.value]: Number(e.target.value) || 0 }))}
                className="w-20 px-2 py-1.5 text-sm text-right rounded-lg border border-surface-300 bg-white focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none"
              />
              <span className="text-sm text-surface-500">%</span>
            </div>
          </div>
        ))}
        <div className={`flex items-center justify-between text-sm font-medium pt-2 border-t border-surface-200 ${isValid ? 'text-success' : 'text-danger'}`}>
          <span>Total</span><span>{total}%</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <label className="text-sm font-medium text-surface-700">Tolérance</label>
          <p className="text-xs text-surface-500">Écart acceptable</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-surface-500">±</span>
          <input type="number" min={0} max={10} step={0.5} value={tolerance}
            onChange={(e) => setTolerance(e.target.value)}
            className="w-20 px-2 py-1.5 text-sm text-right rounded-lg border border-surface-300 bg-white focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none" />
          <span className="text-sm text-surface-500">%</span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <label className="text-sm font-medium text-surface-700">Domaines référents cible</label>
          <p className="text-xs text-surface-500">Par URL cible (par défaut)</p>
        </div>
        <input type="number" min={1} max={50} value={rdTarget}
          onChange={(e) => setRdTarget(e.target.value)}
          className="w-20 px-2 py-1.5 text-sm text-right rounded-lg border border-surface-300 bg-white focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none" />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <label className="text-sm font-medium text-surface-700">Inclure les inactifs</label>
          <p className="text-xs text-surface-500">Compter Perdu/En attente</p>
        </div>
        <button type="button" onClick={() => setIncludeInactive(!includeInactive)}
          className={`w-10 h-6 rounded-full transition-colors ${includeInactive ? 'bg-accent-500' : 'bg-surface-300'}`}>
          <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform mx-1 ${includeInactive ? 'translate-x-4' : 'translate-x-0'}`} />
        </button>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex justify-end gap-3 pt-4 border-t border-surface-100">
        <Button variant="secondary" onClick={onClose}>Annuler</Button>
        <Button variant="accent" onClick={handleSave} disabled={saving || !isValid}>
          {saving ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </div>
    </div>
  );
}

// ============================================
// Connectors Tab
// ============================================
function ConnectorsTab({ project }) {
  const { orgId } = useAuth();
  const { data: connectors, isLoading, upsertMutation, deleteMutation } = useConnectors(project?.id);
  const [editingProvider, setEditingProvider] = useState(null);
  const [apiKeyInput, setApiKeyInput] = useState('');

  function getConnector(providerId) {
    return connectors?.find(c => c.provider === providerId);
  }

  function handleEdit(provider) {
    const existing = getConnector(provider.id);
    setEditingProvider(provider.id);
    setApiKeyInput(existing?.api_key || '');
  }

  async function handleSave(providerId) {
    if (!apiKeyInput.trim()) return;
    await upsertMutation.mutateAsync({ provider: providerId, apiKey: apiKeyInput.trim() });
    setEditingProvider(null);
    setApiKeyInput('');
  }

  async function handleDelete(connectorId) {
    if (confirm('Supprimer ce connecteur ?')) {
      await deleteMutation.mutateAsync(connectorId);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-surface-500">
        Connectez vos outils SEO pour crawler automatiquement les backlinks.
      </p>

      <div className="space-y-3">
        {PROVIDERS.map(provider => {
          const connector = getConnector(provider.id);
          const isEditing = editingProvider === provider.id;

          return (
            <div key={provider.id} className={`rounded-lg border p-4 ${
              connector ? 'border-accent-500/30 bg-accent-500/5' : 'border-surface-200'
            } ${!provider.available && !connector ? 'opacity-50' : ''}`}>

              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    connector ? 'bg-accent-500/20 text-accent-600' : 'bg-surface-100 text-surface-400'
                  }`}>
                    <Key className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-surface-900">{provider.name}</span>
                      {connector && <Badge variant="green">Connecté</Badge>}
                      {!provider.available && !connector && <Badge variant="gray">Bientôt</Badge>}
                    </div>
                    <p className="text-xs text-surface-500 mt-0.5">{provider.description}</p>
                  </div>
                </div>

                {provider.available && (
                  <div className="flex gap-1.5">
                    {connector && !isEditing && (
                      <button onClick={() => handleDelete(connector.id)}
                        className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Supprimer">
                        <Trash2 className="h-4 w-4 text-surface-400 hover:text-danger" />
                      </button>
                    )}
                    {!isEditing && (
                      <Button size="sm" variant={connector ? 'secondary' : 'primary'}
                        onClick={() => handleEdit(provider)}>
                        {connector ? 'Modifier' : 'Connecter'}
                      </Button>
                    )}
                  </div>
                )}
              </div>

              {/* Edit form */}
              {isEditing && (
                <div className="mt-3 pt-3 border-t border-surface-200 space-y-3">
                  <Input
                    placeholder={provider.placeholder}
                    value={apiKeyInput}
                    onChange={(e) => setApiKeyInput(e.target.value)}
                    type="password"
                  />
                  <div className="flex items-center justify-between">
                    <a href={provider.helpUrl} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-primary-500 hover:underline flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" /> Obtenir une clé API
                    </a>
                    <div className="flex gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setEditingProvider(null)}>
                        Annuler
                      </Button>
                      <Button size="sm" variant="accent" onClick={() => handleSave(provider.id)}
                        disabled={!apiKeyInput.trim() || upsertMutation.isPending}>
                        {upsertMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Last crawl info */}
              {connector && !isEditing && connector.last_crawl_at && (
                <div className="mt-2 pt-2 border-t border-surface-100 flex items-center gap-2 text-xs text-surface-500">
                  {connector.last_crawl_status === 'success' && <CheckCircle className="h-3.5 w-3.5 text-success" />}
                  {connector.last_crawl_status === 'error' && <AlertCircle className="h-3.5 w-3.5 text-danger" />}
                  {connector.last_crawl_status === 'running' && <Clock className="h-3.5 w-3.5 text-warning animate-pulse" />}
                  <span>{connector.last_crawl_message || `Dernier crawl : ${formatDateShort(connector.last_crawl_at)}`}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

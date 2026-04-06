import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProject, useAnchorDistribution, useReferringDomains } from '@/hooks/useProjects';
import { useBacklinks } from '@/hooks/useBacklinks';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge, StatusBadge, AnchorIndicator } from '@/components/ui/Badge';
import { EmptyState, PageLoader } from '@/components/ui/EmptyState';
import { BacklinkModal } from '@/components/BacklinkModal';
import { ImportModal } from '@/components/ImportModal';
import { AnchorChart } from '@/components/AnchorChart';
import { CrawlButton } from '@/components/CrawlButton';
import { ProjectSettingsModal } from '@/components/ProjectSettingsModal';
import { backlinksService } from '@/services/backlinks.service';
import { exportToCSV, ANCHOR_TYPES, BACKLINK_STATUSES, formatDateShort } from '@/lib/utils';
import {
  Plus, Search, Download, Upload, Settings, ArrowLeft, Link2,
  ExternalLink, Trash2, Pencil, ChevronDown, ChevronRight,
} from 'lucide-react';

export default function ProjectDetail() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { canEdit, isClient, orgId } = useAuth();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [anchorFilter, setAnchorFilter] = useState('all');
  const [showBacklinkModal, setShowBacklinkModal] = useState(false);
  const [editingBacklink, setEditingBacklink] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('backlinks');

  const { data: project, isLoading: projectLoading } = useProject(projectId);
  const { data: anchorDist } = useAnchorDistribution(projectId);
  const { data: referringDomains } = useReferringDomains(projectId);
  const { data: backlinksResult, isLoading: backlinksLoading, createMutation, updateMutation, deleteMutation } = useBacklinks(projectId, { search, status: statusFilter, anchorType: anchorFilter });

  const backlinks = backlinksResult?.data || [];

  if (projectLoading) return <PageLoader />;
  if (!project) return <EmptyState icon={Link2} title="Projet introuvable" />;

  function handleExportCSV() {
    const rows = backlinks.map(b => ({
      'URL donneur': b.donor_url,
      'URL backlink': b.backlink_url,
      'Texte ancre': b.anchor_text,
      'URL cible': b.target_url,
      'Type ancre': ANCHOR_TYPES.find(t => t.value === b.anchor_type)?.label || b.anchor_type,
      'Statut': BACKLINK_STATUSES.find(s => s.value === b.status)?.label || b.status,
      'Date ajout': formatDateShort(b.added_at),
    }));
    exportToCSV(rows, `linktrack-${project.domain}-${new Date().toISOString().slice(0, 10)}`);
  }

  async function handleImport(rows) {
    setImportLoading(true);
    const { data, error } = await backlinksService.importBacklinks(orgId, projectId, rows);
    setImportLoading(false);
    if (error) {
      alert(`Erreur lors de l'import : ${error}`);
      return false;
    }
    // Invalidate all queries
    createMutation.reset();
    window.location.reload();
    return true;
  }

  function openEdit(backlink) {
    setEditingBacklink(backlink);
    setShowBacklinkModal(true);
  }

  function closeModal() {
    setShowBacklinkModal(false);
    setEditingBacklink(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-surface-100 rounded-lg transition-colors">
            <ArrowLeft className="h-5 w-5 text-surface-500" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-surface-900">{project.name}</h1>
            <p className="text-sm text-surface-500 font-mono">{project.domain}</p>
          </div>
          <StatusBadge status={project.status} />
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <Button variant="secondary" size="sm" onClick={() => setShowSettings(true)}>
              <Settings className="h-4 w-4" />
              Paramètres
            </Button>
          )}
          {canEdit && (
            <Button variant="secondary" size="sm" onClick={() => setShowImport(true)}>
              <Upload className="h-4 w-4" />
              Import CSV
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={handleExportCSV} disabled={!backlinks.length}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Crawl CTA */}
      {canEdit && (
        <CrawlButton projectId={projectId} onComplete={() => window.location.reload()} />
      )}

      {/* Anchor Distribution + Referring Domains Summary */}
      <div className="grid gap-4 lg:grid-cols-2">
        <AnchorChart distribution={anchorDist} targets={project.anchor_targets} />
        <ReferringDomainsSummary domains={referringDomains} />
      </div>

      {/* Tabs */}
      <div className="flex border-b border-surface-200">
        {[
          { key: 'backlinks', label: 'Backlinks' },
          { key: 'domains', label: 'Domaines référents' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-primary-500 text-primary-500'
                : 'border-transparent text-surface-500 hover:text-surface-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'backlinks' && (
        <>
          {/* Filters row */}
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher..."
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-surface-300 bg-white focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-surface-300 bg-white"
            >
              <option value="all">Tous statuts</option>
              {BACKLINK_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            <select
              value={anchorFilter}
              onChange={(e) => setAnchorFilter(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-surface-300 bg-white"
            >
              <option value="all">Tous types</option>
              {ANCHOR_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <div className="flex-1" />
            {canEdit && (
              <Button variant="accent" size="sm" onClick={() => setShowBacklinkModal(true)}>
                <Plus className="h-4 w-4" />
                Ajouter un backlink
              </Button>
            )}
          </div>

          {/* Backlinks table */}
          {backlinksLoading ? <PageLoader /> : !backlinks.length ? (
            <EmptyState
              icon={Link2}
              title="Aucun backlink"
              description="Ajoutez votre premier backlink pour ce projet."
              action={canEdit && (
                <Button variant="accent" onClick={() => setShowBacklinkModal(true)}>
                  <Plus className="h-4 w-4" />
                  Ajouter un backlink
                </Button>
              )}
            />
          ) : (
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-50 text-surface-600">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium">URL donneur</th>
                      <th className="text-left px-4 py-3 font-medium">Ancre</th>
                      <th className="text-left px-4 py-3 font-medium">URL cible</th>
                      <th className="text-left px-4 py-3 font-medium">Type</th>
                      <th className="text-left px-4 py-3 font-medium">Statut</th>
                      <th className="text-left px-4 py-3 font-medium">Date</th>
                      {canEdit && <th className="text-right px-4 py-3 font-medium">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-100">
                    {backlinks.map(bl => (
                      <tr key={bl.id} className="hover:bg-surface-50/50">
                        <td className="px-4 py-3">
                          <div className="max-w-[200px] truncate font-mono text-xs text-surface-600" title={bl.donor_url}>
                            {bl.donor_domain}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-medium text-surface-900 max-w-[180px] truncate block">{bl.anchor_text}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="max-w-[200px] truncate font-mono text-xs text-surface-600" title={bl.target_url}>
                            {bl.target_url}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="blue">{ANCHOR_TYPES.find(t => t.value === bl.anchor_type)?.label || bl.anchor_type}</Badge>
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={bl.status} /></td>
                        <td className="px-4 py-3 text-surface-500 whitespace-nowrap">{formatDateShort(bl.added_at)}</td>
                        {canEdit && (
                          <td className="px-4 py-3 text-right">
                            <div className="flex justify-end gap-1">
                              <button onClick={() => openEdit(bl)} className="p-1.5 hover:bg-surface-100 rounded-lg transition-colors" title="Modifier">
                                <Pencil className="h-4 w-4 text-surface-400" />
                              </button>
                              <button
                                onClick={() => { if (confirm('Supprimer ce backlink ?')) deleteMutation.mutate(bl.id); }}
                                className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                                title="Supprimer"
                              >
                                <Trash2 className="h-4 w-4 text-surface-400 hover:text-danger" />
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}

      {activeTab === 'domains' && (
        <ReferringDomainsTable domains={referringDomains} />
      )}

      <BacklinkModal
        open={showBacklinkModal}
        onOpenChange={closeModal}
        backlink={editingBacklink}
        onSubmit={async (data) => {
          if (editingBacklink) {
            await updateMutation.mutateAsync({ id: editingBacklink.id, ...data });
          } else {
            await createMutation.mutateAsync(data);
          }
          closeModal();
        }}
        loading={createMutation.isPending || updateMutation.isPending}
      />

      <ImportModal
        open={showImport}
        onOpenChange={setShowImport}
        onImport={handleImport}
        loading={importLoading}
      />

      <ProjectSettingsModal
        open={showSettings}
        onOpenChange={setShowSettings}
        project={project}
      />
    </div>
  );
}

function ReferringDomainsSummary({ domains }) {
  if (!domains?.length) {
    return (
      <Card>
        <CardHeader><h3 className="font-semibold text-surface-900">Domaines référents</h3></CardHeader>
        <CardContent>
          <p className="text-sm text-surface-500">Aucune donnée disponible.</p>
        </CardContent>
      </Card>
    );
  }

  const greenCount = domains.filter(d => d.rd_status === 'green').length;
  const redCount = domains.filter(d => d.rd_status === 'red').length;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-surface-900">Domaines référents par URL</h3>
          <div className="flex gap-3 text-xs">
            <span className="flex items-center gap-1"><AnchorIndicator status="green" /> {greenCount} OK</span>
            <span className="flex items-center gap-1"><AnchorIndicator status="red" /> {redCount} sous cible</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {domains.slice(0, 5).map(d => (
            <div key={d.target_url} className="flex items-center justify-between text-sm">
              <span className="font-mono text-xs text-surface-600 truncate max-w-[60%]">{d.target_url}</span>
              <div className="flex items-center gap-2">
                <span className="font-bold">{d.referring_domains_count}</span>
                <span className="text-surface-400">/ {d.rd_target}</span>
                <AnchorIndicator status={d.rd_status} />
              </div>
            </div>
          ))}
          {domains.length > 5 && (
            <p className="text-xs text-surface-400 text-center pt-1">
              +{domains.length - 5} URLs...
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ReferringDomainsTable({ domains }) {
  const [expanded, setExpanded] = useState({});

  if (!domains?.length) {
    return <EmptyState icon={Globe} title="Aucune donnée" description="Ajoutez des backlinks pour voir les domaines référents." />;
  }

  return (
    <Card>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface-50 text-surface-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium w-8" />
              <th className="text-left px-4 py-3 font-medium">URL cible</th>
              <th className="text-center px-4 py-3 font-medium">Domaines référents</th>
              <th className="text-center px-4 py-3 font-medium">Cible</th>
              <th className="text-center px-4 py-3 font-medium">Delta</th>
              <th className="text-center px-4 py-3 font-medium">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-100">
            {domains.map(d => (
              <>
                <tr key={d.target_url} className="hover:bg-surface-50/50 cursor-pointer" onClick={() => setExpanded(prev => ({ ...prev, [d.target_url]: !prev[d.target_url] }))}>
                  <td className="px-4 py-3">
                    {expanded[d.target_url] ? <ChevronDown className="h-4 w-4 text-surface-400" /> : <ChevronRight className="h-4 w-4 text-surface-400" />}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-surface-700 max-w-[300px] truncate">{d.target_url}</td>
                  <td className="px-4 py-3 text-center font-bold">{d.referring_domains_count}</td>
                  <td className="px-4 py-3 text-center text-surface-500">{d.rd_target}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={d.rd_delta >= 0 ? 'text-success font-medium' : 'text-danger font-medium'}>
                      {d.rd_delta >= 0 ? '+' : ''}{d.rd_delta}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center"><AnchorIndicator status={d.rd_status} /></td>
                </tr>
                {expanded[d.target_url] && (
                  <tr key={`${d.target_url}-expanded`}>
                    <td />
                    <td colSpan={5} className="px-4 py-3 bg-surface-50">
                      <div className="flex flex-wrap gap-2">
                        {d.donor_domains_list?.map(domain => (
                          <Badge key={domain} variant="blue">{domain}</Badge>
                        ))}
                      </div>
                    </td>
                  </tr>
                )}
              </>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

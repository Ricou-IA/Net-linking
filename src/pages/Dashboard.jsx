import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge, StatusBadge } from '@/components/ui/Badge';
import { EmptyState, PageLoader } from '@/components/ui/EmptyState';
import { ProjectModal } from '@/components/ProjectModal';
import { Plus, Search, Link2, Globe, ExternalLink } from 'lucide-react';

export default function Dashboard() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { canEdit } = useAuth();
  const navigate = useNavigate();

  const { data: projects, isLoading, createMutation } = useProjects({ search, status: statusFilter });

  if (isLoading) return <PageLoader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>
          <p className="text-sm text-surface-500 mt-1">Vue globale de tous vos projets netlinking</p>
        </div>
        {canEdit && (
          <Button variant="accent" onClick={() => setShowCreateModal(true)}>
            <Plus className="h-4 w-4" />
            Nouveau projet
          </Button>
        )}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Projets actifs" value={projects?.filter(p => p.status === 'active').length || 0} icon={Globe} />
        <StatCard label="Total backlinks" value={projects?.reduce((s, p) => s + (p.total_backlinks || 0), 0) || 0} icon={Link2} />
        <StatCard label="Backlinks actifs" value={projects?.reduce((s, p) => s + (p.active_backlinks || 0), 0) || 0} icon={ExternalLink} color="text-success" />
        <StatCard label="Domaines uniques" value={projects?.reduce((s, p) => s + (p.unique_donor_domains || 0), 0) || 0} icon={Globe} color="text-accent-500" />
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-surface-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un projet..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-surface-300 bg-white focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none"
          />
        </div>
        <div className="flex gap-2">
          {['active', 'archived', 'all'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                statusFilter === s
                  ? 'bg-primary-500 text-white border-primary-500'
                  : 'bg-white text-surface-600 border-surface-300 hover:bg-surface-50'
              }`}
            >
              {s === 'all' ? 'Tous' : s === 'active' ? 'Actifs' : 'Archivés'}
            </button>
          ))}
        </div>
      </div>

      {/* Projects grid */}
      {!projects?.length ? (
        <EmptyState
          icon={Link2}
          title="Aucun projet"
          description="Créez votre premier projet pour commencer le suivi de vos backlinks."
          action={canEdit && (
            <Button variant="accent" onClick={() => setShowCreateModal(true)}>
              <Plus className="h-4 w-4" />
              Nouveau projet
            </Button>
          )}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map(project => (
            <ProjectCard key={project.project_id} project={project} onClick={() => navigate(`/projects/${project.project_id}`)} />
          ))}
        </div>
      )}

      <ProjectModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onSubmit={async (data) => {
          await createMutation.mutateAsync(data);
          setShowCreateModal(false);
        }}
        loading={createMutation.isPending}
      />
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color = 'text-primary-500' }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-3">
        <div className={`p-2 rounded-lg bg-surface-50 ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-surface-900">{value}</p>
          <p className="text-xs text-surface-500">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectCard({ project, onClick }) {
  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <h3 className="font-semibold text-surface-900 truncate">{project.name}</h3>
            <p className="text-xs text-surface-500 font-mono truncate">{project.domain}</p>
          </div>
          <StatusBadge status={project.status} />
        </div>

        <div className="grid grid-cols-3 gap-3 pt-2 border-t border-surface-100">
          <div className="text-center">
            <p className="text-lg font-bold text-surface-900">{project.active_backlinks || 0}</p>
            <p className="text-xs text-surface-500">Actifs</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-surface-900">{project.unique_target_urls || 0}</p>
            <p className="text-xs text-surface-500">URLs cibles</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-surface-900">{project.unique_donor_domains || 0}</p>
            <p className="text-xs text-surface-500">Domaines</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

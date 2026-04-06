import { useNavigate } from 'react-router-dom';
import { useProjects } from '@/hooks/useProjects';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/Badge';
import { PageLoader, EmptyState } from '@/components/ui/EmptyState';
import { Link2, ExternalLink } from 'lucide-react';
import { formatDateFR } from '@/lib/utils';

export default function Projects() {
  const { isClient } = useAuth();
  const navigate = useNavigate();
  const { data: projects, isLoading } = useProjects({ status: 'active' });

  if (isLoading) return <PageLoader />;

  if (!projects?.length) {
    return <EmptyState icon={Link2} title="Aucun projet disponible" />;
  }

  // Client sees only their projects (already filtered by RLS)
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-surface-900">
        {isClient ? 'Vos rapports' : 'Projets'}
      </h1>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map(project => (
          <Card
            key={project.project_id}
            className="hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => navigate(`/projects/${project.project_id}`)}
          >
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-surface-900">{project.name}</h3>
                  <p className="text-xs text-surface-500 font-mono">{project.domain}</p>
                </div>
                <StatusBadge status={project.status} />
              </div>
              <div className="flex items-center gap-4 text-sm text-surface-600 pt-2 border-t border-surface-100">
                <span className="flex items-center gap-1">
                  <Link2 className="h-3.5 w-3.5" /> {project.active_backlinks || 0} backlinks
                </span>
                <span className="flex items-center gap-1">
                  <ExternalLink className="h-3.5 w-3.5" /> {project.unique_donor_domains || 0} domaines
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

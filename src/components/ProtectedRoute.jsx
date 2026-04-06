import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { PageLoader } from '@/components/ui/EmptyState';

export function ProtectedRoute({ children, requiredRole }) {
  const { user, membership, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (!membership) return <Navigate to="/login" replace />;
  if (requiredRole && membership.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
}

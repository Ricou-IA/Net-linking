import { supabase } from '@/lib/supabaseClient';
import { withErrorHandling } from '@/lib/utils';

export const PROVIDERS = [
  {
    id: 'ahrefs',
    name: 'Ahrefs',
    description: 'Backlinks, domaines référents, métriques DR/UR',
    helpUrl: 'https://ahrefs.com/api',
    placeholder: 'Votre token API Ahrefs',
    available: true,
  },
  {
    id: 'moz',
    name: 'Moz',
    description: 'Link Explorer, Domain Authority, Page Authority',
    helpUrl: 'https://moz.com/products/api',
    placeholder: 'Votre clé API Moz',
    available: false,
  },
  {
    id: 'semrush',
    name: 'SEMrush',
    description: 'Backlinks, analytics, audit SEO',
    helpUrl: 'https://www.semrush.com/api/',
    placeholder: 'Votre clé API SEMrush',
    available: false,
  },
  {
    id: 'gsc',
    name: 'Google Search Console',
    description: 'Liens entrants vus par Google',
    helpUrl: 'https://search.google.com/search-console',
    placeholder: 'Token OAuth GSC',
    available: false,
  },
];

export const connectorsService = {
  async getConnectors(projectId) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('api_connectors')
        .select('*')
        .eq('project_id', projectId);
      if (error) throw error;
      return { data };
    });
  },

  async upsertConnector(orgId, projectId, provider, apiKey) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('api_connectors')
        .upsert(
          {
            org_id: orgId,
            project_id: projectId,
            provider,
            api_key: apiKey,
            is_active: true,
          },
          { onConflict: 'project_id,provider' }
        )
        .select()
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async deleteConnector(connectorId) {
    return withErrorHandling(async () => {
      const { error } = await supabase
        .schema('linktrack')
        .from('api_connectors')
        .delete()
        .eq('id', connectorId);
      if (error) throw error;
      return { data: true };
    });
  },

  async crawlBacklinks(projectId, provider) {
    return withErrorHandling(async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Non authentifié');

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/crawl-backlinks`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ project_id: projectId, provider }),
        }
      );

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Erreur lors du crawl');
      return { data: result };
    });
  },
};

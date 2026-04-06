import { supabase } from '@/lib/supabaseClient';
import { withErrorHandling } from '@/lib/utils';

export const projectsService = {
  async getProjects(orgId, { search, status } = {}) {
    return withErrorHandling(async () => {
      let query = supabase
        .from('linktrack_project_summary')
        .select('*')
        .eq('org_id', orgId);

      if (status && status !== 'all') query = query.eq('status', status);
      if (search) query = query.ilike('name', `%${search}%`);

      query = query.order('created_at', { ascending: false });

      const { data, error } = await query;
      if (error) throw error;
      return { data };
    });
  },

  async getProject(projectId) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async createProject(orgId, payload) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('projects')
        .insert([{ ...payload, org_id: orgId }])
        .select()
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async updateProject(projectId, payload) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('projects')
        .update(payload)
        .eq('id', projectId)
        .select()
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async deleteProject(projectId) {
    return withErrorHandling(async () => {
      const { error } = await supabase
        .schema('linktrack')
        .from('projects')
        .update({ status: 'deleted' })
        .eq('id', projectId);
      if (error) throw error;
      return { data: true };
    });
  },

  async getAnchorDistribution(projectId) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .from('linktrack_anchor_distribution')
        .select('*')
        .eq('project_id', projectId)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return { data };
    });
  },

  async getReferringDomains(projectId) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .from('linktrack_referring_domains')
        .select('*')
        .eq('project_id', projectId)
        .order('referring_domains_count', { ascending: true });
      if (error) throw error;
      return { data };
    });
  },
};

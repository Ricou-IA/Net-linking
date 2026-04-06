import { supabase } from '@/lib/supabaseClient';
import { withErrorHandling, extractRootDomain, ensureProtocol } from '@/lib/utils';

export const backlinksService = {
  async getBacklinks(projectId, { search, status, anchorType, orderBy = 'created_at', ascending = false } = {}) {
    return withErrorHandling(async () => {
      let query = supabase
        .schema('linktrack')
        .from('backlinks')
        .select('*', { count: 'exact' })
        .eq('project_id', projectId);

      if (status && status !== 'all') query = query.eq('status', status);
      if (anchorType && anchorType !== 'all') query = query.eq('anchor_type', anchorType);
      if (search) {
        query = query.or(
          `donor_url.ilike.%${search}%,backlink_url.ilike.%${search}%,anchor_text.ilike.%${search}%,target_url.ilike.%${search}%`
        );
      }

      query = query.order(orderBy, { ascending });

      const { data, error, count } = await query;
      if (error) throw error;
      return { data, count };
    });
  },

  async createBacklink(orgId, projectId, payload) {
    return withErrorHandling(async () => {
      const normalizedPayload = {
        ...payload,
        donor_url: ensureProtocol(payload.donor_url),
        backlink_url: ensureProtocol(payload.backlink_url),
        target_url: ensureProtocol(payload.target_url),
      };
      const donorDomain = extractRootDomain(normalizedPayload.donor_url);
      const { data, error } = await supabase
        .schema('linktrack')
        .from('backlinks')
        .insert([{
          ...normalizedPayload,
          org_id: orgId,
          project_id: projectId,
          donor_domain: donorDomain,
        }])
        .select()
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async updateBacklink(backlinkId, payload) {
    return withErrorHandling(async () => {
      const updates = { ...payload };
      if (updates.donor_url) updates.donor_url = ensureProtocol(updates.donor_url);
      if (updates.backlink_url) updates.backlink_url = ensureProtocol(updates.backlink_url);
      if (updates.target_url) updates.target_url = ensureProtocol(updates.target_url);
      if (updates.donor_url) {
        updates.donor_domain = extractRootDomain(updates.donor_url);
      }
      const { data, error } = await supabase
        .schema('linktrack')
        .from('backlinks')
        .update(updates)
        .eq('id', backlinkId)
        .select()
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async importBacklinks(orgId, projectId, rows) {
    return withErrorHandling(async () => {
      const records = rows.map(row => ({
        org_id: orgId,
        project_id: projectId,
        donor_url: ensureProtocol(row.donor_url),
        donor_domain: extractRootDomain(row.donor_url),
        backlink_url: ensureProtocol(row.backlink_url),
        anchor_text: row.anchor_text,
        target_url: ensureProtocol(row.target_url),
        anchor_type: ['brand', 'exact', 'partial', 'naked'].includes(row.anchor_type) ? row.anchor_type : 'brand',
        status: ['active', 'lost', 'pending'].includes(row.status) ? row.status : 'active',
        notes: row.notes || null,
      }));
      const { data, error } = await supabase
        .schema('linktrack')
        .from('backlinks')
        .insert(records)
        .select();
      if (error) throw error;
      return { data, count: data.length };
    });
  },

  async deleteBacklink(backlinkId) {
    return withErrorHandling(async () => {
      const { error } = await supabase
        .schema('linktrack')
        .from('backlinks')
        .delete()
        .eq('id', backlinkId);
      if (error) throw error;
      return { data: true };
    });
  },
};

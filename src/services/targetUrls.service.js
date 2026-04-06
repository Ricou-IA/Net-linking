import { supabase } from '@/lib/supabaseClient';
import { withErrorHandling } from '@/lib/utils';

export const targetUrlsService = {
  async getSettings(projectId) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('target_url_settings')
        .select('*')
        .eq('project_id', projectId);
      if (error) throw error;
      return { data };
    });
  },

  async upsertSetting(orgId, projectId, targetUrl, rdTarget) {
    return withErrorHandling(async () => {
      const { data, error } = await supabase
        .schema('linktrack')
        .from('target_url_settings')
        .upsert(
          { org_id: orgId, project_id: projectId, target_url: targetUrl, rd_target: rdTarget },
          { onConflict: 'project_id,target_url' }
        )
        .select()
        .single();
      if (error) throw error;
      return { data };
    });
  },

  async deleteSetting(settingId) {
    return withErrorHandling(async () => {
      const { error } = await supabase
        .schema('linktrack')
        .from('target_url_settings')
        .delete()
        .eq('id', settingId);
      if (error) throw error;
      return { data: true };
    });
  },
};

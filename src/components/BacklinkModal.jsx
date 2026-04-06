import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ANCHOR_TYPES, BACKLINK_STATUSES } from '@/lib/utils';

const schema = z.object({
  donor_url: z.string().min(3, 'URL du site donneur requise'),
  backlink_url: z.string().min(3, 'URL du backlink requise'),
  anchor_text: z.string().min(1, 'Texte d\'ancre requis').max(500, 'Maximum 500 caractères'),
  target_url: z.string().min(3, 'URL cible requise'),
  anchor_type: z.enum(['brand', 'exact', 'partial', 'naked'], { required_error: 'Sélectionnez un type' }),
  status: z.enum(['active', 'lost', 'pending']).default('active'),
  notes: z.string().optional(),
  added_at: z.string().optional(),
});

export function BacklinkModal({ open, onOpenChange, onSubmit, loading, backlink }) {
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      donor_url: '',
      backlink_url: '',
      anchor_text: '',
      target_url: '',
      anchor_type: 'brand',
      status: 'active',
      notes: '',
      added_at: new Date().toISOString().slice(0, 10),
    },
  });

  useEffect(() => {
    if (backlink) {
      reset({
        donor_url: backlink.donor_url,
        backlink_url: backlink.backlink_url,
        anchor_text: backlink.anchor_text,
        target_url: backlink.target_url,
        anchor_type: backlink.anchor_type,
        status: backlink.status,
        notes: backlink.notes || '',
        added_at: backlink.added_at?.slice(0, 10) || '',
      });
    } else {
      reset({
        donor_url: '',
        backlink_url: '',
        anchor_text: '',
        target_url: '',
        anchor_type: 'brand',
        status: 'active',
        notes: '',
        added_at: new Date().toISOString().slice(0, 10),
      });
    }
  }, [backlink, open, reset]);

  const selectedAnchorType = watch('anchor_type');

  async function handleFormSubmit(data) {
    await onSubmit(data);
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={backlink ? 'Modifier le backlink' : 'Ajouter un backlink'}
      className="max-w-xl"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <Input
          label="URL du site donneur *"
          placeholder="www.site-donneur.com"
          error={errors.donor_url?.message}
          {...register('donor_url')}
        />
        <Input
          label="URL du backlink (page exacte) *"
          placeholder="www.site-donneur.com/article-avec-lien"
          error={errors.backlink_url?.message}
          {...register('backlink_url')}
        />
        <Input
          label="Texte d'ancre *"
          placeholder="Ex : agence SEO Paris"
          error={errors.anchor_text?.message}
          {...register('anchor_text')}
        />
        <Input
          label="URL cible (page bénéficiaire) *"
          placeholder="www.mon-client.com/service"
          error={errors.target_url?.message}
          {...register('target_url')}
        />

        {/* Anchor type radio */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-surface-700">Type d'ancre *</label>
          <div className="grid grid-cols-2 gap-2">
            {ANCHOR_TYPES.map(type => (
              <label
                key={type.value}
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedAnchorType === type.value
                    ? 'border-primary-400 bg-primary-50/50'
                    : 'border-surface-200 hover:border-surface-300'
                }`}
              >
                <input
                  type="radio"
                  value={type.value}
                  {...register('anchor_type')}
                  className="mt-0.5"
                />
                <div>
                  <span className="text-sm font-medium text-surface-900">{type.label}</span>
                  <p className="text-xs text-surface-500 mt-0.5">{type.description}</p>
                </div>
              </label>
            ))}
          </div>
          {errors.anchor_type && <p className="text-xs text-danger">{errors.anchor_type.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-surface-700">Statut</label>
            <select {...register('status')} className="w-full px-3 py-2 text-sm rounded-lg border border-surface-300 bg-white focus:ring-2 focus:ring-primary-400 focus:border-transparent outline-none">
              {BACKLINK_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          <Input
            label="Date d'ajout"
            type="date"
            {...register('added_at')}
          />
        </div>

        <Textarea
          label="Notes / commentaires"
          placeholder="Contexte éditorial, contact, etc."
          {...register('notes')}
        />

        <div className="flex justify-end gap-3 pt-4 border-t border-surface-100">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" variant="accent" disabled={loading}>
            {loading ? 'Enregistrement...' : backlink ? 'Modifier' : 'Ajouter'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { DEFAULT_ANCHOR_TARGETS } from '@/lib/utils';

const schema = z.object({
  name: z.string().min(2, 'Nom requis (min 2 caractères)'),
  domain: z.string().min(3, 'Domaine requis').refine(
    v => /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(v),
    'Format de domaine invalide (ex: example.com)'
  ),
});

export function ProjectModal({ open, onOpenChange, onSubmit, loading, project }) {
  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: project?.name || '',
      domain: project?.domain || '',
    },
  });

  async function handleFormSubmit(data) {
    const payload = project
      ? data
      : { ...data, anchor_targets: DEFAULT_ANCHOR_TARGETS };
    await onSubmit(payload);
    reset();
  }

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={project ? 'Modifier le projet' : 'Nouveau projet'}
      description="Un projet correspond à un site client."
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
        <Input
          label="Nom du client"
          placeholder="Ex : NEWP, Mayer Énergie..."
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Domaine cible"
          placeholder="example.com"
          error={errors.domain?.message}
          {...register('domain')}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Annuler
          </Button>
          <Button type="submit" variant="accent" disabled={loading}>
            {loading ? 'Enregistrement...' : project ? 'Modifier' : 'Créer le projet'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

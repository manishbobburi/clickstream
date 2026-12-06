import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ImagePlus, XIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

import { useCreateProject } from '../hooks';
import {
  ACCEPTED_PROJECT_LOGO_TYPES,
  createProjectSchema,
  type CreateProjectFormValues,
} from '../project-schema';
import type { Project } from '../types';

interface CreateProjectFormProps {
  onSuccess: (project: Project) => void;
  onCancel: () => void;
}

export function CreateProjectForm({ onSuccess, onCancel }: CreateProjectFormProps) {
  const createProjectMutation = useCreateProject();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);

  const form = useForm<CreateProjectFormValues>({
    resolver: zodResolver(createProjectSchema),
    defaultValues: {
      name: '',
      websiteUrl: '',
      description: '',
      logo: null,
    },
  });

  const selectedLogo = form.watch('logo');

  useEffect(() => {
    if (!selectedLogo) {
      setLogoPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(selectedLogo);
    setLogoPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedLogo]);

  const handleLogoChange = (file: File | null) => {
    form.setValue('logo', file, { shouldValidate: true });
  };

  const handleLogoClear = () => {
    handleLogoChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLogoDrop = (event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (createProjectMutation.isPending) {
      return;
    }

    const droppedFile = event.dataTransfer.files?.[0] ?? null;
    if (droppedFile) {
      handleLogoChange(droppedFile);
    }
  };

  const handleSubmit = (values: CreateProjectFormValues) => {
    createProjectMutation.mutate(
      {
        name: values.name,
        ...(values.websiteUrl ? { websiteUrl: values.websiteUrl } : {}),
        ...(values.description ? { description: values.description } : {}),
        ...(values.logo ? { logo: values.logo } : {}),
      },
      {
        onSuccess: ({ project, logoUploadFailed }) => {
          if (logoUploadFailed) {
            toast.add({
              type: 'warning',
              title: 'Project created without logo',
              description: 'Your project was created, but uploading the logo failed.',
            });
          }

          onSuccess(project);
        },
      }
    );
  };

  return (
    <form onSubmit={form.handleSubmit(handleSubmit)} className="min-w-0 space-y-6">
      <Field data-invalid={!!form.formState.errors.logo}>
        <div className="flex min-w-0 items-stretch gap-4">
          <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted/40">
            {logoPreviewUrl ? (
              <>
                <img
                  src={logoPreviewUrl}
                  alt="Project logo preview"
                  className="size-full object-cover"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-xs"
                  aria-label="Remove logo"
                  disabled={createProjectMutation.isPending}
                  onClick={handleLogoClear}
                  className="absolute top-1 right-1"
                >
                  <XIcon className="size-3" />
                </Button>
              </>
            ) : (
              <ImagePlus className="size-6 text-muted-foreground" />
            )}
          </div>

          <Button
            type="button"
            variant="ghost"
            aria-label="Upload project logo"
            disabled={createProjectMutation.isPending}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleLogoDrop}
            className={cn(
              'h-auto min-w-0 flex-1 flex-col gap-0 rounded-xl border border-dashed px-3 py-4 text-center font-normal whitespace-normal transition-colors sm:px-4',
              isDragging ? 'border-primary bg-muted/60' : 'border-input hover:bg-muted/40'
            )}
          >
            <span
              className={cn(
                'w-full text-sm font-medium text-foreground',
                selectedLogo && 'truncate'
              )}
            >
              {selectedLogo ? selectedLogo.name : 'Click to upload a logo or drag and drop'}
            </span>
            <span className="mt-1 text-xs text-muted-foreground">
              {selectedLogo ? 'Click or drop to replace logo' : 'PNG, JPG, or WEBP (up to 2MB)'}
            </span>
          </Button>

          <Input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_PROJECT_LOGO_TYPES.join(',')}
            disabled={createProjectMutation.isPending}
            onChange={(event) => handleLogoChange(event.target.files?.[0] ?? null)}
            className="hidden"
          />
        </div>

        <FieldError>{form.formState.errors.logo?.message}</FieldError>
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field data-invalid={!!form.formState.errors.name}>
          <FieldLabel htmlFor="project-name">
            Project name <span className="text-destructive">*</span>
          </FieldLabel>

          <Input
            id="project-name"
            placeholder="My Project"
            autoComplete="off"
            disabled={createProjectMutation.isPending}
            {...form.register('name')}
          />

          <FieldError>{form.formState.errors.name?.message}</FieldError>
        </Field>

        <Field data-invalid={!!form.formState.errors.websiteUrl}>
          <FieldLabel htmlFor="project-website">Website</FieldLabel>

          <Input
            id="project-website"
            placeholder="https://mysite.com"
            autoComplete="off"
            disabled={createProjectMutation.isPending}
            {...form.register('websiteUrl')}
          />

          <FieldError>{form.formState.errors.websiteUrl?.message}</FieldError>
        </Field>
      </div>

      <Field data-invalid={!!form.formState.errors.description}>
        <FieldLabel htmlFor="project-description">Description</FieldLabel>

        <Textarea
          id="project-description"
          placeholder="My project is....."
          className="min-h-24 resize-none"
          disabled={createProjectMutation.isPending}
          {...form.register('description')}
        />

        <FieldError>{form.formState.errors.description?.message}</FieldError>
      </Field>

      {createProjectMutation.isError && (
        <p className="text-sm text-muted-foreground">
          Unable to create the project. Please try again.
        </p>
      )}

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={createProjectMutation.isPending}
        >
          Cancel
        </Button>

        <Button type="submit" disabled={createProjectMutation.isPending}>
          {createProjectMutation.isPending ? (
            <>
              <Spinner data-icon="inline-start" />
              Creating...
            </>
          ) : (
            'Create Project'
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

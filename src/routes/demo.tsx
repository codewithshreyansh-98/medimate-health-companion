import { createFileRoute } from '@tanstack/react-router';
import { WorkspaceLayout } from '@/components/medimate/WorkspaceLayout';
import { pageHead } from '@/lib/seo';
export const Route = createFileRoute('/demo')({ head: () => pageHead('Guest Demo', 'A clearly labelled sample MediMate workspace.'), component: () => <WorkspaceLayout demo /> });

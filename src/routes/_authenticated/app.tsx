import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceLayout } from "@/components/medimate/WorkspaceLayout";
export const Route = createFileRoute("/_authenticated/app")({ component: WorkspaceLayout });

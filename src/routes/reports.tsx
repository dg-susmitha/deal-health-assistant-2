import { createFileRoute } from "@tanstack/react-router";
import { PipelineShell } from "@/components/pipeline/PipelineShell";

export const Route = createFileRoute("/reports")({
  component: () => <PipelineShell initialView="reports" />,
});

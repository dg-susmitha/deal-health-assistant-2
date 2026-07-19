import { createFileRoute } from "@tanstack/react-router";
import { PipelineShell } from "@/components/pipeline/PipelineShell";

export const Route = createFileRoute("/data-quality-center")({
  component: () => <PipelineShell initialView="data-quality" />,
});

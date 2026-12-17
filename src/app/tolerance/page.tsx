import type { Metadata } from "next";
import { ToleranceTool } from "@/components/tolerance/tolerance-tool";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("/tolerance", "IT 공차 · 끼워맞춤 계산기");

export default function Page() {
  return <ToleranceTool />;
}

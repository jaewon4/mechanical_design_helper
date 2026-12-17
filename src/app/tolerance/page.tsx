import type { Metadata } from "next";
import { ToleranceTool } from "@/components/tolerance/tolerance-tool";

export const metadata: Metadata = { title: "IT 공차 · 끼워맞춤 계산기" };

export default function Page() {
  return <ToleranceTool />;
}

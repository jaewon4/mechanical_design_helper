import type { Metadata } from "next";
import { BoltTool } from "@/components/bolt/bolt-tool";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("/bolt", "볼트 · 렌치 규격");

export default function Page() {
  return <BoltTool />;
}

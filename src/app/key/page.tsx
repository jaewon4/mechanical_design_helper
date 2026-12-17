import type { Metadata } from "next";
import { KeyTool } from "@/components/key/key-tool";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta("/key", "키 · 키홈 규격");

export default function Page() {
  return <KeyTool />;
}

import type { Metadata } from "next";
import { BoltTool } from "@/components/bolt/bolt-tool";

export const metadata: Metadata = { title: "볼트 · 렌치 규격" };

export default function Page() {
  return <BoltTool />;
}

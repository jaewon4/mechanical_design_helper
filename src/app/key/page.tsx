import type { Metadata } from "next";
import { KeyTool } from "@/components/key/key-tool";

export const metadata: Metadata = { title: "키 · 키홈 규격" };

export default function Page() {
  return <KeyTool />;
}

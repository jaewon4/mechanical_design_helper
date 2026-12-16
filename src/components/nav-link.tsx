import Link from "next/link";
import type { ComponentProps } from "react";
import { BASE_PATH, type Tool } from "@/lib/site";

/** Next.js 페이지는 <Link>, 아직 옮기지 않은 public/*.html 페이지는 basePath 를 붙인 일반 <a> */
export function ToolLink({ tool, ...props }: { tool: Tool } & Omit<ComponentProps<"a">, "href">) {
  if (tool.legacy) return <a href={BASE_PATH + tool.href} {...props} />;
  return <Link href={tool.href} {...props} />;
}

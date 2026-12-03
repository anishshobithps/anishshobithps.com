import type { ComponentProps } from "react";
import type { Route } from "next";
import Link from "next/link";

const EXTERNAL = /^[a-z][a-z\d+.-]*:|^\/\//i;

export function MdxLink({ href = "#", ...props }: ComponentProps<"a">) {
  if (EXTERNAL.test(href)) {
    return <a href={href} target="_blank" rel="noreferrer noopener" {...props} />;
  }
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <Link href={href as Route} {...props} />;
}

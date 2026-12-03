"use client";

import type { ComponentProps, ReactNode } from "react";
import { CopyButton } from "@repo/ui/components/copy-button";
import { Heading } from "@repo/ui/components/typography";

type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

type MdxHeadingProps = Omit<ComponentProps<"h2">, "className"> & { as: HeadingTag };

function Shell({ as, children, ...props }: MdxHeadingProps & { children: ReactNode }) {
  switch (as) {
    case "h1":
    case "h2":
      return (
        <Heading as={as} level="h3" className="group/heading mt-12 mb-4" {...props}>
          {children}
        </Heading>
      );
    case "h3":
      return (
        <Heading as={as} level="h4" className="group/heading mt-8 mb-3" {...props}>
          {children}
        </Heading>
      );
    default:
      return (
        <Heading as={as} level="h4" className="group/heading mt-6 mb-2" {...props}>
          {children}
        </Heading>
      );
  }
}

export function MdxHeading({ id, children, ...props }: MdxHeadingProps) {
  if (!id) return <Shell {...props}>{children}</Shell>;

  return (
    <Shell id={id} {...props}>
      <a data-card="" href={`#${id}`}>
        {children}
      </a>
      <span className="not-prose ms-1 inline-flex align-middle opacity-0 transition-opacity group-hover/heading:opacity-100 focus-within:opacity-100 motion-reduce:transition-none">
        <CopyButton
          icon="link"
          label="Copy link to this section"
          copiedLabel="Link copied"
          getValue={() => {
            const url = new URL(window.location.href);
            url.hash = id;
            return url.href;
          }}
        />
      </span>
    </Shell>
  );
}

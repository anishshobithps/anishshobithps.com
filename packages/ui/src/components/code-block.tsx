"use client";

import * as React from "react";
import { CopyButton } from "@repo/ui/components/copy-button";
import { cn } from "@repo/ui/lib/cn";

type CodeBlockProps = React.ComponentProps<"figure"> & { title?: string };

function CodeBlock({ title, className, children, ...props }: CodeBlockProps) {
  const viewportRef = React.useRef<HTMLDivElement>(null);

  const copy = (
    <CopyButton
      label="Copy code"
      copiedLabel="Code copied"
      getValue={() => viewportRef.current?.querySelector("pre")?.textContent ?? undefined}
    />
  );

  return (
    <figure
      dir="ltr"
      data-slot="code-block"
      data-titled={title ? "" : undefined}
      className={cn(
        "not-prose relative my-6 overflow-hidden rounded-xl border bg-card text-sm",
        className,
      )}
      {...props}
    >
      {title ? (
        <div className="flex items-center gap-2 border-b py-1.5 ps-4 pe-2 text-muted-foreground">
          <figcaption className="flex-1 truncate">{title}</figcaption>
          {copy}
        </div>
      ) : (
        <div className="absolute end-2 top-2.5 z-10 rounded-md backdrop-blur-lg">{copy}</div>
      )}
      <div
        ref={viewportRef}
        role="region"
        aria-label={title ?? "Code"}
        tabIndex={0}
        data-slot="code-block-viewport"
        className="max-h-150 overflow-auto py-3.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {children}
      </div>
    </figure>
  );
}

export { CodeBlock };

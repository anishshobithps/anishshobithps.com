"use client";

import * as React from "react";
import { Button } from "@repo/ui/components/button";
import { CheckIcon, CopyIcon, LinkIcon } from "@repo/ui/icons";

interface CopyButtonProps {
  label: string;
  copiedLabel: string;
  getValue: () => string | undefined;
  icon?: "copy" | "link";
  className?: string;
}

function CopyButton({ label, copiedLabel, getValue, icon = "copy", className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  const Icon = copied ? CheckIcon : icon === "link" ? LinkIcon : CopyIcon;

  return (
    <Button
      type="button"
      variant="muted"
      size="icon-xs"
      data-sound="copy"
      aria-label={copied ? copiedLabel : label}
      className={className}
      onClick={async () => {
        const value = getValue();
        if (!value) return;
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
        } catch {
          setCopied(false);
        }
      }}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

export { CopyButton };

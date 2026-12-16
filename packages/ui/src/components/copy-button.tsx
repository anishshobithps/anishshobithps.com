"use client";

import * as React from "react";
import { Button } from "@repo/ui/components/button";
import { CheckIcon, CopyIcon, LinkIcon } from "@repo/ui/icons";
import { cn } from "@repo/ui/lib/cn";

interface CopyButtonProps {
  label: string;
  copiedLabel: string;
  getValue: () => string | undefined;
  icon?: "copy" | "link";
  className?: string;
}

const swapIcon = "col-start-1 row-start-1 transition-[opacity,scale,filter] duration-150 ease-out";
const swapHidden = "scale-80 opacity-0 blur-xs motion-reduce:scale-100 motion-reduce:blur-none";

function CopyStateIcon({ copied, icon = "copy" }: { copied: boolean; icon?: "copy" | "link" }) {
  const Idle = icon === "link" ? LinkIcon : CopyIcon;
  return (
    <span aria-hidden="true" className="grid place-items-center">
      <Idle className={cn(swapIcon, copied && swapHidden)} />
      <CheckIcon className={cn(swapIcon, !copied && swapHidden)} />
    </span>
  );
}

function CopyButton({ label, copiedLabel, getValue, icon = "copy", className }: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);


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
      <CopyStateIcon copied={copied} icon={icon} />
    </Button>
  );
}

export { CopyButton, CopyStateIcon };

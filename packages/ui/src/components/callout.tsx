import * as React from "react";
import { cva } from "class-variance-authority";
import { Text } from "@repo/ui/components/typography";
import { CheckCircleIcon, InfoIcon, LightbulbIcon, WarningIcon, XCircleIcon } from "@repo/ui/icons";

type CalloutType = "info" | "tip" | "idea" | "warn" | "warning" | "error" | "success";
type Tone = "info" | "idea" | "warning" | "error" | "success";

const tones: Record<CalloutType, Tone> = {
  info: "info",
  tip: "info",
  idea: "idea",
  warn: "warning",
  warning: "warning",
  error: "error",
  success: "success",
};

const icons = {
  info: InfoIcon,
  idea: LightbulbIcon,
  warning: WarningIcon,
  error: XCircleIcon,
  success: CheckCircleIcon,
} satisfies Record<Tone, unknown>;

const bar = cva("w-0.5 shrink-0 rounded-sm", {
  variants: {
    tone: {
      info: "bg-(--brand)/50",
      idea: "bg-(--brand)/50",
      warning: "bg-warning/60",
      error: "bg-destructive/60",
      success: "bg-(--color-available)/60",
    },
  },
});

const glyph = cva("size-4.5 shrink-0", {
  variants: {
    tone: {
      info: "text-(--brand-text)",
      idea: "text-(--brand-text)",
      warning: "text-warning-foreground",
      error: "text-destructive",
      success: "text-(--color-available)",
    },
    titled: {
      true: "mt-px",
      false: "mt-1.25",
    },
  },
});

interface CalloutProps {
  type?: CalloutType;
  title?: React.ReactNode;
  children?: React.ReactNode;
}

function Callout({ type = "info", title, children }: CalloutProps) {
  const tone = tones[type] ?? "info";
  const Icon = icons[tone];
  return (
    <aside
      role="note"
      data-slot="callout"
      data-tone={tone}
      className="my-6 flex gap-2.5 rounded-xl border bg-card p-3 ps-1.5 text-card-foreground"
    >
      <span aria-hidden="true" className={bar({ tone })} />
      <Icon aria-hidden="true" weight="fill" className={glyph({ tone, titled: Boolean(title) })} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {title && <Text as="span" variant="title">{title}</Text>}
        <div className="text-muted-foreground prose-no-margin empty:hidden">{children}</div>
      </div>
    </aside>
  );
}

export { Callout };

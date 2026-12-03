import { Slot } from "@repo/ui/lib/slot";
import { type VariantProps, cva } from "class-variance-authority";
import { type ElementType, type HTMLAttributes, forwardRef } from "react";
import { cn } from "@repo/ui/lib/cn";

type AsChildProps = { asChild?: boolean };

const headingVariants = cva(
  "scroll-m-20 font-display tracking-tight text-balance",
  {
    variants: {
      level: {
        h1: "text-[clamp(2.25rem,1.4rem+3.4vw,3.5rem)]/[1.1] font-extrabold",
        h2: "text-[clamp(1.75rem,1.2rem+2.2vw,2.5rem)]/[1.1] font-bold",
        h3: "text-[clamp(1.375rem,1.05rem+1.4vw,1.75rem)]/[1.1] font-semibold",
        h4: "text-[clamp(1.125rem,0.95rem+0.75vw,1.375rem)]/[1.1] font-semibold",
      },
      divider: {
        true: "border-b border-border pb-2",
        false: "",
      },
    },
    defaultVariants: { level: "h1", divider: false },
  },
);

type HeadingProps = HTMLAttributes<HTMLHeadingElement> &
  VariantProps<typeof headingVariants> &
  AsChildProps & {
    as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";
  };

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  (
    { className, level = "h1", as, asChild = false, divider = false, ...props },
    ref,
  ) => {
    const Tag = asChild ? Slot : (as ?? level ?? "h1");
    return (
      <Tag
        ref={ref}
        role={asChild ? "heading" : undefined}
        aria-level={
          asChild
            ? Number(as?.replace("h", "") ?? level?.replace("h", "") ?? 1)
            : undefined
        }
        className={cn(headingVariants({ level, divider }), className)}
        {...props}
      />
    );
  },
);
Heading.displayName = "Heading";

export const TypographyH1 = forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level">
>((props, ref) => <Heading ref={ref} level="h1" as="h1" {...props} />);
TypographyH1.displayName = "TypographyH1";

export const TypographyH2 = forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level">
>((props, ref) => <Heading ref={ref} level="h2" as="h2" {...props} />);
TypographyH2.displayName = "TypographyH2";

export const TypographyH3 = forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level">
>((props, ref) => <Heading ref={ref} level="h3" as="h3" {...props} />);
TypographyH3.displayName = "TypographyH3";

export const TypographyH4 = forwardRef<
  HTMLHeadingElement,
  Omit<HeadingProps, "level">
>((props, ref) => <Heading ref={ref} level="h4" as="h4" {...props} />);
TypographyH4.displayName = "TypographyH4";

const textVariants = cva("text-pretty", {
  variants: {
    variant: {
      default: "text-base leading-7 not-first:mt-6",
      lead: "text-[clamp(1.0625rem,1.5cqi+0.75rem,1.25rem)] leading-relaxed",
      muted: "text-sm leading-normal text-muted-foreground",
      large: "text-lg leading-7 font-semibold",
      small: "text-sm leading-none font-medium",
      caption: "text-xs leading-normal text-muted-foreground",
      title: "text-sm leading-snug font-semibold text-foreground",
      none: "",
    },
  },
  defaultVariants: { variant: "default" },
});

type TextProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> &
  AsChildProps & {
    as?: ElementType;
  };

const TEXT_DEFAULT_TAGS: Record<string, ElementType> = {
  large: "div",
  small: "small",
};

export const Text = forwardRef<HTMLElement, TextProps>(
  ({ className, variant, as, asChild = false, ...props }, ref) => {
    const Tag = asChild
      ? Slot
      : (as ?? TEXT_DEFAULT_TAGS[variant ?? ""] ?? "p");
    return (
      <Tag
        ref={ref}
        className={cn(textVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
Text.displayName = "Text";

export const TypographyP = forwardRef<
  HTMLParagraphElement,
  Omit<TextProps, "variant">
>((props, ref) => <Text ref={ref} variant="default" {...props} />);
TypographyP.displayName = "TypographyP";

export const TypographyLead = forwardRef<
  HTMLParagraphElement,
  Omit<TextProps, "variant">
>((props, ref) => <Text ref={ref} variant="lead" {...props} />);
TypographyLead.displayName = "TypographyLead";

export const TypographyMuted = forwardRef<
  HTMLParagraphElement,
  Omit<TextProps, "variant">
>((props, ref) => <Text ref={ref} variant="muted" {...props} />);
TypographyMuted.displayName = "TypographyMuted";

export const TypographyLarge = forwardRef<
  HTMLDivElement,
  Omit<TextProps, "variant">
>((props, ref) => <Text ref={ref} variant="large" {...props} />);
TypographyLarge.displayName = "TypographyLarge";

export const TypographySmall = forwardRef<
  HTMLElement,
  Omit<TextProps, "variant">
>((props, ref) => <Text ref={ref} variant="small" {...props} />);
TypographySmall.displayName = "TypographySmall";

type BlockquoteProps = HTMLAttributes<HTMLQuoteElement> & AsChildProps;

export const TypographyBlockquote = forwardRef<
  HTMLQuoteElement,
  BlockquoteProps
>(({ className, asChild = false, ...props }, ref) => {
  const Tag = asChild ? Slot : "blockquote";
  return (
    <Tag
      ref={ref}
      className={cn(
        "mt-6 border-l-2 border-border pl-6 italic text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
});
TypographyBlockquote.displayName = "TypographyBlockquote";

type ListProps = HTMLAttributes<HTMLUListElement> &
  AsChildProps & { ordered?: boolean; start?: number };

export const TypographyList = forwardRef<HTMLUListElement, ListProps>(
  ({ className, asChild = false, ordered = false, ...props }, ref) => {
    const Tag = (asChild ? Slot : ordered ? "ol" : "ul") as ElementType;
    return (
      <Tag
        ref={ref}
        role="list"
        className={cn(
          "my-6 ml-6 marker:text-muted-foreground [&>li]:mt-2 [&>li]:leading-7",
          ordered ? "list-decimal" : "list-disc",
          className,
        )}
        {...props}
      />
    );
  },
);
TypographyList.displayName = "TypographyList";

type InlineCodeProps = HTMLAttributes<HTMLElement> & AsChildProps;

export const TypographyInlineCode = forwardRef<HTMLElement, InlineCodeProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Tag = asChild ? Slot : "code";
    return (
      <Tag
        ref={ref}
        className={cn(
          "relative rounded bg-muted px-[0.3em] py-[0.15em] font-mono text-[0.875em] font-semibold text-foreground",
          className,
        )}
        {...props}
      />
    );
  },
);
TypographyInlineCode.displayName = "TypographyInlineCode";

type MarkProps = HTMLAttributes<HTMLElement> & AsChildProps;

export const TypographyMark = forwardRef<HTMLElement, MarkProps>(
  ({ className, asChild = false, ...props }, ref) => {
    const Tag = asChild ? Slot : "mark";
    return (
      <Tag
        ref={ref}
        className={cn(
          "bg-(--selection-bg) text-(--selection-fg) **:text-inherit rounded-sm px-[0.25em] not-italic",
          className,
        )}
        {...props}
      />
    );
  },
);
TypographyMark.displayName = "TypographyMark";

type SectionLabelProps = HTMLAttributes<HTMLParagraphElement> &
  AsChildProps & { pixel?: boolean; accent?: boolean };

export const SectionLabel = forwardRef<HTMLParagraphElement, SectionLabelProps>(
  (
    { className, asChild = false, pixel = false, accent = false, ...props },
    ref,
  ) => {
    const Tag = asChild ? Slot : "p";
    return (
      <Tag
        ref={ref}
        aria-hidden="true"
        className={cn(
          "text-sm font-medium text-muted-foreground",
          pixel && "font-pixel text-[11px]",
          accent && "text-(--brand-text)",
          className,
        )}
        {...props}
      />
    );
  },
);
SectionLabel.displayName = "SectionLabel";

export function SectionHeader({
  children,
  className,
  as: Tag = "h2",
}: HTMLAttributes<HTMLDivElement> & { as?: "h2" | "p" }) {
  return (
    <div className={cn("flex items-center gap-3 mb-10", className)}>
      <SectionLabel
        asChild
        aria-hidden={undefined}
        className="font-semibold text-foreground"
      >
        <Tag>{children}</Tag>
      </SectionLabel>
      <div aria-hidden="true" className="flex-1 h-px bg-border/40" />
    </div>
  );
}

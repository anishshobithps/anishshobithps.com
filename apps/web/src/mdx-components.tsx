import { type ComponentProps, isValidElement } from "react";
import Image from "next/image";
import type { MDXComponents } from "mdx/types";
import { Callout } from "@repo/ui/components/callout";
import { CodeBlock } from "@repo/ui/components/code-block";
import { Kbd } from "@repo/ui/components/kbd";
import { Separator } from "@repo/ui/components/separator";
import { Step, Steps } from "@repo/ui/components/steps";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/ui/components/table";
import {
  TypographyBlockquote,
  TypographyInlineCode,
  TypographyList,
  TypographyMark,
  TypographyMuted,
} from "@repo/ui/components/typography";
import { cn } from "@repo/ui/lib/cn";
import { LinkCard, type LinkCardProps } from "@/components/link-card/link-card";
import { CitationSup } from "@/components/link-card/mdx-link";
import { File, Files, Folder } from "@/components/mdx/files";
import { MdxHeading } from "@/components/mdx/heading";
import { MdxLink } from "@/components/mdx/link";
import { MdxTab, MdxTabs } from "@/components/mdx/tabs";

function MdxLinkCard({ className, ...props }: LinkCardProps) {
  return <LinkCard {...props} className={cn("my-6", className)} />;
}

function MdxPre({ title, className, style, children }: ComponentProps<"pre"> & { title?: string }) {
  const code = isValidElement<ComponentProps<"code">>(children) ? <code {...children.props} /> : children;
  return (
    <CodeBlock title={title} className={className} style={style}>
      <pre className="w-max min-w-full *:flex *:flex-col">{code}</pre>
    </CodeBlock>
  );
}

function MdxImage({ src, alt = "", width, height }: ComponentProps<"img">) {
  if (typeof src !== "string") return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={Number(width) || 1200}
      height={Number(height) || 675}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 70vw, 900px"
      unoptimized
      className="my-8 h-auto max-w-full rounded-lg"
    />
  );
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    h1: (props) => <MdxHeading as="h1" {...props} />,
    h2: (props) => <MdxHeading as="h2" {...props} />,
    h3: (props) => <MdxHeading as="h3" {...props} />,
    h4: (props) => <MdxHeading as="h4" {...props} />,
    h5: (props) => <MdxHeading as="h5" {...props} />,
    h6: (props) => <MdxHeading as="h6" {...props} />,
    a: MdxLink,
    img: MdxImage,
    pre: MdxPre,
    code: TypographyInlineCode,
    blockquote: TypographyBlockquote,
    ul: (props) => <TypographyList {...props} />,
    ol: (props) => <TypographyList ordered {...props} />,
    hr: () => <Separator className="mx-0 my-12" />,
    kbd: Kbd,
    table: (props) => <Table className="my-6" {...props} />,
    thead: TableHeader,
    tbody: TableBody,
    tr: TableRow,
    th: TableHead,
    td: TableCell,
    Callout,
    Steps,
    Step,
    Tabs: MdxTabs,
    Tab: MdxTab,
    Files,
    Folder,
    File,
    LinkCard: MdxLinkCard,
    sup: CitationSup,
    TypographyMark,
    TypographyMuted,
    ...components,
  };
}

import { Children, type FC, isValidElement, type ReactNode } from "react";
import { FileTree, type FileTreeItem } from "@repo/ui/components/file-tree";

interface EntryProps {
  name?: string;
  defaultOpen?: boolean;
  children?: ReactNode;
}

export const Folder: FC<EntryProps> = () => null;

export const File: FC<EntryProps> = () => null;

function collect(children: ReactNode, parent: string, expanded: string[]): FileTreeItem[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<EntryProps>(child) || !child.props.name) return [];
    const { name, defaultOpen } = child.props;
    const value = parent ? `${parent}/${name}` : name;
    if (child.type !== Folder) return [{ value, label: name }];
    if (defaultOpen) expanded.push(value);
    return [{ value, label: name, children: collect(child.props.children, value, expanded) }];
  });
}

export function Files({ label = "Files", children }: { label?: string; children?: ReactNode }) {
  const expanded: string[] = [];
  const items = collect(children, "", expanded);
  return <FileTree label={label} items={items} defaultExpanded={expanded} />;
}

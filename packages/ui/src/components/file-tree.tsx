"use client";

import * as React from "react";
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemLabel,
  type TreeItemData,
} from "@ui-sdk/react/tree";
import { FileIcon, FolderIcon, FolderOpenIcon } from "@repo/ui/icons";

function FileTreeRows({ items }: { items: TreeItemData[] }) {
  return items.map((item) => (
    <TreeItem key={item.value} value={item.value} className="outline-none">
      <TreeItemLabel className="group/row flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-accent hover:text-accent-foreground">
        {item.children ? (
          <>
            <FolderIcon aria-hidden="true" className="size-4 shrink-0 group-data-expanded/row:hidden" />
            <FolderOpenIcon
              aria-hidden="true"
              className="hidden size-4 shrink-0 group-data-expanded/row:block"
            />
          </>
        ) : (
          <FileIcon aria-hidden="true" className="size-4 shrink-0" />
        )}
        <span className="truncate">{item.label}</span>
      </TreeItemLabel>
      {item.children && (
        <TreeGroup className="ms-4 border-s ps-2">
          <FileTreeRows items={item.children} />
        </TreeGroup>
      )}
    </TreeItem>
  ));
}

interface FileTreeProps {
  label: string;
  items: TreeItemData[];
  defaultExpanded?: string[];
}

function FileTree({ label, items, defaultExpanded }: FileTreeProps) {
  return (
    <Tree
      aria-label={label}
      items={items}
      mode="none"
      defaultExpanded={defaultExpanded}
      data-slot="file-tree"
      className="not-prose my-6 rounded-xl border bg-card p-2 text-sm text-card-foreground"
    >
      <FileTreeRows items={items} />
    </Tree>
  );
}

export { FileTree, type TreeItemData as FileTreeItem };

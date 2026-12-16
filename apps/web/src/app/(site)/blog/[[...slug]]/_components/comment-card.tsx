"use client";

import { DeleteButton } from "@repo/ui/blocks/delete-button";
import { LikeToggle } from "@repo/ui/blocks/like-toggle";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import type { CommentWithMeta } from "@/app/(site)/blog/[[...slug]]/actions";
import { Avatar } from "@repo/ui/blocks/avatar";
import { Composer } from "@/components/engagement/composer";
import {
  ArrowBendDownRightIcon,
  PushPinSimpleIcon,
} from "@repo/ui/icons";
import { Badge } from "@repo/ui/components/badge";
import { Button } from "@repo/ui/components/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
} from "@repo/ui/components/button-group";
import {
  Text,
  TypographyMuted,
  TypographySmall,
} from "@repo/ui/components/typography";
import { Spinner } from "@repo/ui/components/spinner";
import { cn } from "@repo/ui/lib/cn";
import { timeAgo } from "@repo/core/date";
import { SignInTrigger } from "@/components/shared/site-auth";
import { useRef, useState, useTransition } from "react";

const COMMENT_MAX_LENGTH = 1000;
const MAX_DEPTH = 2;

export function CommentCard({
  comment,
  currentUserId,
  depth,
  isSignedIn,
  onLike,
  onDelete,
  onReply,
  pendingLikes,
  ...liProps
}: {
  comment: CommentWithMeta;
  currentUserId: string | null;
  depth: number;
  isSignedIn: boolean;
  onLike: (id: number) => void;
  onDelete: (id: number) => void;
  onReply: (parentId: number, body: string) => Promise<boolean>;
  pendingLikes: ReadonlySet<number>;
} & React.ComponentProps<"li">) {
  const [replying, setReplying] = useState(false);
  const [isPending, startTransition] = useTransition();
  const replyRef = useRef<HTMLDivElement>(null);

  const isOptimistic = comment.id < 0;
  const isLikePending = pendingLikes.has(comment.id);
  const canDelete = currentUserId === comment.user.id;
  const isRoot = depth === 0;
  const isPinnedRoot = comment.isPinned && isRoot;

  return (
    <li
      {...liProps}
      className={cn(
        "relative",
        liProps.className,
        isPinnedRoot && "bg-surface-pinned",
        isOptimistic &&
          "opacity-70 transition-[opacity,translate] duration-250 ease-out starting:-translate-y-1.5 starting:opacity-0",
      )}
      aria-busy={isOptimistic || undefined}
    >
      {isPinnedRoot && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-0 h-full w-px bg-primary/50"
        />
      )}

      <div
        className={cn(
          "py-3 sm:py-4 transition-colors duration-150 hover:bg-muted/30",
          isRoot ? "px-gutter" : "px-3 sm:px-5",
        )}
      >
        <div className="flex gap-2.5 sm:gap-3">
          <Avatar imageUrl={comment.user.imageUrl} name={comment.user.name} />

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <TypographySmall className="font-semibold leading-none">
                {comment.user.name}
              </TypographySmall>
              {comment.user.username && (
                <TypographyMuted className="text-xs leading-none">
                  @{comment.user.username}
                </TypographyMuted>
              )}
              {isOptimistic ? (
                <TypographyMuted
                  className="flex items-center gap-1 text-xs"
                  aria-live="polite"
                >
                  <Spinner className="size-2.5" aria-hidden="true" />
                  Sending…
                </TypographyMuted>
              ) : (
                <TypographyMuted className="text-xs tabular-nums">
                  <time dateTime={comment.createdAt} suppressHydrationWarning>
                    {timeAgo(comment.createdAt)}
                  </time>
                </TypographyMuted>
              )}
              {isPinnedRoot && (
                <Badge
                  variant="secondary"
                  className="h-auto px-1.5 text-2xs"
                >
                  <PushPinSimpleIcon size={9} aria-hidden="true" />
                  Pinned
                </Badge>
              )}
            </div>

            <Text
              as="p"
              variant="none"
              className="text-compact sm:text-sm leading-relaxed whitespace-pre-wrap wrap-break-word"
            >
              {comment.body}
            </Text>

            <Collapsible
              open={replying}
              onOpenChange={setReplying}
              onOpenChangeComplete={(open) => {
                if (open) replyRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              disabled={isPending}
              className="contents"
            >
              <div className="pt-0.5">
                <ButtonGroup>
                  <LikeToggle
                    count={comment.likeCount}
                    liked={comment.likedByMe}
                    pending={isOptimistic || isLikePending}
                    onToggle={() => onLike(comment.id)}
                  />

                  {depth < MAX_DEPTH && !isOptimistic && (
                    <>
                      <ButtonGroupSeparator />
                      {isSignedIn ? (
                        <CollapsibleTrigger
                          render={<Button variant="outline" size="sm" />}
                          aria-busy={isPending || undefined}
                          aria-label="Reply to comment"
                        >
                          <ArrowBendDownRightIcon
                            data-icon="inline-start"
                            size={14}
                            aria-hidden="true"
                          />
                          Reply
                          {comment.replies.length > 0 && !replying && (
                            <span className="tabular-nums opacity-60">
                              {comment.replies.length}
                            </span>
                          )}
                        </CollapsibleTrigger>
                      ) : (
                        <SignInTrigger>
                          <Button variant="outline" size="sm">
                            <ArrowBendDownRightIcon
                              data-icon="inline-start"
                              size={14}
                              aria-hidden="true"
                            />
                            Reply
                            <span className="text-xs text-muted-foreground">
                              (sign in)
                            </span>
                          </Button>
                        </SignInTrigger>
                      )}
                    </>
                  )}

                  {canDelete && !isOptimistic && (
                    <>
                      <ButtonGroupSeparator />
                      <DeleteButton label="Delete comment" onDelete={() => onDelete(comment.id)} />
                    </>
                  )}
                </ButtonGroup>
              </div>

              <CollapsiblePanel
                ref={replyRef}
                aria-busy={isPending || undefined}
                className={cn(
                  "overflow-hidden h-(--collapsible-panel-height) transition-[height,opacity] duration-200 ease-out data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:duration-150 -mx-1 -mb-1 px-1",
                  isPending && "pointer-events-none opacity-70",
                )}
              >
                <div className="pt-3 pb-1">
                  <Composer
                    maxLength={COMMENT_MAX_LENGTH}
                    placeholder={`Reply to ${comment.user.name}…`}
                    submitLabel="Reply"
                    ariaLabel="Write a reply"
                    rows={2}
                    autoFocus
                    maxHeight={240}
                    disabled={isPending}
                    onSubmit={(body) =>
                      new Promise<boolean>((resolve) => {
                        startTransition(async () => {
                          const ok = await onReply(comment.id, body);
                          if (ok) setReplying(false);
                          resolve(ok);
                        });
                      })
                    }
                    onCancel={() => setReplying(false)}
                  />
                </div>
              </CollapsiblePanel>
            </Collapsible>
          </div>
        </div>
      </div>

      {comment.replies.length > 0 && (
        <ul
          role="list"
          aria-label="Replies"
          className="ml-8 sm:ml-14 border-l border-border/60 divide-y divide-border/40"
        >
          {comment.replies.map((reply) => (
            <CommentCard
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              depth={depth + 1}
              isSignedIn={isSignedIn}
              onLike={onLike}
              onDelete={onDelete}
              onReply={onReply}
              pendingLikes={pendingLikes}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

"use client";

import {
  deleteComment,
  getReactions,
  submitComment,
  submitReaction,
  toggleCommentLike,
  type CommentWithMeta,
  type MoodId,
  type PostBundle,
  type ReactionsData,
} from "@/app/(site)/blog/[[...slug]]/actions";
import { CommentComposerArea } from "@/app/(site)/blog/[[...slug]]/_components/comment-composer-area";
import { CommentList } from "@/app/(site)/blog/[[...slug]]/_components/comment-list";
import {
  type MoodState,
  MoodPicker,
} from "@/app/(site)/blog/[[...slug]]/_components/mood-picker";
import { Panel, PanelRow } from "@/components/layouts/page";
import { SectionLabel } from "@repo/ui/components/typography";
import { nowISO } from "@repo/core/date";
import { playCue } from "@repo/sounds/sound-player";
import type { CueName } from "@repo/sounds/sound-cues";
import { classifyError, toast, typedToast } from "@/lib/toast";
import { useSiteAuth } from "@/components/shared/site-auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { track } from "@/lib/analytics/events";
import { useCallback, useMemo, useRef, useState } from "react";

function patchLike(
  list: CommentWithMeta[],
  id: number,
  liked: boolean,
): CommentWithMeta[] {
  return list.map((c) => ({
    ...c,
    ...(c.id === id
      ? {
          likedByMe: liked,
          likeCount: liked ? c.likeCount + 1 : Math.max(0, c.likeCount - 1),
        }
      : {}),
    replies: patchLike(c.replies, id, liked),
  }));
}

function patchAdd(
  list: CommentWithMeta[],
  comment: CommentWithMeta,
  parentId?: number,
): CommentWithMeta[] {
  if (!parentId) {
    const pinned = list.filter((c) => c.isPinned);
    const rest = list.filter((c) => !c.isPinned);
    return [...pinned, comment, ...rest];
  }
  return list.map((c) =>
    c.id === parentId
      ? { ...c, replies: [...c.replies, comment] }
      : { ...c, replies: patchAdd(c.replies, comment, parentId) },
  );
}

function patchDelete(list: CommentWithMeta[], id: number): CommentWithMeta[] {
  return list
    .filter((c) => c.id !== id)
    .map((c) => ({ ...c, replies: patchDelete(c.replies, id) }));
}

function patchConfirm(
  list: CommentWithMeta[],
  tempId: number,
  realId: number,
): CommentWithMeta[] {
  return list.map((c) => ({
    ...(c.id === tempId ? { ...c, id: realId } : c),
    replies: patchConfirm(c.replies, tempId, realId),
  }));
}

interface RemovedComment {
  comment: CommentWithMeta;
  parentId: number | null;
  index: number;
}

function locateComment(
  list: CommentWithMeta[],
  id: number,
  parentId: number | null = null,
): RemovedComment | undefined {
  for (const [index, c] of list.entries()) {
    if (c.id === id) return { comment: c, parentId, index };
    const found = locateComment(c.replies, id, c.id);
    if (found) return found;
  }
}

function patchRestore(
  list: CommentWithMeta[],
  { comment, parentId, index }: RemovedComment,
): CommentWithMeta[] {
  if (parentId === null) return list.toSpliced(index, 0, comment);
  return list.map((c) =>
    c.id === parentId
      ? { ...c, replies: c.replies.toSpliced(index, 0, comment) }
      : { ...c, replies: patchRestore(c.replies, { comment, parentId, index }) },
  );
}

function threadSize(comment: CommentWithMeta): number {
  return comment.replies.reduce((total, reply) => total + threadSize(reply), 1);
}

function findComment(
  list: CommentWithMeta[],
  id: number,
): CommentWithMeta | undefined {
  for (const c of list) {
    if (c.id === id) return c;
    const found = findComment(c.replies, id);
    if (found) return found;
  }
}

const EMPTY_MOOD: MoodState = { value: "", counts: {} };

const MOOD_CUES: Record<MoodId, CueName> = {
  terrible: "moodTerrible",
  bad: "moodBad",
  good: "moodGood",
  amazing: "moodAmazing",
};

function applyMood(state: MoodState, next: MoodId | ""): MoodState {
  const counts = { ...state.counts };
  if (state.value) {
    counts[state.value] = Math.max(0, (counts[state.value] ?? 0) - 1);
  }
  if (next) counts[next] = (counts[next] ?? 0) + 1;
  return { value: next, counts };
}

interface PostEngagementProps {
  slug: string;
  initialComments: CommentWithMeta[];
  initialReactions: ReactionsData;
  currentUserId: string | null;
}

export function PostEngagement({
  slug,
  initialComments,
  initialReactions,
  currentUserId,
}: PostEngagementProps) {
  "use memo";

  const { user, isSignedIn, isLoaded, signOut } = useSiteAuth();

  const queryClient = useQueryClient();
  const reactionsKey = useMemo(() => queryKeys.reactions(slug), [slug]);
  const bumpCommentCount = useCallback(
    (delta: number) =>
      queryClient.setQueryData<PostBundle>(queryKeys.postData(slug), (old) =>
        old
          ? {
              ...old,
              stats: {
                ...old.stats,
                commentCount: Math.max(0, old.stats.commentCount + delta),
              },
            }
          : old,
      ),
    [queryClient, slug],
  );

  const { data: moodState = EMPTY_MOOD, isPending: moodLoading } = useQuery({
    queryKey: reactionsKey,
    initialData: (): MoodState => ({
      value: initialReactions.userMood ?? "",
      counts: initialReactions.counts,
    }),
    queryFn: async (): Promise<MoodState> => {
      const { counts, userMood } = await getReactions(slug);
      return { value: userMood ?? "", counts };
    },
  });

  const { mutate: selectMood } = useMutation({
    mutationFn: (mood: MoodId | "") => submitReaction(slug, mood || null),
    onSuccess: (_data, mood) =>
      track("post_reaction_set", { slug, mood: mood || null }),
    onMutate: async (mood) => {
      await queryClient.cancelQueries({ queryKey: reactionsKey });
      const previous = queryClient.getQueryData<MoodState>(reactionsKey);
      queryClient.setQueryData<MoodState>(reactionsKey, (old) =>
        applyMood(old ?? EMPTY_MOOD, mood),
      );
      return { previous };
    },
    onError: (_error, _mood, context) => {
      if (context?.previous) {
        queryClient.setQueryData(reactionsKey, context.previous);
      }
      typedToast("error", "Couldn't save your reaction. Please try again.");
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: reactionsKey }),
  });

  const [baseComments, setBaseComments] = useState<CommentWithMeta[]>(
    () => initialComments,
  );
  const likeGuard = useRef<Set<number>>(new Set());
  const [pendingLikes, setPendingLikes] = useState<ReadonlySet<number>>(
    () => new Set(),
  );

  const comments = baseComments;

  const handleMoodSelect = (id: MoodId) => {
    const clearing = moodState.value === id;
    playCue(clearing ? "unlike" : MOOD_CUES[id]);
    selectMood(clearing ? "" : id);
  };

  const postComment = useMutation({
    mutationFn: async ({
      body,
      parentId,
    }: {
      body: string;
      parentId?: number;
      tempId: number;
    }) => {
      const result = await submitComment(slug, body, parentId);
      if (!result.success) throw new Error(result.error);
      return result.id;
    },
    onSuccess: (id, { tempId, body, parentId }) => {
      setBaseComments((prev) => patchConfirm(prev, tempId, id));
      bumpCommentCount(1);
      track("comment_posted", {
        slug,
        is_reply: parentId !== undefined,
        length: body.length,
      });
    },
    onError: (error, { tempId }) => {
      setBaseComments((prev) => patchDelete(prev, tempId));
      typedToast(classifyError(error.message), error.message);
    },
  });

  const removeComment = useMutation({
    mutationFn: async (id: number) => {
      const result = await deleteComment(id);
      if (!result.success) throw new Error(result.error);
    },
    onSuccess: () => track("comment_deleted", { slug }),
    onMutate: (id) => {
      const removed = locateComment(baseComments, id);
      const size = removed ? threadSize(removed.comment) : 1;
      setBaseComments((prev) => patchDelete(prev, id));
      bumpCommentCount(-size);
      return { removed, size };
    },
    onError: (error, _id, context) => {
      const removed = context?.removed;
      if (removed) setBaseComments((prev) => patchRestore(prev, removed));
      bumpCommentCount(context?.size ?? 1);
      typedToast(classifyError(error.message), error.message);
    },
  });

  const likeComment = useMutation({
    mutationFn: async ({ id }: { id: number; liked: boolean }) => {
      const result = await toggleCommentLike(id);
      if (!result.success) throw new Error(result.error);
    },
    onSuccess: (_data, { liked }) =>
      track("comment_like_toggled", { slug, liked }),
    onError: (error, { id, liked }) => {
      setBaseComments((prev) => patchLike(prev, id, !liked));
      typedToast(classifyError(error.message), error.message);
    },
    onSettled: (_data, _error, { id }) => {
      likeGuard.current.delete(id);
      setPendingLikes((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    },
  });

  const handleCommentSubmit = useCallback(
    (body: string, parentId?: number): Promise<boolean> => {
      if (!user) return Promise.resolve(false);

      const tempId = -Date.now();
      const tempComment: CommentWithMeta = {
        id: tempId,
        slug,
        parentId: parentId ?? null,
        body,
        isPinned: false,
        createdAt: nowISO(),
        likeCount: 0,
        likedByMe: false,
        user: {
          id: user.id,
          name: user.fullName || user.username || "You",
          username: user.username,
          imageUrl: user.imageUrl,
        },
        replies: [],
      };

      setBaseComments((prev) => patchAdd(prev, tempComment, parentId));

      return postComment
        .mutateAsync({ body, parentId, tempId })
        .then(() => true)
        .catch(() => false);
    },
    [user, slug, postComment],
  );

  const handleCommentDelete = useCallback(
    (id: number) => {
      toast("Delete this comment?", {
        action: {
          label: "Delete",
          onAction: () => {
            playCue("remove");
            removeComment.mutate(id);
          },
        },
        cancel: { label: "Keep" },
        duration: Infinity,
      });
    },
    [removeComment],
  );

  const handleCommentLike = useCallback(
    (id: number) => {
      if (!currentUserId) {
        typedToast("info", "Sign in to like comments.");
        return;
      }
      if (id < 0 || likeGuard.current.has(id)) return;

      const comment = findComment(baseComments, id);
      if (!comment) return;
      const liked = !comment.likedByMe;

      playCue(liked ? "like" : "unlike");
      likeGuard.current.add(id);
      setPendingLikes((prev) => new Set(prev).add(id));

      setBaseComments((prev) => patchLike(prev, id, liked));
      likeComment.mutate({ id, liked });
    },
    [currentUserId, baseComments, likeComment],
  );

  const totalComments = comments.reduce((acc, c) => acc + threadSize(c), 0);
  const userName = user ? user.fullName || user.username : null;

  return (
    <Panel>
      <PanelRow className="py-3" aria-hidden="true">
        <SectionLabel>
          {totalComments > 0
            ? `${totalComments} thought${totalComments === 1 ? "" : "s"} (and a vibe check)`
            : "Vibe check + thoughts"}
        </SectionLabel>
      </PanelRow>

      <PanelRow className="py-8">
        <MoodPicker
          moodOptimistic={moodState}
          moodLoading={moodLoading}
          onSelect={handleMoodSelect}
        />
      </PanelRow>

      <PanelRow className="py-6">
        <CommentComposerArea
          isLoaded={isLoaded}
          isSignedIn={isSignedIn}
          user={user}
          userName={userName}
          onSubmit={(body) => handleCommentSubmit(body)}
          onSignOut={() => signOut({ redirectUrl: window.location.pathname })}
        />
      </PanelRow>

      <CommentList
        comments={comments}
        totalComments={totalComments}
        currentUserId={currentUserId}
        isSignedIn={!!isSignedIn}
        onLike={handleCommentLike}
        onDelete={handleCommentDelete}
        onReply={(parentId, body) => handleCommentSubmit(body, parentId)}
        pendingLikes={pendingLikes}
      />
    </Panel>
  );
}

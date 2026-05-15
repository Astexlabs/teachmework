"use client";

import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/server/convex/_generated/api";
import { Id } from "@/server/convex/_generated/dataModel";
import { use, useState } from "react";
import Link from "next/link";
import { SignInButton, UserButton, Show, useUser } from "@clerk/nextjs";
import { ArrowLeft02Icon, Tick02Icon, Comment01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

export default function LessonPage({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = use(params);
  const lid = lessonId as Id<"lessons">;

  const lesson = useQuery(api.lessons.get, { id: lid });
  const videos = useQuery(api.lessons.videos, { lessonId: lid });
  const comments = useQuery(api.comments.list, { lessonId: lid });

  const videoIds = (videos ?? []).map((v) => v._id);
  const completedIds = useQuery(api.progress.forCourse, { videoIds });

  const markDone = useMutation(api.progress.markDone);
  const postComment = useMutation(api.comments.post);
  const removeComment = useMutation(api.comments.remove);

  const [activeIdx, setActiveIdx] = useState(0);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<Id<"comments"> | null>(null);

  const { isAuthenticated } = useConvexAuth();
  const { user } = useUser();

  const activeVideo = videos?.[activeIdx];
  const isCompleted = (id: Id<"videos">) => completedIds?.some((c) => c === id) ?? false;

  const handleMarkDone = async () => {
    if (!activeVideo) return;
    await markDone({ videoId: activeVideo._id });
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await postComment({
      lessonId: lid,
      content: commentText.trim(),
      parentId: replyTo ?? undefined,
    });
    setCommentText("");
    setReplyTo(null);
  };

  if (!lesson || !videos) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
      </div>
    );
  }

  const topComments = (comments ?? []).filter((c) => !c.parentId);
  const getReplies = (id: Id<"comments">) => (comments ?? []).filter((c) => c.parentId === id);

  return (
    <div className="flex flex-col min-h-full">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur px-4 py-3 flex items-center justify-between">
        <Link href={`/dashboard/courses/${courseId}`} className="flex items-center gap-2 text-sm text-zinc-600">
          <HugeiconsIcon icon={ArrowLeft02Icon} size={18} />
          back
        </Link>
        <Show when="signed-out">
          <SignInButton mode="modal">
            <button className="text-sm font-medium bg-zinc-900 text-white px-4 py-1.5 rounded-full">
              sign in
            </button>
          </SignInButton>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>

      <div className="max-w-lg mx-auto w-full flex-1 pb-20">
        <div className="aspect-video bg-black w-full">
          {activeVideo && (
            <iframe
              key={activeVideo._id}
              src={activeVideo.url}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>

        <div className="px-4 pt-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h1 className="font-bold text-zinc-900">{lesson.title}</h1>
              {activeVideo && <p className="text-sm text-zinc-500 mt-0.5">{activeVideo.title}</p>}
            </div>
            {isAuthenticated && activeVideo && (
              <button
                onClick={handleMarkDone}
                className={`flex items-center gap-1.5 shrink-0 text-xs px-3 py-1.5 rounded-full transition-colors ${
                  isCompleted(activeVideo._id)
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-zinc-100 text-zinc-600 active:bg-zinc-200"
                }`}
              >
                <HugeiconsIcon icon={Tick02Icon} size={14} />
                {isCompleted(activeVideo._id) ? "done" : "mark done"}
              </button>
            )}
          </div>
          {lesson.description && <p className="text-sm text-zinc-500 mt-3">{lesson.description}</p>}
        </div>

        <div className="px-4 mt-5">
          <h2 className="text-xs font-semibold text-zinc-400 uppercase mb-2">in this lesson</h2>
          <div className="space-y-2">
            {videos.map((vid, i) => (
              <button
                key={vid._id}
                onClick={() => setActiveIdx(i)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${
                  i === activeIdx ? "bg-zinc-900 text-white" : "bg-white text-zinc-800"
                }`}
              >
                <span className="text-xs font-mono w-4 shrink-0 opacity-50">{i + 1}</span>
                <span className="flex-1 text-sm truncate">{vid.title}</span>
                {isCompleted(vid._id) && (
                  <HugeiconsIcon
                    icon={Tick02Icon}
                    size={14}
                    className={i === activeIdx ? "text-emerald-400" : "text-emerald-500"}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 mt-8">
          <div className="flex items-center gap-2 mb-4">
            <HugeiconsIcon icon={Comment01Icon} size={16} className="text-zinc-400" />
            <h2 className="text-sm font-semibold text-zinc-700">
              {(comments ?? []).length > 0 ? `${(comments ?? []).length} comments` : "discussion"}
            </h2>
          </div>

          {isAuthenticated ? (
            <form onSubmit={handleComment} className="mb-6">
              {replyTo && (
                <div className="text-xs text-zinc-400 mb-2 flex items-center gap-2">
                  replying to a comment
                  <button type="button" onClick={() => setReplyTo(null)} className="underline">
                    cancel
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={replyTo ? "write a reply..." : "ask a question or leave a comment..."}
                  rows={2}
                  className="flex-1 text-sm bg-white rounded-xl px-3 py-2.5 resize-none outline-none focus:ring-1 focus:ring-zinc-300 placeholder:text-zinc-400"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="self-end text-sm font-medium bg-zinc-900 text-white px-4 py-2.5 rounded-xl disabled:opacity-40"
                >
                  post
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-white rounded-xl p-4 text-sm text-zinc-500 mb-6">
              <SignInButton mode="modal">
                <button className="underline">sign in</button>
              </SignInButton>{" "}
              to join the discussion
            </div>
          )}

          <div className="space-y-4">
            {topComments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                replies={getReplies(comment._id)}
                currentUserId={user?.id}
                onReply={() => setReplyTo(comment._id)}
                onDelete={(id) => removeComment({ id })}
              />
            ))}
            {topComments.length === 0 && (
              <p className="text-zinc-400 text-sm text-center py-8">no comments yet — be first!</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type CommentDoc = {
  _id: Id<"comments">;
  userId: string;
  userName: string;
  userImage?: string;
  content: string;
  createdAt: number;
  parentId?: Id<"comments">;
};

function timeAgo(ts: number) {
  const d = Date.now() - ts;
  if (d < 60000) return "just now";
  if (d < 3600000) return `${Math.floor(d / 60000)}m ago`;
  if (d < 86400000) return `${Math.floor(d / 3600000)}h ago`;
  return `${Math.floor(d / 86400000)}d ago`;
}

function CommentItem({
  comment,
  replies,
  currentUserId,
  onReply,
  onDelete,
}: {
  comment: CommentDoc;
  replies: CommentDoc[];
  currentUserId?: string;
  onReply: () => void;
  onDelete: (id: Id<"comments">) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        {comment.userImage ? (
          <img src={comment.userImage} className="w-7 h-7 rounded-full shrink-0 mt-0.5 object-cover" alt="" />
        ) : (
          <div className="w-7 h-7 rounded-full bg-zinc-200 shrink-0 mt-0.5 flex items-center justify-center text-xs text-zinc-500">
            {comment.userName[0]}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-medium text-zinc-700">{comment.userName}</span>
            <span className="text-xs text-zinc-400">{timeAgo(comment.createdAt)}</span>
          </div>
          <p className="text-sm text-zinc-800 mt-0.5 leading-relaxed">{comment.content}</p>
          <div className="flex items-center gap-3 mt-1.5">
            <button onClick={onReply} className="text-xs text-zinc-400 hover:text-zinc-600">reply</button>
            {currentUserId === comment.userId && (
              <button onClick={() => onDelete(comment._id)} className="text-xs text-red-400 hover:text-red-600">
                delete
              </button>
            )}
          </div>
        </div>
      </div>

      {replies.length > 0 && (
        <div className="ml-10 space-y-3">
          {replies.map((reply) => (
            <div key={reply._id} className="flex gap-3">
              {reply.userImage ? (
                <img src={reply.userImage} className="w-6 h-6 rounded-full shrink-0 mt-0.5 object-cover" alt="" />
              ) : (
                <div className="w-6 h-6 rounded-full bg-zinc-100 shrink-0 mt-0.5 flex items-center justify-center text-xs text-zinc-400">
                  {reply.userName[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-medium text-zinc-700">{reply.userName}</span>
                  <span className="text-xs text-zinc-400">{timeAgo(reply.createdAt)}</span>
                </div>
                <p className="text-sm text-zinc-800 mt-0.5">{reply.content}</p>
                {currentUserId === reply.userId && (
                  <button onClick={() => onDelete(reply._id)} className="text-xs text-red-400 hover:text-red-600 mt-1">
                    delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

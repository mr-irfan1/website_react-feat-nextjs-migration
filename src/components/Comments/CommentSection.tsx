"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FaRegHeart, FaHeart, FaReply, FaTrash, FaUserCircle } from "react-icons/fa";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

type ReplyItem = {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  text: string;
  createdAt?: string;
};

type CommentItem = {
  id: string;
  authorId: string;
  authorName: string;
  authorPhotoURL: string | null;
  text: string;
  createdAt?: string;
  likesCount?: number;
  likedByCurrentUser?: boolean;
  replies?: ReplyItem[];
};

type Props = {
  blogId: number | string;
};

const MAX_COMMENT_LENGTH = 2000;

function getUserName(displayName: string | null | undefined, _email?: string | null | undefined) {
  if (displayName?.trim()) {
    return displayName.trim();
  }

  return "IITM Student";
}

function formatDate(isoString?: string) {
  if (!isoString) {
    return "Just now";
  }

  const parsed = new Date(isoString);
  if (isNaN(parsed.getTime())) {
    return "Just now";
  }

  return parsed.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Avatar({
  photoURL,
  name,
  size = "h-12 w-12",
}: {
  photoURL?: string | null;
  name?: string;
  size?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const initials =
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join("") || "U";

  if (photoURL && !imageFailed) {
    return (
      <img
        src={photoURL}
        alt={name || "Profile"}
        referrerPolicy="no-referrer"
        onError={() => setImageFailed(true)}
        className={`${size} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <div
      className={`${size} shrink-0 flex items-center justify-center rounded-full bg-[#861D1D] text-sm font-semibold text-white`}
      aria-label={name || "Profile"}
    >
      {initials}
    </div>
  );
}

export default function CommentSection({ blogId }: Props) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [comments, setComments] = useState<CommentItem[]>([]);
  const [commentText, setCommentText] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    type: "comment" | "reply";
    commentId: string;
    replyId?: string;
    authorId: string;
  } | null>(null);

  const currentUserName = useMemo(() => {
    return getUserName(user?.name || user?.displayName, user?.email);
  }, [user]);

  const currentUserId = user?.uid || user?.userId || "";

  const fetchComments = useCallback(async () => {
    try {
      const res = await api.get(`/blogs/${blogId}/comments`);
      if (res.data?.comments && Array.isArray(res.data.comments)) {
        setComments(res.data.comments);
      }
    } catch (error) {
      console.error("Failed to load comments:", error);
    }
  }, [blogId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handlePostComment = async () => {
    const trimmed = commentText.trim();
    if (!user || !trimmed || submitting || trimmed.length > MAX_COMMENT_LENGTH) {
      return;
    }

    try {
      setSubmitting(true);
      await api.post(`/blogs/${blogId}/comments`, {
        text: trimmed,
      });
      setCommentText("");
      await fetchComments();
    } catch (error) {
      console.error("Failed to post comment:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostReply = async (commentId: string) => {
    const trimmed = replyText.trim();
    if (!user || !trimmed || submitting || trimmed.length > MAX_COMMENT_LENGTH) {
      return;
    }

    try {
      setSubmitting(true);
      await api.post(`/blogs/${blogId}/comments`, {
        action: "reply",
        commentId,
        text: trimmed,
      });
      setReplyText("");
      setReplyingTo(null);
      await fetchComments();
    } catch (error) {
      console.error("Failed to post reply:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (commentId: string) => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      await api.post(`/blogs/${blogId}/comments`, {
        action: "like",
        commentId,
      });
      await fetchComments();
    } catch (error) {
      console.error("Failed to update like:", error);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !user) return;
    const isAdmin = ["rnd", "pr", "webops", "master_admin"].includes(user.role);
    if (user.uid !== deleteTarget.authorId && user.userId !== deleteTarget.authorId && !isAdmin) {
      return;
    }

    try {
      setDeletingId(deleteTarget.replyId ?? deleteTarget.commentId);
      const queryParams = new URLSearchParams({
        commentId: deleteTarget.commentId,
      });
      if (deleteTarget.type === "reply" && deleteTarget.replyId) {
        queryParams.set("replyId", deleteTarget.replyId);
      }
      await api.delete(`/blogs/${blogId}/comments?${queryParams.toString()}`);
      setDeleteTarget(null);
      await fetchComments();
    } catch (error) {
      console.error("Failed to delete:", error);
    } finally {
      setDeletingId(null);
    }
  };

  const totalCommentCount = useMemo(() => {
    const replyCount = comments.reduce(
      (sum, c) => sum + (c.replies?.length || 0),
      0
    );
    return comments.length + replyCount;
  }, [comments]);

  const canDeleteItem = (authorId: string) => {
    if (!user) return false;
    const isAdmin = ["rnd", "pr", "webops", "master_admin"].includes(user.role);
    return currentUserId === authorId || user.userId === authorId || isAdmin;
  };

  return (
    <section className="mx-auto w-full max-w-4xl">
      {/* HEADER */}
      <div className="mb-8 flex items-center justify-between border-b border-gray-300 pb-4">
        <h2 className="font-serif text-3xl font-semibold text-[#231F20]">
          Comments ({totalCommentCount})
        </h2>
      </div>

      {/* ADD COMMENT BOX */}
      <div className="mb-10 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        {authLoading ? (
          <p className="text-sm text-gray-500">Checking authentication...</p>
        ) : user ? (
          <div>
            <div className="flex items-start gap-4">
              <Avatar photoURL={user.photoURL} name={currentUserName} />

              <div className="flex-1">
                <div className="mb-2">
                  <p className="font-medium text-gray-900">{currentUserName}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>

                <textarea
                  value={commentText}
                  onChange={(event) => setCommentText(event.target.value)}
                  maxLength={MAX_COMMENT_LENGTH}
                  rows={4}
                  placeholder="Share your thoughts on this article..."
                  className="w-full rounded-lg border border-gray-300 p-4 text-sm text-gray-800 outline-none transition focus:border-[#861D1D]"
                />

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    disabled={submitting || !commentText.trim()}
                    onClick={handlePostComment}
                    className="rounded-md bg-[#861D1D] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#6f1717] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting ? "Posting..." : "Post Comment"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <FaUserCircle className="h-10 w-10 text-gray-400" />

              <div>
                <p className="font-medium text-gray-900">Join the discussion</p>
                <p className="text-sm text-gray-600">
                  Sign in with your IITM account to leave a comment.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/login")}
              className="rounded-md bg-[#861D1D] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#6f1717]"
            >
              Login to Comment
            </button>
          </div>
        )}
      </div>

      {/* COMMENTS LIST */}
      <div className="space-y-6">
        {comments.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-500">
            No comments yet. Be the first to start the discussion.
          </div>
        ) : (
          comments.map((comment) => {
            const commentReplies = comment.replies || [];
            const likeCount = comment.likesCount || 0;
            const likedByCurrentUser = Boolean(comment.likedByCurrentUser);

            return (
              <article
                key={comment.id}
                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <Avatar
                    photoURL={comment.authorPhotoURL}
                    name={comment.authorName}
                  />

                  <div className="min-w-0 flex-1">
                    {/* AUTHOR + TIME */}
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {comment.authorName}
                      </h3>

                      <span className="text-sm text-gray-400">•</span>

                      <span className="text-sm text-gray-500">
                        {formatDate(comment.createdAt)}
                      </span>
                    </div>

                    {/* TEXT */}
                    <p className="mt-3 whitespace-pre-wrap leading-7 text-gray-700">
                      {comment.text}
                    </p>

                    {/* ACTIONS */}
                    <div className="mt-4 flex items-center gap-6 text-sm text-gray-600">
                      <button
                        type="button"
                        onClick={() => handleToggleLike(comment.id)}
                        className="flex items-center gap-2 transition hover:text-[#861D1D]"
                      >
                        {likedByCurrentUser ? (
                          <FaHeart className="text-[#861D1D]" />
                        ) : (
                          <FaRegHeart />
                        )}
                        <span>{likeCount}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (!user) {
                            router.push("/login");
                            return;
                          }
                          setReplyingTo(
                            replyingTo === comment.id ? null : comment.id
                          );
                          setReplyText("");
                        }}
                        className="flex items-center gap-2 transition hover:text-[#861D1D]"
                      >
                        <FaReply />
                        <span>Reply</span>
                      </button>

                      {canDeleteItem(comment.authorId) && (
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteTarget({
                              type: "comment",
                              commentId: comment.id,
                              authorId: comment.authorId,
                            })
                          }
                          className="flex items-center gap-2 transition hover:text-red-700"
                        >
                          <FaTrash />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>

                    {/* REPLY INPUT */}
                    {replyingTo === comment.id && user && (
                      <div className="mt-5 border-l-2 border-gray-200 pl-4">
                        <div className="flex items-start gap-3">
                          <Avatar
                            photoURL={user.photoURL}
                            name={currentUserName}
                            size="h-9 w-9"
                          />

                          <textarea
                            value={replyText}
                            onChange={(event) =>
                              setReplyText(event.target.value)
                            }
                            maxLength={MAX_COMMENT_LENGTH}
                            rows={3}
                            placeholder="Write a reply..."
                            className="flex-1 rounded-md border border-gray-300 p-3 text-sm outline-none focus:border-[#861D1D]"
                          />
                        </div>

                        <div className="mt-2 flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyText("");
                            }}
                            className="rounded-md px-4 py-2 text-sm text-gray-600 hover:bg-gray-100"
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            disabled={submitting || !replyText.trim()}
                            onClick={() => handlePostReply(comment.id)}
                            className="rounded-md bg-[#861D1D] px-4 py-2 text-sm text-white disabled:opacity-50"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    )}

                    {/* REPLIES */}
                    {commentReplies.length > 0 && (
                      <div className="mt-6 space-y-5 border-l-2 border-gray-200 pl-5">
                        {commentReplies.map((reply) => (
                          <div
                            key={reply.id}
                            className="flex items-start gap-3"
                          >
                            <Avatar
                              photoURL={reply.authorPhotoURL}
                              name={reply.authorName}
                              size="h-9 w-9"
                            />

                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-gray-900">
                                  {reply.authorName}
                                </span>

                                <span className="text-sm text-gray-400">•</span>

                                <span className="text-xs text-gray-500">
                                  {formatDate(reply.createdAt)}
                                </span>
                              </div>

                              <p className="mt-2 whitespace-pre-wrap text-gray-700">
                                {reply.text}
                              </p>

                              {canDeleteItem(reply.authorId) && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: "reply",
                                      commentId: comment.id,
                                      replyId: reply.id,
                                      authorId: reply.authorId,
                                    })
                                  }
                                  className="mt-2 flex items-center gap-2 text-xs text-gray-500 hover:text-red-700"
                                >
                                  <FaTrash />
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* DELETE CONFIRMATION */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-semibold text-gray-900">
              Delete this {deleteTarget.type === "comment" ? "comment" : "reply"}
              ?
            </h3>

            <p className="mt-2 text-sm text-gray-600">
              This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={() => setDeleteTarget(null)}
                className="rounded-md border px-5 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(deletingId)}
                onClick={confirmDelete}
                className="rounded-md bg-[#A43A32] px-5 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                {deletingId ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
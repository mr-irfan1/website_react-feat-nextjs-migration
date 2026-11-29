import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { BlogCommentModel } from "@/models";
import { getSessionFromRequest, isAdminRole, requireAuthSession } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ blogId: string }> }
) {
  try {
    const { blogId } = await context.params;
    const sessionUser = getSessionFromRequest(req);
    const currentUid = sessionUser?.uid || sessionUser?.userId || null;

    await connectDB();
    const comments = await BlogCommentModel.find({ blogId: String(blogId) }).sort({
      createdAt: -1,
    });

    const formatted = comments.map((c) => {
      const json = c.toJSON();
      const likesArray = Array.isArray(c.likes) ? c.likes : [];
      return {
        id: String(c._id),
        blogId: c.blogId,
        authorId: c.authorId,
        authorName: c.authorName,
        authorPhotoURL: c.authorPhotoURL || null,
        text: c.text,
        createdAt: c.createdAt.toISOString(),
        likesCount: likesArray.length,
        likedByCurrentUser: currentUid ? likesArray.includes(currentUid) : false,
        replies: (json.replies || []).map((r: Record<string, unknown>) => ({
          id: String(r._id || r.id),
          authorId: r.authorId,
          authorName: r.authorName,
          authorPhotoURL: r.authorPhotoURL || null,
          text: r.text,
          createdAt:
            r.createdAt instanceof Date
              ? r.createdAt.toISOString()
              : String(r.createdAt || new Date().toISOString()),
        })),
      };
    });

    return NextResponse.json({ success: true, comments: formatted });
  } catch (error) {
    console.warn("Returning empty comments list (DB unavailable):", error);
    return NextResponse.json({ success: true, comments: [] });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ blogId: string }> }
) {
  const authCheck = requireAuthSession(req);
  if (authCheck.error) return authCheck.error;

  try {
    const { blogId } = await context.params;
    const body = await req.json();
    const { action, text, commentId } = body;
    const user = authCheck.user;
    const authorUid = user.uid || user.userId;

    await connectDB();

    // 1. Toggle Like on a Comment
    if (action === "like") {
      if (!commentId) {
        return NextResponse.json(
          { success: false, message: "commentId is required to toggle like." },
          { status: 400 }
        );
      }

      const comment = await BlogCommentModel.findOne({
        _id: commentId,
        blogId: String(blogId),
      });

      if (!comment) {
        return NextResponse.json(
          { success: false, message: "Comment not found." },
          { status: 404 }
        );
      }

      const alreadyLiked = comment.likes.includes(authorUid);
      if (alreadyLiked) {
        comment.likes = comment.likes.filter((id) => id !== authorUid);
      } else {
        comment.likes.push(authorUid);
      }

      await comment.save();
      return NextResponse.json({
        success: true,
        likesCount: comment.likes.length,
        likedByCurrentUser: !alreadyLiked,
      });
    }

    // 2. Add a Reply to an existing Comment
    if (action === "reply") {
      if (!commentId || !text || !String(text).trim()) {
        return NextResponse.json(
          { success: false, message: "commentId and reply text are required." },
          { status: 400 }
        );
      }

      const comment = await BlogCommentModel.findOne({
        _id: commentId,
        blogId: String(blogId),
      });

      if (!comment) {
        return NextResponse.json(
          { success: false, message: "Comment not found." },
          { status: 404 }
        );
      }

      comment.replies.push({
        authorId: authorUid,
        authorName: user.name || user.displayName || "IITM User",
        authorPhotoURL: user.photoURL || null,
        text: String(text).trim().slice(0, 2000),
        createdAt: new Date(),
      });

      await comment.save();
      return NextResponse.json({ success: true }, { status: 201 });
    }

    // 3. Create a Top-Level Comment
    if (!text || !String(text).trim()) {
      return NextResponse.json(
        { success: false, message: "Comment text is required." },
        { status: 400 }
      );
    }

    const created = await BlogCommentModel.create({
      blogId: String(blogId),
      authorId: authorUid,
      authorName: user.name || user.displayName || "IITM User",
      authorPhotoURL: user.photoURL || null,
      text: String(text).trim().slice(0, 2000),
      likes: [],
      replies: [],
    });

    return NextResponse.json(
      {
        success: true,
        comment: {
          id: String(created._id),
          blogId: created.blogId,
          authorId: created.authorId,
          authorName: created.authorName,
          authorPhotoURL: created.authorPhotoURL,
          text: created.text,
          createdAt: created.createdAt.toISOString(),
          likesCount: 0,
          likedByCurrentUser: false,
          replies: [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in POST /api/blogs/[blogId]/comments:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save comment." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ blogId: string }> }
) {
  const authCheck = requireAuthSession(req);
  if (authCheck.error) return authCheck.error;

  try {
    const { blogId } = await context.params;
    const { searchParams } = new URL(req.url);
    const commentId = searchParams.get("commentId");
    const replyId = searchParams.get("replyId");
    const user = authCheck.user;
    const authorUid = user.uid || user.userId;

    if (!commentId) {
      return NextResponse.json(
        { success: false, message: "commentId is required." },
        { status: 400 }
      );
    }

    await connectDB();
    const comment = await BlogCommentModel.findOne({
      _id: commentId,
      blogId: String(blogId),
    });

    if (!comment) {
      return NextResponse.json(
        { success: false, message: "Comment not found." },
        { status: 404 }
      );
    }

    // Delete a reply
    if (replyId) {
      const targetReply = comment.replies.find(
        (r) => String(r._id) === String(replyId)
      );
      if (!targetReply) {
        return NextResponse.json(
          { success: false, message: "Reply not found." },
          { status: 404 }
        );
      }

      if (targetReply.authorId !== authorUid && !isAdminRole(user.role)) {
        return NextResponse.json(
          { success: false, message: "You can only delete your own reply." },
          { status: 403 }
        );
      }

      comment.replies = comment.replies.filter(
        (r) => String(r._id) !== String(replyId)
      );
      await comment.save();
      return NextResponse.json({ success: true });
    }

    // Delete the comment itself
    if (comment.authorId !== authorUid && !isAdminRole(user.role)) {
      return NextResponse.json(
        { success: false, message: "You can only delete your own comment." },
        { status: 403 }
      );
    }

    await BlogCommentModel.findByIdAndDelete(commentId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting comment/reply:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete comment." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { BlogModel } from "@/models";
import { requireRoleSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ blogId: string }> }
) {
  try {
    const { blogId } = await context.params;
    await connectDB();
    const query = mongoose.isValidObjectId(blogId)
      ? { $or: [{ _id: blogId }, { blogId }] }
      : { blogId };

    const blog = await BlogModel.findOne(query);

    const isDraft = (b: any) => {
      if (String(b.status || "").trim().toLowerCase() === "draft") return true;
      if (b.organizationName) {
        try {
          const parsed = JSON.parse(b.organizationName);
          if (String(parsed.status || "").trim().toLowerCase() === "draft") return true;
        } catch {
          if (/["']status["']\s*:\s*["']draft["']/i.test(b.organizationName)) return true;
        }
      }
      return false;
    };

    // Never render blogs that are in draft status on the public website
    if (!blog || isDraft(blog)) {
      return NextResponse.json(
        { success: false, message: "Blog not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(blog.toJSON());
  } catch (error) {
    console.error("Error fetching single blog:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch blog." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ blogId: string }> }
) {
  const authCheck = requireRoleSession(req, "rnd");
  if (authCheck.error) return authCheck.error;

  try {
    const { blogId } = await context.params;
    const body = await req.json();
    const {
      title,
      coverImageUrl,
      content,
      linkedinUrl,
      organizationName,
      category,
      status,
      authorName,
      description,
      source,
      publishedAt,
    } = body;

    await connectDB();
    const updateFields: Record<string, unknown> = {};
    if (title !== undefined) updateFields.title = String(title).trim();
    if (coverImageUrl !== undefined) updateFields.coverImageUrl = coverImageUrl;
    if (content !== undefined) updateFields.content = content;
    if (linkedinUrl !== undefined) updateFields.linkedinUrl = linkedinUrl;
    if (organizationName !== undefined) {
      updateFields.organizationName = organizationName;
      if (status === undefined) {
        try {
          const parsed = JSON.parse(organizationName);
          if (parsed.status) updateFields.status = parsed.status;
          if (parsed.category && category === undefined) updateFields.category = parsed.category;
          if (parsed.author && authorName === undefined) updateFields.authorName = parsed.author;
          if (parsed.description && description === undefined) updateFields.description = parsed.description;
        } catch {}
      }
    }
    if (category !== undefined) updateFields.category = category;
    if (status !== undefined) updateFields.status = status;
    if (authorName !== undefined) updateFields.authorName = authorName;
    if (description !== undefined) updateFields.description = description;
    if (source !== undefined) updateFields.source = source;
    if (publishedAt !== undefined) updateFields.publishedAt = new Date(publishedAt);

    const updated = await BlogModel.findByIdAndUpdate(blogId, updateFields, {
      new: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Blog not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated.toJSON() });
  } catch (error) {
    console.error("Error updating blog:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update blog." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ blogId: string }> }
) {
  const authCheck = requireRoleSession(req, "rnd");
  if (authCheck.error) return authCheck.error;

  try {
    const { blogId } = await context.params;
    await connectDB();
    const deleted = await BlogModel.findByIdAndDelete(blogId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Blog not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: deleted.toJSON() });
  } catch (error) {
    console.error("Error deleting blog:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete blog." },
      { status: 500 }
    );
  }
}

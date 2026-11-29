import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { PublicationModel } from "@/models";
import { requireRoleSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ publicationId: string }> }
) {
  try {
    const { publicationId } = await context.params;
    await connectDB();
    const query = mongoose.isValidObjectId(publicationId)
      ? { $or: [{ _id: publicationId }, { publicationId }] }
      : { publicationId };

    const publication = await PublicationModel.findOne(query);

    // Never render publications in draft status on the public website
    if (
      !publication ||
      String(publication.status || "").trim().toLowerCase() === "draft"
    ) {
      return NextResponse.json(
        { success: false, message: "Publication not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(publication.toJSON());
  } catch (error) {
    console.error("Error fetching single publication:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch publication." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ publicationId: string }> }
) {
  const authCheck = requireRoleSession(req, "rnd");
  if (authCheck.error) return authCheck.error;

  try {
    const { publicationId } = await context.params;
    const body = await req.json();
    const {
      title,
      shortTitle,
      description,
      authors,
      editor,
      fileUrl,
      coverImageUrl,
      status,
      publishedAt,
    } = body;

    await connectDB();
    const updateFields: Record<string, unknown> = {};
    if (title !== undefined) updateFields.title = String(title).trim();
    if (shortTitle !== undefined) updateFields.shortTitle = shortTitle;
    if (description !== undefined) updateFields.description = description;
    if (authors !== undefined) updateFields.authors = authors;
    if (editor !== undefined) updateFields.editor = editor;
    if (fileUrl !== undefined) updateFields.fileUrl = String(fileUrl).trim();
    if (coverImageUrl !== undefined) updateFields.coverImageUrl = coverImageUrl;
    if (status !== undefined) updateFields.status = status;
    if (publishedAt !== undefined) updateFields.publishedAt = new Date(publishedAt);

    const updated = await PublicationModel.findByIdAndUpdate(
      publicationId,
      updateFields,
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Publication not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated.toJSON() });
  } catch (error) {
    console.error("Error updating publication:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update publication." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ publicationId: string }> }
) {
  const authCheck = requireRoleSession(req, "rnd");
  if (authCheck.error) return authCheck.error;

  try {
    const { publicationId } = await context.params;
    await connectDB();
    const deleted = await PublicationModel.findByIdAndDelete(publicationId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Publication not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: deleted.toJSON() });
  } catch (error) {
    console.error("Error deleting publication:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete publication." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { PublicationModel } from "@/models";
import { requireRoleSession, getSessionFromRequest, isAdminRole } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const session = getSessionFromRequest(req);
    const isAdmin = session && isAdminRole(session.role);
    const includeAll = isAdmin || req.nextUrl?.searchParams?.get("all") === "true";

    const filter = includeAll ? {} : { status: { $not: { $regex: /^draft$/i } } };
    const publications = await PublicationModel.find(filter).sort({ publishedAt: -1, createdAt: -1 });

    return NextResponse.json(publications.map((p) => p.toJSON()));
  } catch (error) {
    console.warn("Returning empty publications list (DB unavailable):", error);
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = requireRoleSession(req, "rnd");
  if (authCheck.error) return authCheck.error;

  try {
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

    if (!title || !fileUrl) {
      return NextResponse.json(
        { success: false, message: "Title and fileUrl are required." },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await PublicationModel.create({
      title: String(title).trim(),
      shortTitle: shortTitle || null,
      description: description || null,
      authors: authors || null,
      editor: editor || null,
      fileUrl: String(fileUrl).trim(),
      coverImageUrl: coverImageUrl || null,
      status: status || "Published",
      authorId: authCheck.user.userId,
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
    });

    return NextResponse.json(
      { success: true, data: created.toJSON() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating publication:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create publication." },
      { status: 500 }
    );
  }
}

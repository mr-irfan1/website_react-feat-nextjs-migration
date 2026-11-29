import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { BlogModel } from "@/models";
import { requireRoleSession, getSessionFromRequest, isAdminRole } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const session = getSessionFromRequest(req);
    const isAdmin = session && isAdminRole(session.role);
    const includeAll = isAdmin || req.nextUrl?.searchParams?.get("all") === "true";

    const filter = includeAll ? {} : { status: { $not: { $regex: /^draft$/i } } };
    const blogs = await BlogModel.find(filter).sort({ publishedAt: -1, createdAt: -1 });
    return NextResponse.json(blogs.map((b) => b.toJSON()));
  } catch (error) {
    console.warn("Returning empty blogs list (DB unavailable or not configured):", error);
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
      coverImageUrl,
      content,
      linkedinUrl,
      organizationName,
      category: initialCategory,
      status: initialStatus,
      authorName: initialAuthorName,
      description: initialDescription,
      source,
      publishedAt,
    } = body;

    let status = initialStatus;
    let category = initialCategory;
    let authorName = initialAuthorName;
    let description = initialDescription;

    if (organizationName) {
      try {
        const parsed = JSON.parse(organizationName);
        if (parsed.status && !status) status = parsed.status;
        if (parsed.category && !category) category = parsed.category;
        if (parsed.author && !authorName) authorName = parsed.author;
        if (parsed.description && !description) description = parsed.description;
      } catch {}
    }

    if (!title || !source) {
      return NextResponse.json(
        { success: false, message: "Title and source are required." },
        { status: 400 }
      );
    }
    if (source === "linkedin" && !linkedinUrl) {
      return NextResponse.json(
        { success: false, message: "linkedinUrl is required for LinkedIn blogs." },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await BlogModel.create({
      title: String(title).trim(),
      coverImageUrl: coverImageUrl || null,
      content: content || "",
      linkedinUrl: linkedinUrl || null,
      organizationName: organizationName || "Ramanujan Society of Research IITM",
      category: category || "Computer Science",
      status: status || "Published",
      authorName: authorName || authCheck.user.name,
      description: description || "",
      source,
      authorId: authCheck.user.userId,
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
    });

    return NextResponse.json(
      { success: true, data: created.toJSON() },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating blog:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create blog." },
      { status: 500 }
    );
  }
}

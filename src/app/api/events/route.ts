import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { EventModel } from "@/models";
import { requireRoleSession, getSessionFromRequest, isAdminRole } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const session = getSessionFromRequest(req);
    const isAdmin = session && isAdminRole(session.role);
    const includeAll = isAdmin || req.nextUrl?.searchParams?.get("all") === "true";

    if (includeAll) {
      const allEvents = await EventModel.find().sort({ startTime: -1, createdAt: -1 });
      return NextResponse.json(allEvents.map((e) => e.toJSON()));
    }

    // Exclude events in draft status or marked inactive for public visitors
    const rawEvents = await EventModel.find({
      status: { $not: { $regex: /^draft$/i } },
      isActive: { $ne: false },
    }).sort({ startTime: -1, createdAt: -1 });

    const publishedEvents = rawEvents.filter((event) => {
      if (String(event.status || "").trim().toLowerCase() === "draft") return false;
      if (event.isActive === false) return false;

      // Check serialized metadata in subtitle if present
      if (
        event.subtitle &&
        typeof event.subtitle === "string" &&
        event.subtitle.trim().startsWith("{")
      ) {
        try {
          const parsed = JSON.parse(event.subtitle);
          if (String(parsed.status || "").trim().toLowerCase() === "draft") {
            return false;
          }
        } catch {
          // not json, continue
        }
      }

      return true;
    });

    return NextResponse.json(publishedEvents.map((e) => e.toJSON()));
  } catch (error) {
    console.warn("Returning empty events list (DB unavailable):", error);
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = requireRoleSession(req, "pr");
  if (authCheck.error) return authCheck.error;

  try {
    const body = await req.json();
    const {
      title,
      subtitle,
      description,
      imageUrl,
      link,
      status,
      isActive,
      startTime,
      endTime,
    } = body;

    if (!title || !String(title).trim()) {
      return NextResponse.json(
        { success: false, message: "Title is required." },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await EventModel.create({
      title: String(title).trim(),
      subtitle: subtitle || "",
      description: description || "",
      imageUrl: imageUrl || "",
      link: link || "",
      status: status || "Published",
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
      createdBy: authCheck.user.userId,
    });

    return NextResponse.json([created.toJSON()], { status: 201 });
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create event." },
      { status: 500 }
    );
  }
}

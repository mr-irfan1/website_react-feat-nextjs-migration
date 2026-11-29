import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AnnouncementModel } from "@/models";
import { requireRoleSession } from "@/lib/auth";

export async function GET() {
  try {
    await connectDB();
    const announcements = await AnnouncementModel.find().sort({ addedAt: -1 });
    return NextResponse.json(announcements.map((a) => a.toJSON()));
  } catch (error) {
    console.warn("Returning empty announcements list (DB unavailable):", error);
    return NextResponse.json([]);
  }
}

export async function POST(req: NextRequest) {
  const authCheck = requireRoleSession(req, "pr");
  if (authCheck.error) return authCheck.error;

  try {
    const body = await req.json();
    const { announcementTitle, announcementDescription, announcementLink } = body;

    if (!announcementTitle || !announcementDescription || !announcementLink) {
      return NextResponse.json(
        {
          success: false,
          message:
            "announcementTitle, announcementDescription, and announcementLink are required.",
        },
        { status: 400 }
      );
    }

    await connectDB();
    const created = await AnnouncementModel.create({
      announcementTitle: String(announcementTitle).trim(),
      announcementDescription: String(announcementDescription),
      announcementLink: String(announcementLink).trim(),
    });

    return NextResponse.json([created.toJSON()], { status: 201 });
  } catch (error) {
    console.error("Error adding announcement:", error);
    return NextResponse.json(
      { message: "Failed to add announcement." },
      { status: 500 }
    );
  }
}

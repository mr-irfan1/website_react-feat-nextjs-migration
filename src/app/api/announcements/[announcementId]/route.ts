import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AnnouncementModel } from "@/models";
import { requireRoleSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ announcementId: string }> }
) {
  const authCheck = requireRoleSession(req, "pr");
  if (authCheck.error) return authCheck.error;

  try {
    const { announcementId } = await context.params;
    const body = await req.json();
    const { announcementTitle, announcementDescription, announcementLink } = body;

    await connectDB();
    const updated = await AnnouncementModel.findByIdAndUpdate(
      announcementId,
      {
        ...(announcementTitle !== undefined && { announcementTitle }),
        ...(announcementDescription !== undefined && { announcementDescription }),
        ...(announcementLink !== undefined && { announcementLink }),
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json(
        { message: "Announcement not found." },
        { status: 404 }
      );
    }

    return NextResponse.json([updated.toJSON()]);
  } catch (error) {
    console.error("Error updating announcement:", error);
    return NextResponse.json(
      { message: "Failed to update announcement." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ announcementId: string }> }
) {
  const authCheck = requireRoleSession(req, "pr");
  if (authCheck.error) return authCheck.error;

  try {
    const { announcementId } = await context.params;
    await connectDB();
    const deleted = await AnnouncementModel.findByIdAndDelete(announcementId);

    if (!deleted) {
      return NextResponse.json(
        { message: "Announcement not found." },
        { status: 404 }
      );
    }

    return NextResponse.json([deleted.toJSON()]);
  } catch (error) {
    console.error("Error deleting announcement:", error);
    return NextResponse.json(
      { message: "Failed to delete announcement." },
      { status: 500 }
    );
  }
}

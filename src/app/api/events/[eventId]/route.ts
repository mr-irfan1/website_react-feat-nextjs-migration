import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { EventModel } from "@/models";
import { requireRoleSession } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await context.params;
    await connectDB();
    const query = mongoose.isValidObjectId(eventId)
      ? { $or: [{ _id: eventId }, { eventId }] }
      : { eventId };

    const event = await EventModel.findOne(query);

    // Never render events in draft status or inactive on public routes
    if (
      !event ||
      event.isActive === false ||
      String(event.status || "").trim().toLowerCase() === "draft"
    ) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    if (
      event.subtitle &&
      typeof event.subtitle === "string" &&
      event.subtitle.trim().startsWith("{")
    ) {
      try {
        const parsed = JSON.parse(event.subtitle);
        if (String(parsed.status || "").trim().toLowerCase() === "draft") {
          return NextResponse.json(
            { success: false, message: "Event not found." },
            { status: 404 }
          );
        }
      } catch {
        // not json
      }
    }

    return NextResponse.json(event.toJSON());
  } catch (error) {
    console.error("Error fetching single event:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch event." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const authCheck = requireRoleSession(req, "pr");
  if (authCheck.error) return authCheck.error;

  try {
    const { eventId } = await context.params;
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

    await connectDB();
    const updateFields: Record<string, unknown> = {};
    if (title !== undefined) updateFields.title = String(title).trim();
    if (subtitle !== undefined) updateFields.subtitle = subtitle;
    if (description !== undefined) updateFields.description = description;
    if (imageUrl !== undefined) updateFields.imageUrl = imageUrl;
    if (link !== undefined) updateFields.link = link;
    if (status !== undefined) updateFields.status = status;
    if (isActive !== undefined) updateFields.isActive = Boolean(isActive);
    if (startTime !== undefined)
      updateFields.startTime = startTime ? new Date(startTime) : null;
    if (endTime !== undefined)
      updateFields.endTime = endTime ? new Date(endTime) : null;

    const updated = await EventModel.findByIdAndUpdate(eventId, updateFields, {
      new: true,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: updated.toJSON() });
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update event." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const authCheck = requireRoleSession(req, "pr");
  if (authCheck.error) return authCheck.error;

  try {
    const { eventId } = await context.params;
    await connectDB();
    const deleted = await EventModel.findByIdAndDelete(eventId);
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, data: deleted.toJSON() });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete event." },
      { status: 500 }
    );
  }
}

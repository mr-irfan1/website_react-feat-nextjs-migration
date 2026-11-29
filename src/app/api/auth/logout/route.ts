import { NextRequest, NextResponse } from "next/server";
import { clearSessionCookie, getSessionFromRequest } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { UserModel } from "@/models";

export async function POST(incomingRequest: NextRequest) {
  const activeSessionUser = getSessionFromRequest(incomingRequest);

  // If there is an active session, increment tokenVersion in the database
  // to immediately invalidate this session token across all clients/devices
  if (activeSessionUser) {
    try {
      await connectDB();
      await UserModel.updateOne(
        {
          $or: [
            { _id: activeSessionUser.userId },
            { email: activeSessionUser.email },
          ],
        },
        { $inc: { tokenVersion: 1 } }
      );
    } catch (databaseError) {
      console.warn("Unable to increment tokenVersion on logout:", databaseError);
    }
  }

  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully and server session invalidated.",
  });
  return clearSessionCookie(response);
}

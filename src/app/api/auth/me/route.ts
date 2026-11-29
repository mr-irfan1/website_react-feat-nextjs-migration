import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { UserModel } from "@/models";
import { clearSessionCookie, getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const sessionUser = getSessionFromRequest(req);
  if (!sessionUser) {
    return NextResponse.json(
      { success: false, message: "Not authenticated." },
      { status: 401 }
    );
  }

  try {
    await connectDB();
    const dbUser = await UserModel.findOne({ email: sessionUser.email }).lean();
    if (dbUser) {
      // If tokenVersion has been incremented (e.g. user logged out or session revoked), reject request
      if (
        sessionUser.tokenVersion !== undefined &&
        dbUser.tokenVersion !== undefined &&
        sessionUser.tokenVersion !== dbUser.tokenVersion
      ) {
        const sessionRevokedResponse = NextResponse.json(
          { success: false, message: "Session expired or revoked. Please log in again." },
          { status: 401 }
        );
        return clearSessionCookie(sessionRevokedResponse);
      }

      return NextResponse.json({
        success: true,
        user: {
          userId: String(dbUser._id),
          uid: dbUser.firebaseUid || String(dbUser._id),
          email: dbUser.email,
          name: dbUser.name,
          displayName: dbUser.name,
          photoURL: dbUser.photoURL || sessionUser.photoURL || null,
          role: dbUser.role,
        },
      });
    }
  } catch {
    // If DB is unreachable, return the verified JWT session user
  }

  return NextResponse.json({
    success: true,
    user: sessionUser,
  });
}

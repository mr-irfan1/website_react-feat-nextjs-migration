import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { UserModel } from "@/models";
import { requireRoleSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authCheck = requireRoleSession(req);
  if (authCheck.error) return authCheck.error;

  try {
    await connectDB();
    let users = await UserModel.find({
      role: { $in: ["master_admin", "rnd", "pr", "webops"] },
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    if (users.length === 0) {
      users = await UserModel.find()
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(10)
        .lean();
    }

    const formatted = users.map((u: any) => ({
      userId: String(u._id),
      _id: String(u._id),
      email: u.email,
      name: u.name,
      role: u.role,
      photoURL: u.photoURL || null,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));

    // If no users exist in database yet, provide current session user as fallback
    if (formatted.length === 0 && authCheck.user) {
      formatted.push({
        userId: authCheck.user.userId,
        _id: authCheck.user.userId,
        email: authCheck.user.email,
        name: authCheck.user.name,
        role: authCheck.user.role,
        photoURL: authCheck.user.photoURL,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    return NextResponse.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Failed to fetch admin users:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch users." },
      { status: 500 }
    );
  }
}


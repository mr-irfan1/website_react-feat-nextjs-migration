import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { UserModel, type UserRole } from "@/models";
import {
  attachSessionCookie,
  ensureCloudflareEnv,
  isAllowedIITMEmail,
  isAdminRole,
  issueSessionToken,
  verifyFirebaseIdToken,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    await ensureCloudflareEnv();
    // Validate request origin to protect against cross-site token submission and relays
    const requestOrigin = req.headers.get("origin");
    const requestHost = req.headers.get("host");
    if (requestOrigin && requestHost) {
      try {
        const parsedOriginHost = new URL(requestOrigin).host;
        if (parsedOriginHost !== requestHost) {
          return NextResponse.json(
            {
              success: false,
              message: "Cross-origin authentication requests are not permitted.",
            },
            { status: 403 }
          );
        }
      } catch {
        return NextResponse.json(
          { success: false, message: "Invalid request origin header." },
          { status: 403 }
        );
      }
    }

    const body = await req.json();
    const { idToken, email, password, name, photoURL, uid } = body;

    // ---------------------------------------------------------
    // Flow A: Firebase ID Token Sync (Google Sign-In or Firebase Email/Password)
    // ---------------------------------------------------------
    if (idToken) {
      const verified = await verifyFirebaseIdToken(idToken);
      if (!verified) {
        return NextResponse.json(
          { success: false, message: "Invalid or expired Firebase authentication token." },
          { status: 401 }
        );
      }

      const normalizedEmail = verified.email.trim().toLowerCase();
      const displayName = (name || verified.name || "IITM Student").trim();
      const avatarUrl = photoURL || verified.picture || null;
      const firebaseUid = uid || verified.uid;

      let userRecord: {
        userId: string;
        uid: string;
        email: string;
        name: string;
        photoURL: string | null;
        role: UserRole;
        tokenVersion?: number;
      } | null = null;

      try {
        await connectDB();
        let dbUser = await UserModel.findOne({ email: normalizedEmail });

        if (!dbUser) {
          // If not pre-provisioned in DB as an admin, enforce IITM student email domain
          if (!isAllowedIITMEmail(normalizedEmail)) {
            return NextResponse.json(
              {
                success: false,
                message:
                  "Access restricted to IIT Madras student emails (@study.iitm.ac.in, @ds.study.iitm.ac.in, @es.study.iitm.ac.in) or pre-authorized Admin accounts.",
              },
              { status: 403 }
            );
          }

          dbUser = await UserModel.create({
            firebaseUid,
            email: normalizedEmail,
            name: displayName,
            photoURL: avatarUrl,
            role: "student",
            provider: "firebase",
            tokenVersion: 0,
            lastLoginAt: new Date(),
          });
        } else {
          // Check that non-admin accounts still satisfy IITM domain rules
          if (!isAdminRole(dbUser.role) && !isAllowedIITMEmail(normalizedEmail)) {
            return NextResponse.json(
              {
                success: false,
                message: "Access restricted to IIT Madras student emails.",
              },
              { status: 403 }
            );
          }

          dbUser.firebaseUid = firebaseUid;
          if (displayName && (!dbUser.name || dbUser.role === "student")) {
            dbUser.name = displayName;
          }
          if (avatarUrl) {
            dbUser.photoURL = avatarUrl;
          }
          dbUser.lastLoginAt = new Date();
          await dbUser.save();
        }

        userRecord = {
          userId: String(dbUser._id),
          uid: dbUser.firebaseUid || String(dbUser._id),
          email: dbUser.email,
          name: dbUser.name,
          photoURL: dbUser.photoURL || null,
          role: dbUser.role,
          tokenVersion: dbUser.tokenVersion ?? 0,
        };
      } catch (dbErr) {
        // Fallback when MONGODB_URI is not configured in local dev: still allow IITM Google login
        if (!isAllowedIITMEmail(normalizedEmail)) {
          console.error("Database connection error during auth:", dbErr);
          return NextResponse.json(
            {
              success: false,
              message:
                "Only verified IIT Madras student emails are allowed (or configure MONGODB_URI for Admin accounts).",
            },
            { status: 403 }
          );
        }

        userRecord = {
          userId: firebaseUid,
          uid: firebaseUid,
          email: normalizedEmail,
          name: displayName,
          photoURL: avatarUrl,
          role: "student",
          tokenVersion: 0,
        };
      }

      const token = issueSessionToken(userRecord);
      const response = NextResponse.json({
        success: true,
        user: {
          ...userRecord,
          displayName: userRecord.name,
        },
      });
      return attachSessionCookie(response, token);
    }

    // ---------------------------------------------------------
    // Flow B: Direct Email & Password Login (Admin / MongoDB User)
    // ---------------------------------------------------------
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: "Email and password (or Firebase idToken) are required." },
        { status: 400 }
      );
    }

    try {
      await connectDB();
    } catch (dbErr) {
      console.error("Database connection error in POST /api/auth/login:", dbErr);
      return NextResponse.json(
        {
          success: false,
          message:
            "Database connection failed. Ensure MongoDB Atlas Network Access allows 0.0.0.0/0.",
        },
        { status: 503 }
      );
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const dbUser = await UserModel.findOne({ email: normalizedEmail });

    if (!dbUser || !dbUser.passwordHash) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(String(password), dbUser.passwordHash);
    if (!passwordMatches) {
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    dbUser.lastLoginAt = new Date();
    await dbUser.save();

    const userPayload = {
      userId: String(dbUser._id),
      uid: dbUser.firebaseUid || String(dbUser._id),
      email: dbUser.email,
      name: dbUser.name,
      displayName: dbUser.name,
      photoURL: dbUser.photoURL || null,
      role: dbUser.role,
      tokenVersion: dbUser.tokenVersion ?? 0,
    };

    const token = issueSessionToken(userPayload);
    const response = NextResponse.json({
      success: true,
      user: userPayload,
    });
    return attachSessionCookie(response, token);
  } catch (error) {
    console.error("Error in POST /api/auth/login:", error);
    const errMsg = error instanceof Error ? error.message : "Failed to log in.";
    return NextResponse.json(
      { success: false, message: errMsg || "Failed to log in." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DiplomaciaRegistrationModel } from "@/models";
import { validateDiplomaciaPayload } from "@/lib/validators";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = validateDiplomaciaPayload(body);

    if (!validation.valid) {
      return NextResponse.json(
        { success: false, message: validation.message },
        { status: 400 }
      );
    }

    const normalizedStudentEmail = validation.normalizedEmail!;
    const {
      fullName,
      waNumber,
      levelInBsDegree,
      availabilityConfirmation,
      comments,
    } = body;

    await connectDB();

    const existingRegistration = await DiplomaciaRegistrationModel.findOne({
      studentEmail: normalizedStudentEmail,
    }).lean();

    if (existingRegistration) {
      return NextResponse.json(
        { success: false, message: "Student Email already exists." },
        { status: 409 }
      );
    }

    const inserted = await DiplomaciaRegistrationModel.create({
      fullName: String(fullName).trim(),
      studentEmail: normalizedStudentEmail,
      waNumber: String(waNumber).trim(),
      levelInBsDegree,
      availabilityConfirmation,
      comments: typeof comments === "string" ? comments.trim() : null,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Diplomacia event registration added successfully.",
        data: [inserted.toJSON()],
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const mongoErr = error as { code?: number };
    if (mongoErr?.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message:
            "studentEmail already exists. Duplicate registrations are not allowed.",
        },
        { status: 409 }
      );
    }

    console.error("Error adding diplomacia event registration:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Failed to add diplomacia event registration.",
      },
      { status: 500 }
    );
  }
}

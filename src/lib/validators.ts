import type { DegreeLevel } from "@/models";

const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const diplomaciaEmailDomainRegex =
  /^[A-Za-z0-9._%+-]+@(es|ds)\.study\.iitm\.ac\.in$/i;
const waNumberRegex = /^[0-9]{10}$/;
const allowedLevels: DegreeLevel[] = ["foundation", "diploma", "B.Sc", "B.S"];

export function validateDiplomaciaPayload(body: Record<string, unknown>): {
  valid: boolean;
  message?: string;
  normalizedEmail?: string;
} {
  const {
    fullName,
    studentEmail,
    waNumber,
    levelInBsDegree,
    availabilityConfirmation,
  } = body;

  const normalizedStudentEmail =
    typeof studentEmail === "string" ? studentEmail.trim().toLowerCase() : "";

  if (
    !fullName ||
    !normalizedStudentEmail ||
    !waNumber ||
    !levelInBsDegree ||
    typeof availabilityConfirmation !== "boolean"
  ) {
    return { valid: false, message: "Missing required fields." };
  }

  if (!emailRegex.test(normalizedStudentEmail)) {
    return {
      valid: false,
      message: "Student Email must be a valid email address.",
    };
  }

  if (!diplomaciaEmailDomainRegex.test(normalizedStudentEmail)) {
    return { valid: false, message: "Use your student email only." };
  }

  if (!waNumberRegex.test(String(waNumber))) {
    return {
      valid: false,
      message: "WhatsApp Number must be exactly 10 digits and numbers only.",
    };
  }

  if (!allowedLevels.includes(levelInBsDegree as DegreeLevel)) {
    return {
      valid: false,
      message:
        "Level in BS Degree must be one of: foundation, diploma, B.Sc, B.S.",
    };
  }

  return { valid: true, normalizedEmail: normalizedStudentEmail };
}

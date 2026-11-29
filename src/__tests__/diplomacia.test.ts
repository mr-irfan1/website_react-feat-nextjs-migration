import { describe, it, expect } from "vitest";
import { validateDiplomaciaPayload } from "@/lib/validators";

describe("Diplomacia Registration Validation", () => {
  const validPayload = {
    fullName: "Aarav Sharma",
    studentEmail: "23f2000111@ds.study.iitm.ac.in",
    waNumber: "9876543210",
    levelInBsDegree: "diploma",
    availabilityConfirmation: true,
    comments: "Looking forward to the event!",
  };

  it("validates a complete and well-formed registration payload", () => {
    const result = validateDiplomaciaPayload(validPayload);
    expect(result.valid).toBe(true);
    expect(result.normalizedEmail).toBe("23f2000111@ds.study.iitm.ac.in");
  });

  it("rejects non-student emails, invalid WhatsApp numbers, and invalid degree levels", () => {
    const nonStudentResult = validateDiplomaciaPayload({
      ...validPayload,
      studentEmail: "user@gmail.com",
    });
    expect(nonStudentResult.valid).toBe(false);
    expect(nonStudentResult.message).toBe("Use your student email only.");

    const badPhoneResult = validateDiplomaciaPayload({
      ...validPayload,
      waNumber: "12345",
    });
    expect(badPhoneResult.valid).toBe(false);
    expect(badPhoneResult.message).toContain("10 digits");

    const badLevelResult = validateDiplomaciaPayload({
      ...validPayload,
      levelInBsDegree: "masters",
    });
    expect(badLevelResult.valid).toBe(false);
    expect(badLevelResult.message).toContain("Level in BS Degree");
  });
});

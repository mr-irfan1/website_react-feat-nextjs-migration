import { describe, it, expect } from "vitest";
import { NextRequest } from "next/server";
import {
  isAllowedIITMEmail,
  isAdminRole,
  issueSessionToken,
  getSessionFromRequest,
  requireRoleSession,
  verifyFirebaseIdToken,
  isSessionTokenVersionValid,
  COOKIE_NAME,
} from "@/lib/auth";

describe("Unified Auth & RBAC Utilities", () => {
  describe("isAllowedIITMEmail", () => {
    it("allows valid IITM student domain emails", () => {
      expect(isAllowedIITMEmail("23f2000123@ds.study.iitm.ac.in")).toBe(true);
      expect(isAllowedIITMEmail("student@study.iitm.ac.in")).toBe(true);
      expect(isAllowedIITMEmail("24f1000999@es.study.iitm.ac.in")).toBe(true);
      expect(isAllowedIITMEmail("STUDENT@DS.STUDY.IITM.AC.IN")).toBe(true);
    });

    it("rejects non-IITM emails and invalid strings", () => {
      expect(isAllowedIITMEmail("user@gmail.com")).toBe(false);
      expect(isAllowedIITMEmail("admin@rasor.iitm.ac.in")).toBe(false);
      expect(isAllowedIITMEmail("fake@study.iitm.ac.in.evil.com")).toBe(false);
      expect(isAllowedIITMEmail("")).toBe(false);
      expect(isAllowedIITMEmail(null)).toBe(false);
      expect(isAllowedIITMEmail(undefined)).toBe(false);
    });
  });

  describe("isAdminRole", () => {
    it("identifies administrative roles accurately", () => {
      expect(isAdminRole("master_admin")).toBe(true);
      expect(isAdminRole("webops")).toBe(true);
      expect(isAdminRole("rnd")).toBe(true);
      expect(isAdminRole("pr")).toBe(true);
    });

    it("returns false for student or unknown roles", () => {
      expect(isAdminRole("student")).toBe(false);
      expect(isAdminRole("guest")).toBe(false);
      expect(isAdminRole(null)).toBe(false);
      expect(isAdminRole(undefined)).toBe(false);
    });
  });

  describe("Session JWT issuance & request verification", () => {
    const sampleUser = {
      userId: "user-123",
      uid: "user-123",
      email: "rnd@rasor.iitm.ac.in",
      name: "R&D Lead",
      role: "rnd" as const,
      tokenVersion: 1,
    };

    it("issues a valid JWT and extracts session with tokenVersion from Authorization Bearer header", () => {
      const token = issueSessionToken(sampleUser);
      expect(typeof token).toBe("string");

      const req = new NextRequest("http://localhost:3000/api/blogs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const session = getSessionFromRequest(req);
      expect(session).not.toBeNull();
      expect(session?.uid).toBe(sampleUser.uid);
      expect(session?.email).toBe(sampleUser.email);
      expect(session?.role).toBe("rnd");
      expect(session?.tokenVersion).toBe(1);
    });

    it("extracts session from rasor_session_token cookie", () => {
      const token = issueSessionToken(sampleUser);
      const req = new NextRequest("http://localhost:3000/api/auth/me", {
        headers: {
          Cookie: `${COOKIE_NAME}=${token}`,
        },
      });

      const session = getSessionFromRequest(req);
      expect(session).not.toBeNull();
      expect(session?.email).toBe(sampleUser.email);
      expect(session?.role).toBe("rnd");
      expect(session?.tokenVersion).toBe(1);
    });

    it("defaults tokenVersion to 0 when omitted", () => {
      const userWithoutVersion = {
        userId: "user-999",
        uid: "user-999",
        email: "test@study.iitm.ac.in",
        name: "Test User",
        role: "student" as const,
      };
      const token = issueSessionToken(userWithoutVersion);
      const req = new NextRequest("http://localhost:3000/api/auth/me", {
        headers: {
          Cookie: `${COOKIE_NAME}=${token}`,
        },
      });

      const session = getSessionFromRequest(req);
      expect(session?.tokenVersion).toBe(0);
    });

    it("returns null for missing or tampered tokens", () => {
      const emptyReq = new NextRequest("http://localhost:3000/api/auth/me");
      expect(getSessionFromRequest(emptyReq)).toBeNull();

      const badReq = new NextRequest("http://localhost:3000/api/auth/me", {
        headers: {
          Authorization: "Bearer invalid.jwt.token",
        },
      });
      expect(getSessionFromRequest(badReq)).toBeNull();
    });

    it("enforces role-based access control in requireRoleSession", () => {
      const rndToken = issueSessionToken(sampleUser);
      const rndReq = new NextRequest("http://localhost:3000/api/events", {
        headers: { Authorization: `Bearer ${rndToken}` },
      });

      // R&D is allowed on R&D endpoints
      const allowedCheck = requireRoleSession(rndReq, "rnd");
      expect(allowedCheck.user).toBeDefined();
      expect(allowedCheck.error).toBeUndefined();

      // R&D is rejected on PR-only endpoints
      const deniedCheck = requireRoleSession(rndReq, "pr");
      expect(deniedCheck.error).toBeDefined();

      // master_admin and webops bypass specific role restrictions
      const masterToken = issueSessionToken({
        ...sampleUser,
        role: "master_admin",
      });
      const masterReq = new NextRequest("http://localhost:3000/api/events", {
        headers: { Authorization: `Bearer ${masterToken}` },
      });
      const masterCheck = requireRoleSession(masterReq, "pr");
      expect(masterCheck.user).toBeDefined();
    });

    it("handles isSessionTokenVersionValid gracefully", async () => {
      const isValid = await isSessionTokenVersionValid({
        userId: "mock-id",
        uid: "mock-uid",
        email: "mock@study.iitm.ac.in",
        name: "Mock",
        displayName: "Mock",
        photoURL: null,
        role: "student",
        tokenVersion: 0,
      });
      expect(typeof isValid).toBe("boolean");
    });
  });

  describe("Cryptographic Firebase ID Token Verification", () => {
    it("rejects forged or unsigned tokens without allowing bypass", async () => {
      // Craft a forged token payload claiming to be an IITM student
      const fakePayload = Buffer.from(
        JSON.stringify({
          email: "23f2000999@study.iitm.ac.in",
          user_id: "fake-attacker-uid",
          exp: Math.floor(Date.now() / 1000) + 3600,
        })
      ).toString("base64url");
      const forgedToken = `fakeheader.${fakePayload}.fakesignature`;

      // Must strictly reject forged/unverified tokens
      const result = await verifyFirebaseIdToken(forgedToken);
      expect(result).toBeNull();
    });

    it("rejects empty or malformed tokens", async () => {
      expect(await verifyFirebaseIdToken("")).toBeNull();
      expect(await verifyFirebaseIdToken("not.a.token")).toBeNull();
    });
  });
});

import { describe, it, expect } from "vitest";
import { toDrivePreviewUrl, isDirectPdf } from "@/lib/drive";

const ID = "1tbtLjsIbjGy4IBtw6PcKTuwP6WTqHL0o";
const PREVIEW = `https://drive.google.com/file/d/${ID}/preview`;

describe("drive helpers", () => {
  it.each([
    `https://drive.google.com/file/d/${ID}/view?usp=drive_link`,
    `https://drive.google.com/file/u/0/d/${ID}/view`,
    `https://drive.google.com/open?id=${ID}`,
    `https://drive.google.com/uc?export=download&id=${ID}`,
  ])("converts %s", (url) => expect(toDrivePreviewUrl(url)).toBe(PREVIEW));

  it("rejects non-drive links", () => {
    expect(toDrivePreviewUrl("https://example.com/a.pdf")).toBeNull();
    expect(toDrivePreviewUrl("")).toBeNull();
  });
  it("detects direct pdfs", () => {
    expect(isDirectPdf("https://example.com/a.pdf?x=1")).toBe(true);
    expect(isDirectPdf("https://example.com/a")).toBe(false);
  });
});

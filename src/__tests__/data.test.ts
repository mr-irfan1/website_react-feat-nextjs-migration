import { describe, it, expect } from "vitest";
import { BlogsData } from "@/data/blogsData";
import { publicationsData } from "@/data/publicationsData";
import { eventData } from "@/data/eventdata";
import { splEventData } from "@/data/splEventData";

describe("Static Dataset Integrity", () => {
  it("ensures BlogsData entries have valid IDs, titles, and string image paths", () => {
    expect(Array.isArray(BlogsData)).toBe(true);
    expect(BlogsData.length).toBeGreaterThan(0);

    for (const blog of BlogsData) {
      expect(blog.id).toBeDefined();
      expect(typeof blog.title).toBe("string");
      expect(blog.title.length).toBeGreaterThan(0);
      expect(typeof blog.image).toBe("string");
    }
  });

  it("ensures publicationsData entries have unique IDs and required fields", () => {
    expect(Array.isArray(publicationsData)).toBe(true);
    expect(publicationsData.length).toBeGreaterThan(0);

    const ids = new Set(publicationsData.map((p) => p.id));
    expect(ids.size).toBe(publicationsData.length);

    for (const pub of publicationsData) {
      expect(typeof pub.title).toBe("string");
      expect(typeof pub.authors).toBe("string");
    }
  });

  it("ensures eventData and splEventData entries have normalized string images", () => {
    const eventKeys = Object.keys(eventData);
    expect(eventKeys.length).toBeGreaterThan(0);
    for (const key of eventKeys) {
      const ev = (eventData as Record<string, any>)[key];
      expect(typeof ev.title).toBe("string");
      expect(typeof ev.imgSrc).toBe("string");
      expect(Array.isArray(ev.cards)).toBe(true);
    }

    const splKeys = Object.keys(splEventData);
    expect(splKeys.length).toBeGreaterThan(0);
    for (const key of splKeys) {
      const sev = (splEventData as Record<string, any>)[key];
      expect(typeof sev.title).toBe("string");
      expect(typeof sev.imgSrc).toBe("string");
    }
  });
});

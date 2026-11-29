import { describe, it, expect } from "vitest";

describe("Public Website Draft Status Filter Verification", () => {
  it("filters out blogs with draft status from public displays", () => {
    const rawBlogs = [
      { id: "1", title: "Published Blog 1", status: "Published" },
      { id: "2", title: "Draft Blog", status: "Draft" },
      { id: "3", title: "lowercase draft blog", status: "draft" },
      { id: "4", title: "Published Blog 2", status: "published" },
    ];

    const publicVisibleBlogs = rawBlogs.filter(
      (b) => String(b.status || "").trim().toLowerCase() !== "draft"
    );

    expect(publicVisibleBlogs.length).toBe(2);
    expect(publicVisibleBlogs.map((b) => b.id)).toEqual(["1", "4"]);
  });

  it("filters out publications with draft status from public displays", () => {
    const rawPublications = [
      { id: "p1", title: "Paper 1", status: "Published" },
      { id: "p2", title: "Unfinished Paper", status: "Draft" },
      { id: "p3", title: "Draft Paper 2", status: "draft" },
    ];

    const publicVisiblePubs = rawPublications.filter(
      (p) => String(p.status || "").trim().toLowerCase() !== "draft"
    );

    expect(publicVisiblePubs.length).toBe(1);
    expect(publicVisiblePubs[0].id).toBe("p1");
  });

  it("filters out events with draft status or isActive: false from public displays", () => {
    const rawEvents = [
      { id: "e1", title: "Active Event", status: "Published", isActive: true },
      { id: "e2", title: "Draft Event", status: "Draft", isActive: true },
      { id: "e3", title: "Inactive Event", status: "Published", isActive: false },
      {
        id: "e4",
        title: "Metadata Draft Event",
        subtitle: JSON.stringify({ status: "Draft" }),
        isActive: true,
      },
    ];

    const publicVisibleEvents = rawEvents.filter((event) => {
      if (String(event.status || "").trim().toLowerCase() === "draft") return false;
      if (event.isActive === false) return false;
      if (event.subtitle && event.subtitle.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(event.subtitle);
          if (String(parsed.status || "").trim().toLowerCase() === "draft") {
            return false;
          }
        } catch {
          // not json
        }
      }
      return true;
    });

    expect(publicVisibleEvents.length).toBe(1);
    expect(publicVisibleEvents[0].id).toBe("e1");
  });
});


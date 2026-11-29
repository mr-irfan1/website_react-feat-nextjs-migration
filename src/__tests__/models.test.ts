import { describe, it, expect } from "vitest";
import {
  UserModel,
  BlogModel,
  BlogCommentModel,
  PublicationModel,
  EventModel,
  AnnouncementModel,
} from "@/models";

describe("Mongoose Models & Serialization Transforms", () => {
  it("strips passwordHash and maps userId in UserModel.toJSON()", () => {
    const user = new UserModel({
      email: "webops@rasor.iitm.ac.in",
      name: "WebOps Admin",
      role: "webops",
      passwordHash: "secret-bcrypt-hash",
    });

    const json = user.toJSON() as Record<string, any>;
    expect(json.userId).toBeDefined();
    expect(json.passwordHash).toBeUndefined();
    expect(json.role).toBe("webops");
  });

  it("exposes blogId in BlogModel.toJSON()", () => {
    const blog = new BlogModel({
      title: "Quantum Computing Overview",
      authorName: "RaSoR R&D",
      content: "# Introduction",
      status: "Published",
    });

    const json = blog.toJSON() as Record<string, any>;
    expect(json.blogId).toBeDefined();
    expect(json.title).toBe("Quantum Computing Overview");
  });

  it("exposes id and nested reply serialization in BlogCommentModel.toJSON()", () => {
    const comment = new BlogCommentModel({
      blogId: "1",
      text: "Great research article!",
      authorId: "uid-1",
      authorName: "Student",
      likes: ["uid-2"],
      replies: [
        {
          text: "Thank you!",
          authorId: "uid-2",
          authorName: "Author",
        },
      ],
    });

    const json = comment.toJSON() as Record<string, any>;
    expect(json.id).toBeDefined();
    expect(json.likes).toContain("uid-2");
    expect(json.replies).toHaveLength(1);
    expect(json.replies[0].id).toBeDefined();
  });

  it("exposes publicationId, eventId, and announcementId on respective models", () => {
    const pub = new PublicationModel({
      title: "Algorithmic Cybersecurity",
      authors: "John Doe",
      fileUrl: "https://drive.google.com/file/d/123/view",
    }).toJSON() as Record<string, any>;
    expect(pub.publicationId).toBeDefined();

    const ev = new EventModel({
      title: "Beyond Undergrad",
      subtitle: "Podcast",
    }).toJSON() as Record<string, any>;
    expect(ev.eventId).toBeDefined();

    const ann = new AnnouncementModel({
      announcementTitle: "New Research Cohort",
      announcementDescription: "Applications are now open",
      announcementLink: "https://rasor.iitm.ac.in",
    }).toJSON() as Record<string, any>;
    expect(ann.announcementId).toBeDefined();
  });
});

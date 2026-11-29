import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import {
  BlogModel,
  EventModel,
  PublicationModel,
  AnnouncementModel,
  UserModel,
} from "@/models";

export interface AdminCounts {
  blogs: number;
  publications: number;
  events: number;
}

export async function getAdminOverviewCounts(): Promise<AdminCounts> {
  try {
    await connectDB();
    const [blogs, publications, events] = await Promise.all([
      BlogModel.countDocuments(),
      PublicationModel.countDocuments(),
      EventModel.countDocuments(),
    ]);
    return { blogs, publications, events };
  } catch (error) {
    console.warn("Failed to fetch admin overview counts server-side:", error);
    return { blogs: 0, publications: 0, events: 0 };
  }
}

export async function getAdminBlogs() {
  try {
    await connectDB();
    const blogs = await BlogModel.find()
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    return blogs.map((doc) => {
      const b = doc as Record<string, any>;
      return {
        _id: String(b._id),
        blogId: String(b.blogId || b._id),
        title: String(b.title || ""),
        coverImageUrl: String(b.coverImageUrl || ""),
        content: String(b.content || ""),
        linkedinUrl: b.linkedinUrl ? String(b.linkedinUrl) : null,
        organizationName: String(
          b.organizationName || "Ramanujan Society of Research IITM"
        ),
        category: String(b.category || "Computer Science"),
        status: (() => {
          if (b.organizationName) {
            try {
              const p = JSON.parse(b.organizationName);
              if (p.status) return String(p.status);
            } catch {}
          }
          return String(b.status || "Published");
        })(),
        authorName: String(b.authorName || ""),
        description: String(b.description || ""),
        source: b.source || "native",
        publishedAt: b.publishedAt ? new Date(b.publishedAt).toISOString() : null,
        createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : null,
        updatedAt: b.updatedAt ? new Date(b.updatedAt).toISOString() : null,
      };
    });
  } catch (error) {
    console.warn("Failed to fetch admin blogs server-side:", error);
    return [];
  }
}

export async function getAdminEvents() {
  try {
    await connectDB();
    const events = await EventModel.find()
      .sort({ startTime: -1, createdAt: -1 })
      .lean();

    return events.map((doc) => {
      const e = doc as Record<string, any>;
      return {
        _id: String(e._id),
        eventId: String(e.eventId || e._id),
        title: String(e.title || ""),
        subtitle: String(e.subtitle || ""),
        description: String(e.description || ""),
        imageUrl: String(e.imageUrl || ""),
        link: String(e.link || ""),
        isActive: Boolean(e.isActive),
        startTime: e.startTime ? new Date(e.startTime).toISOString() : null,
        endTime: e.endTime ? new Date(e.endTime).toISOString() : null,
        createdAt: e.createdAt ? new Date(e.createdAt).toISOString() : null,
        updatedAt: e.updatedAt ? new Date(e.updatedAt).toISOString() : null,
      };
    });
  } catch (error) {
    console.warn("Failed to fetch admin events server-side:", error);
    return [];
  }
}

export async function getAdminPublications() {
  try {
    await connectDB();
    const pubs = await PublicationModel.find()
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    return pubs.map((doc) => {
      const p = doc as Record<string, any>;
      return {
        _id: String(p._id),
        publicationId: String(p.publicationId || p._id),
        title: String(p.title || ""),
        shortTitle: String(p.shortTitle || ""),
        description: String(p.description || ""),
        authors: String(p.authors || ""),
        editor: String(p.editor || ""),
        fileUrl: String(p.fileUrl || ""),
        coverImageUrl: String(p.coverImageUrl || ""),
        publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
        createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
        updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : null,
      };
    });
  } catch (error) {
    console.warn("Failed to fetch admin publications server-side:", error);
    return [];
  }
}

export async function getAdminBlogById(blogId: string) {
  try {
    if (!blogId || blogId === "new") return null;
    await connectDB();

    const query = mongoose.isValidObjectId(blogId)
      ? { $or: [{ _id: blogId }, { blogId }] }
      : { blogId };

    const doc = await BlogModel.findOne(query).lean();
    if (!doc) return null;

    const blog = doc as Record<string, any>;
    return {
      _id: String(blog._id),
      blogId: String(blog.blogId || blog._id),
      title: String(blog.title || ""),
      coverImageUrl: String(blog.coverImageUrl || ""),
      content: String(blog.content || ""),
      linkedinUrl: blog.linkedinUrl ? String(blog.linkedinUrl) : null,
      organizationName: String(
        blog.organizationName || "Ramanujan Society of Research IITM"
      ),
      category: String(blog.category || "Computer Science"),
      status: String(blog.status || "Published"),
      authorName: String(blog.authorName || ""),
      description: String(blog.description || ""),
      source: blog.source || "native",
      publishedAt: blog.publishedAt
        ? new Date(blog.publishedAt).toISOString()
        : null,
      createdAt: blog.createdAt ? new Date(blog.createdAt).toISOString() : null,
      updatedAt: blog.updatedAt ? new Date(blog.updatedAt).toISOString() : null,
    };
  } catch (error) {
    console.warn(`Failed to fetch blog ${blogId} server-side:`, error);
    return null;
  }
}

export async function getAdminAnnouncements() {
  try {
    await connectDB();
    const announcements = await AnnouncementModel.find()
      .sort({ addedAt: -1 })
      .lean();

    return announcements.map((doc) => {
      const a = doc as Record<string, any>;
      return {
        _id: String(a._id),
        announcementId: String(a.announcementId || a._id),
        announcementTitle: String(a.announcementTitle || ""),
        announcementDescription: String(a.announcementDescription || ""),
        announcementLink: String(a.announcementLink || ""),
        addedAt: a.addedAt ? new Date(a.addedAt).toISOString() : null,
        updatedAt: a.updatedAt ? new Date(a.updatedAt).toISOString() : null,
      };
    });
  } catch (error) {
    console.warn("Failed to fetch admin announcements server-side:", error);
    return [];
  }
}

export async function getAdminTeamMembers() {
  try {
    await connectDB();
    let members = await UserModel.find({
      role: { $in: ["master_admin", "rnd", "pr", "webops"] },
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();

    if (members.length === 0) {
      members = await UserModel.find()
        .sort({ updatedAt: -1, createdAt: -1 })
        .limit(10)
        .lean();
    }

    return members.map((doc) => {
      const m = doc as Record<string, any>;
      return {
        userId: String(m._id),
        _id: String(m._id),
        name: String(m.name || "Admin"),
        email: String(m.email || ""),
        role: String(m.role || "Admin"),
        photoURL: m.photoURL || null,
        createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : null,
        updatedAt: m.updatedAt ? new Date(m.updatedAt).toISOString() : null,
      };
    });
  } catch (error) {
    console.warn("Failed to fetch admin team members server-side:", error);
    return [];
  }
}

export async function getAdminDashboardData() {
  const [counts, blogs, events, publications, announcements, teamMembers] =
    await Promise.all([
      getAdminOverviewCounts(),
      getAdminBlogs(),
      getAdminEvents(),
      getAdminPublications(),
      getAdminAnnouncements(),
      getAdminTeamMembers(),
    ]);

  return {
    counts,
    blogs,
    events,
    publications,
    announcements,
    teamMembers,
  };
}

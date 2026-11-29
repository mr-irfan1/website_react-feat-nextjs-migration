"use server";

import { revalidatePath } from "next/cache";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { BlogModel, EventModel, PublicationModel } from "@/models";
import { getServerSession } from "@/lib/auth";

type ActionResponse<T = any> =
  | { success: true; data: T; message?: string }
  | { success: false; message: string; data?: never };

function serializeBlog(doc: any) {
  if (!doc) return null;
  const b = doc.toJSON ? doc.toJSON() : doc;
  return {
    ...b,
    _id: String(b._id),
    blogId: String(b.blogId || b._id),
    publishedAt: b.publishedAt ? new Date(b.publishedAt).toISOString() : null,
    createdAt: b.createdAt ? new Date(b.createdAt).toISOString() : null,
    updatedAt: b.updatedAt ? new Date(b.updatedAt).toISOString() : null,
  };
}

function serializeEvent(doc: any) {
  if (!doc) return null;
  const e = doc.toJSON ? doc.toJSON() : doc;
  return {
    ...e,
    _id: String(e._id),
    eventId: String(e.eventId || e._id),
    startTime: e.startTime ? new Date(e.startTime).toISOString() : null,
    endTime: e.endTime ? new Date(e.endTime).toISOString() : null,
    createdAt: e.createdAt ? new Date(e.createdAt).toISOString() : null,
    updatedAt: e.updatedAt ? new Date(e.updatedAt).toISOString() : null,
  };
}

function serializePublication(doc: any) {
  if (!doc) return null;
  const p = doc.toJSON ? doc.toJSON() : doc;
  return {
    ...p,
    _id: String(p._id),
    publicationId: String(p.publicationId || p._id),
    publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : null,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : null,
    updatedAt: p.updatedAt ? new Date(p.updatedAt).toISOString() : null,
  };
}

async function verifyAdminRole(allowedRoles: string[]): Promise<
  { success: true; user: any } | { success: false; message: string }
> {
  const session = await getServerSession();
  if (!session) {
    return { success: false, message: "Authentication required." };
  }

  const role = session.role;
  if (
    role === "master_admin" ||
    role === "webops" ||
    allowedRoles.includes(role)
  ) {
    return { success: true, user: session };
  }

  return {
    success: false,
    message: "You do not have permission to perform this action.",
  };
}

// ============================================================================
// BLOG ACTIONS
// ============================================================================

export async function createBlogAction(data: {
  title: string;
  source?: "native" | "linkedin";
  coverImageUrl?: string | null;
  content?: string | null;
  linkedinUrl?: string | null;
  organizationName?: string | null;
  category?: string;
  status?: string;
  authorName?: string;
  description?: string;
  publishedAt?: string | Date;
}): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["rnd"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    const {
      title,
      coverImageUrl,
      content,
      linkedinUrl,
      organizationName,
      category,
      status,
      authorName,
      description,
      source = "native",
      publishedAt,
    } = data;

    if (!title || !title.trim()) {
      return { success: false, message: "Title is required." };
    }
    if (source === "linkedin" && !linkedinUrl) {
      return {
        success: false,
        message: "linkedinUrl is required for LinkedIn blogs.",
      };
    }

    await connectDB();
    let resolvedStatus = status;
    if (organizationName) {
      try {
        const parsed = JSON.parse(organizationName);
        if (parsed.status && !resolvedStatus) resolvedStatus = parsed.status;
      } catch {}
    }

    const created = await BlogModel.create({
      title: String(title).trim(),
      coverImageUrl: coverImageUrl || null,
      content: content || "",
      linkedinUrl: linkedinUrl || null,
      organizationName:
        organizationName || "Ramanujan Society of Research IITM",
      category: category || "Computer Science",
      status: resolvedStatus || "Published",
      authorName: authorName || auth.user.name,
      description: description || "",
      source,
      authorId: auth.user.userId,
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
    });

    revalidatePath("/admin/blogs");
    revalidatePath("/admin");
    revalidatePath("/blog");

    return {
      success: true,
      data: serializeBlog(created),
      message: "Blog created successfully.",
    };
  } catch (error: any) {
    console.error("Error in createBlogAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to create blog.",
    };
  }
}

export async function updateBlogAction(
  blogId: string,
  data: Partial<{
    title: string;
    coverImageUrl: string | null;
    content: string | null;
    linkedinUrl: string | null;
    organizationName: string | null;
    category: string;
    status: string;
    authorName: string;
    description: string;
    source: "native" | "linkedin";
    publishedAt: string | Date;
  }>
): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["rnd"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    await connectDB();

    const updateFields: Record<string, unknown> = {};
    if (data.title !== undefined) updateFields.title = String(data.title).trim();
    if (data.coverImageUrl !== undefined)
      updateFields.coverImageUrl = data.coverImageUrl;
    if (data.content !== undefined) updateFields.content = data.content;
    if (data.linkedinUrl !== undefined)
      updateFields.linkedinUrl = data.linkedinUrl;
    if (data.organizationName !== undefined) {
      updateFields.organizationName = data.organizationName;
      if (data.status === undefined && data.organizationName) {
        try {
          const parsed = JSON.parse(data.organizationName);
          if (parsed.status) updateFields.status = parsed.status;
        } catch {}
      }
    }
    if (data.category !== undefined) updateFields.category = data.category;
    if (data.status !== undefined) updateFields.status = data.status;
    if (data.authorName !== undefined) updateFields.authorName = data.authorName;
    if (data.description !== undefined)
      updateFields.description = data.description;
    if (data.source !== undefined) updateFields.source = data.source;
    if (data.publishedAt !== undefined)
      updateFields.publishedAt = new Date(data.publishedAt);

    const query = mongoose.isValidObjectId(blogId)
      ? { $or: [{ _id: blogId }, { blogId }] }
      : { blogId };

    const updated = await BlogModel.findOneAndUpdate(query, updateFields, {
      new: true,
    });

    if (!updated) {
      return { success: false, message: "Blog not found." };
    }

    revalidatePath("/admin/blogs");
    revalidatePath(`/admin/blogs/editor/${blogId}`);
    revalidatePath("/admin");
    revalidatePath("/blog");
    revalidatePath(`/blog/${blogId}`);

    return {
      success: true,
      data: serializeBlog(updated),
      message: "Blog updated successfully.",
    };
  } catch (error: any) {
    console.error("Error in updateBlogAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to update blog.",
    };
  }
}

export async function deleteBlogAction(blogId: string): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["rnd"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    await connectDB();
    const query = mongoose.isValidObjectId(blogId)
      ? { $or: [{ _id: blogId }, { blogId }] }
      : { blogId };

    const deleted = await BlogModel.findOneAndDelete(query);
    if (!deleted) {
      return { success: false, message: "Blog not found." };
    }

    revalidatePath("/admin/blogs");
    revalidatePath("/admin");
    revalidatePath("/blog");

    return {
      success: true,
      data: serializeBlog(deleted),
      message: "Blog deleted successfully.",
    };
  } catch (error: any) {
    console.error("Error in deleteBlogAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to delete blog.",
    };
  }
}

// ============================================================================
// PUBLICATION ACTIONS
// ============================================================================

export async function createPublicationAction(data: {
  title: string;
  fileUrl: string;
  shortTitle?: string;
  description?: string;
  authors?: string;
  editor?: string;
  coverImageUrl?: string;
  status?: string;
  publishedAt?: string | Date;
}): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["rnd"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    const {
      title,
      fileUrl,
      shortTitle,
      description,
      authors,
      editor,
      coverImageUrl,
      status,
      publishedAt,
    } = data;

    if (!title || !title.trim() || !fileUrl || !fileUrl.trim()) {
      return {
        success: false,
        message: "Title and file link are required.",
      };
    }

    await connectDB();
    const created = await PublicationModel.create({
      title: String(title).trim(),
      fileUrl: String(fileUrl).trim(),
      shortTitle: shortTitle || null,
      description: description || null,
      authors: authors || null,
      editor: editor || null,
      coverImageUrl: coverImageUrl || null,
      status: status || "Published",
      authorId: auth.user.userId,
      publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
    });

    revalidatePath("/admin/publications");
    revalidatePath("/admin");
    revalidatePath("/publications");

    return {
      success: true,
      data: serializePublication(created),
      message: "Publication created successfully.",
    };
  } catch (error: any) {
    console.error("Error in createPublicationAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to create publication.",
    };
  }
}

export async function updatePublicationAction(
  publicationId: string,
  data: Partial<{
    title: string;
    shortTitle: string;
    description: string;
    authors: string;
    editor: string;
    fileUrl: string;
    coverImageUrl: string;
    status: string;
    publishedAt: string | Date;
  }>
): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["rnd"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    await connectDB();

    const updateFields: Record<string, unknown> = {};
    if (data.title !== undefined) updateFields.title = String(data.title).trim();
    if (data.shortTitle !== undefined) updateFields.shortTitle = data.shortTitle;
    if (data.description !== undefined)
      updateFields.description = data.description;
    if (data.authors !== undefined) updateFields.authors = data.authors;
    if (data.editor !== undefined) updateFields.editor = data.editor;
    if (data.fileUrl !== undefined)
      updateFields.fileUrl = String(data.fileUrl).trim();
    if (data.coverImageUrl !== undefined)
      updateFields.coverImageUrl = data.coverImageUrl;
    if (data.publishedAt !== undefined)
      updateFields.publishedAt = new Date(data.publishedAt);

    const query = mongoose.isValidObjectId(publicationId)
      ? { $or: [{ _id: publicationId }, { publicationId }] }
      : { publicationId };

    const updated = await PublicationModel.findOneAndUpdate(
      query,
      updateFields,
      { new: true }
    );

    if (!updated) {
      return { success: false, message: "Publication not found." };
    }

    revalidatePath("/admin/publications");
    revalidatePath("/admin");
    revalidatePath("/publications");

    return {
      success: true,
      data: serializePublication(updated),
      message: "Publication updated successfully.",
    };
  } catch (error: any) {
    console.error("Error in updatePublicationAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to update publication.",
    };
  }
}

export async function deletePublicationAction(
  publicationId: string
): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["rnd"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    await connectDB();
    const query = mongoose.isValidObjectId(publicationId)
      ? { $or: [{ _id: publicationId }, { publicationId }] }
      : { publicationId };

    const deleted = await PublicationModel.findOneAndDelete(query);
    if (!deleted) {
      return { success: false, message: "Publication not found." };
    }

    revalidatePath("/admin/publications");
    revalidatePath("/admin");
    revalidatePath("/publications");

    return {
      success: true,
      data: serializePublication(deleted),
      message: "Publication deleted successfully.",
    };
  } catch (error: any) {
    console.error("Error in deletePublicationAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to delete publication.",
    };
  }
}

// ============================================================================
// EVENT ACTIONS
// ============================================================================

export async function createEventAction(data: {
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  link?: string;
  isActive?: boolean;
  status?: string;
  startTime?: string | Date | null;
  endTime?: string | Date | null;
}): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["pr"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    const {
      title,
      subtitle,
      description,
      imageUrl,
      link,
      isActive = true,
      status,
      startTime,
      endTime,
    } = data;

    if (!title || !title.trim()) {
      return { success: false, message: "Event title is required." };
    }

    await connectDB();
    const created = await EventModel.create({
      title: String(title).trim(),
      subtitle: subtitle || "",
      description: description || "",
      imageUrl: imageUrl || "",
      link: link || "",
      status: status || (isActive ? "Published" : "Draft"),
      isActive: Boolean(isActive),
      startTime: startTime ? new Date(startTime) : null,
      endTime: endTime ? new Date(endTime) : null,
    });

    revalidatePath("/admin/events");
    revalidatePath("/admin");
    revalidatePath("/events");

    return {
      success: true,
      data: serializeEvent(created),
      message: "Event created successfully.",
    };
  } catch (error: any) {
    console.error("Error in createEventAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to create event.",
    };
  }
}

export async function updateEventAction(
  eventId: string,
  data: Partial<{
    title: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    link: string;
    isActive: boolean;
    status: string;
    startTime: string | Date | null;
    endTime: string | Date | null;
  }>
): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["pr"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    await connectDB();

    const updateFields: Record<string, unknown> = {};
    if (data.title !== undefined) updateFields.title = String(data.title).trim();
    if (data.subtitle !== undefined) updateFields.subtitle = data.subtitle;
    if (data.description !== undefined)
      updateFields.description = data.description;
    if (data.imageUrl !== undefined) updateFields.imageUrl = data.imageUrl;
    if (data.link !== undefined) updateFields.link = data.link;
    if (data.isActive !== undefined)
      updateFields.isActive = Boolean(data.isActive);
    if (data.status !== undefined)
      updateFields.status = data.status;
    if (data.startTime !== undefined)
      updateFields.startTime = data.startTime ? new Date(data.startTime) : null;
    if (data.endTime !== undefined)
      updateFields.endTime = data.endTime ? new Date(data.endTime) : null;

    const query = mongoose.isValidObjectId(eventId)
      ? { $or: [{ _id: eventId }, { eventId }] }
      : { eventId };

    const updated = await EventModel.findOneAndUpdate(query, updateFields, {
      new: true,
    });

    if (!updated) {
      return { success: false, message: "Event not found." };
    }

    revalidatePath("/admin/events");
    revalidatePath("/admin");
    revalidatePath("/events");

    return {
      success: true,
      data: serializeEvent(updated),
      message: "Event updated successfully.",
    };
  } catch (error: any) {
    console.error("Error in updateEventAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to update event.",
    };
  }
}

export async function deleteEventAction(eventId: string): Promise<ActionResponse> {
  const auth = await verifyAdminRole(["pr"]);
  if (!auth.success) return { success: false, message: auth.message };

  try {
    await connectDB();
    const query = mongoose.isValidObjectId(eventId)
      ? { $or: [{ _id: eventId }, { eventId }] }
      : { eventId };

    const deleted = await EventModel.findOneAndDelete(query);
    if (!deleted) {
      return { success: false, message: "Event not found." };
    }

    revalidatePath("/admin/events");
    revalidatePath("/admin");
    revalidatePath("/events");

    return {
      success: true,
      data: serializeEvent(deleted),
      message: "Event deleted successfully.",
    };
  } catch (error: any) {
    console.error("Error in deleteEventAction:", error);
    return {
      success: false,
      message: error?.message || "Failed to delete event.",
    };
  }
}

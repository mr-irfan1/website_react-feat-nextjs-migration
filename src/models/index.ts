import mongoose, { Schema, Document, Model } from "mongoose";

// ==========================================
// 1. User Model (Unified Firebase Auth + Roles)
// ==========================================
export type DefaultUserRole = "student" | "rnd" | "pr" | "webops" | "master_admin";
export type UserRole = DefaultUserRole | (string & {});

export interface IUser extends Document {
  firebaseUid?: string;
  email: string;
  name: string;
  photoURL?: string | null;
  role: UserRole;
  passwordHash?: string | null;
  provider?: string;
  tokenVersion: number;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    firebaseUid: { type: String, index: true, sparse: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    photoURL: { type: String, default: null },
    role: {
      type: String,
      default: "student",
      required: true,
      index: true,
    },
    passwordHash: { type: String, default: null },
    provider: { type: String, default: "google.com" },
    tokenVersion: {
      type: Number,
      default: 0,
      required: true,
    },
    lastLoginAt: { type: Date, default: Date.now },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.userId = String(ret._id);
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

// ==========================================
// 2. Blog Model
// ==========================================
export type BlogSource = "native" | "linkedin";

export interface IBlog extends Document {
  title: string;
  coverImageUrl?: string | null;
  content?: string | null;
  linkedinUrl?: string | null;
  organizationName?: string | null;
  category?: string;
  status?: string;
  authorName?: string;
  description?: string;
  source: BlogSource;
  authorId?: string | null;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const BlogSchema = new Schema<IBlog>(
  {
    title: { type: String, required: true, trim: true },
    coverImageUrl: { type: String, default: null },
    content: { type: String, default: null },
    linkedinUrl: { type: String, default: null },
    organizationName: { type: String, default: "Ramanujan Society of Research IITM" },
    category: { type: String, default: "Computer Science" },
    status: { type: String, default: "Published" },
    authorName: { type: String, default: "RaSoR Team" },
    description: { type: String, default: "" },
    source: {
      type: String,
      enum: ["native", "linkedin"],
      default: "native",
      required: true,
    },
    authorId: { type: String, default: null },
    publishedAt: { type: Date, default: Date.now, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.blogId = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const BlogModel: Model<IBlog> =
  mongoose.models.Blog || mongoose.model<IBlog>("Blog", BlogSchema);

// ==========================================
// 3. Blog Comment & Reply Model (MongoDB)
// ==========================================
export interface IBlogReply {
  _id?: mongoose.Types.ObjectId;
  id?: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string | null;
  text: string;
  createdAt: Date;
}

export interface IBlogComment extends Document {
  blogId: string;
  authorId: string;
  authorName: string;
  authorPhotoURL?: string | null;
  text: string;
  likes: string[]; // array of user UIDs who liked this comment
  replies: IBlogReply[];
  createdAt: Date;
  updatedAt: Date;
}

const BlogReplySchema = new Schema<IBlogReply>(
  {
    authorId: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    authorPhotoURL: { type: String, default: null },
    text: { type: String, required: true, maxlength: 2000, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        return ret;
      },
    },
  }
);

const BlogCommentSchema = new Schema<IBlogComment>(
  {
    blogId: { type: String, required: true, index: true },
    authorId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorPhotoURL: { type: String, default: null },
    text: { type: String, required: true, maxlength: 2000, trim: true },
    likes: { type: [String], default: [] },
    replies: { type: [BlogReplySchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const BlogCommentModel: Model<IBlogComment> =
  mongoose.models.BlogComment ||
  mongoose.model<IBlogComment>("BlogComment", BlogCommentSchema);

// ==========================================
// 4. Publication Model
// ==========================================
export interface IPublication extends Document {
  title: string;
  shortTitle?: string | null;
  description?: string | null;
  authors?: string | null;
  editor?: string | null;
  fileUrl: string;
  coverImageUrl?: string | null;
  status?: string;
  authorId?: string | null;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PublicationSchema = new Schema<IPublication>(
  {
    title: { type: String, required: true, trim: true },
    shortTitle: { type: String, default: null },
    description: { type: String, default: null },
    authors: { type: String, default: null },
    editor: { type: String, default: null },
    fileUrl: { type: String, required: true, trim: true },
    coverImageUrl: { type: String, default: null },
    status: { type: String, default: "Published" },
    authorId: { type: String, default: null },
    publishedAt: { type: Date, default: Date.now, index: true },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.publicationId = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const PublicationModel: Model<IPublication> =
  mongoose.models.Publication ||
  mongoose.model<IPublication>("Publication", PublicationSchema);

// ==========================================
// 5. Event Model
// ==========================================
export interface IEvent extends Document {
  title: string;
  subtitle?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  link?: string | null;
  status?: string;
  isActive: boolean;
  startTime?: Date | null;
  endTime?: Date | null;
  createdBy?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, default: null },
    description: { type: String, default: null },
    imageUrl: { type: String, default: null },
    link: { type: String, default: null },
    status: { type: String, default: "Published" },
    isActive: { type: Boolean, default: true, index: true },
    startTime: { type: Date, default: null, index: true },
    endTime: { type: Date, default: null },
    createdBy: { type: String, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.eventId = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const EventModel: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

// ==========================================
// 6. Announcement Model
// ==========================================
export interface IAnnouncement extends Document {
  announcementTitle: string;
  announcementDescription: string;
  announcementLink: string;
  addedAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    announcementTitle: { type: String, required: true, trim: true },
    announcementDescription: { type: String, required: true },
    announcementLink: { type: String, required: true, trim: true },
    addedAt: { type: Date, default: Date.now },
  },
  {
    timestamps: { createdAt: "addedAt", updatedAt: "updatedAt" },
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.announcementId = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const AnnouncementModel: Model<IAnnouncement> =
  mongoose.models.Announcement ||
  mongoose.model<IAnnouncement>("Announcement", AnnouncementSchema);

// ==========================================
// 7. Diplomacia Registration Model
// ==========================================
export type DegreeLevel = "foundation" | "diploma" | "B.Sc" | "B.S";

export interface IDiplomaciaRegistration extends Document {
  fullName: string;
  studentEmail: string;
  waNumber: string;
  levelInBsDegree: DegreeLevel;
  availabilityConfirmation: boolean;
  fillupTime: Date;
  comments?: string | null;
}

const DiplomaciaRegistrationSchema = new Schema<IDiplomaciaRegistration>(
  {
    fullName: { type: String, required: true, trim: true },
    studentEmail: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^[A-Za-z0-9._%+-]+@(es|ds)\.study\.iitm\.ac\.in$/i,
      index: true,
    },
    waNumber: {
      type: String,
      required: true,
      trim: true,
      match: /^[0-9]{10}$/,
    },
    levelInBsDegree: {
      type: String,
      enum: ["foundation", "diploma", "B.Sc", "B.S"],
      required: true,
    },
    availabilityConfirmation: { type: Boolean, required: true },
    fillupTime: { type: Date, default: Date.now },
    comments: { type: String, default: null },
  },
  {
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, unknown>) => {
        ret.registrationId = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const DiplomaciaRegistrationModel: Model<IDiplomaciaRegistration> =
  mongoose.models.DiplomaciaRegistration ||
  mongoose.model<IDiplomaciaRegistration>(
    "DiplomaciaRegistration",
    DiplomaciaRegistrationSchema
  );

const DRIVE_ID = "([A-Za-z0-9_-]{10,})";

/** Extract a Google Drive/Docs file id from the common share-link shapes. */
export function getDriveFileId(link: string = ""): string | null {
  const url = String(link).trim();
  if (!url) return null;
  const patterns = [
    new RegExp(`/file/d/${DRIVE_ID}`),
    new RegExp(`/file/u/\\d+/d/${DRIVE_ID}`),
    new RegExp(`[?&]id=${DRIVE_ID}`),
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m) return m[1];
  }
  return null;
}

/** Embeddable iframe URL for a Drive file, or null when the link isn't a Drive file. */
export function toDrivePreviewUrl(link: string = ""): string | null {
  if (!/(drive|docs)\.google\.com/.test(link)) return null;
  const id = getDriveFileId(link);
  return id ? `https://drive.google.com/file/d/${id}/preview` : null;
}

/** Direct-download URL for a Drive file. */
export function toDriveDownloadUrl(link: string = ""): string | null {
  const id = getDriveFileId(link);
  return id ? `https://drive.google.com/uc?export=download&id=${id}` : null;
}

/** True for a plain, directly embeddable PDF URL (non-Drive). */
export function isDirectPdf(link: string = ""): boolean {
  return /^https?:\/\/[^?#]+\.pdf(?:[?#].*)?$/i.test(String(link).trim());
}

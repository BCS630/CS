export type StoredDocument = {
  _id: unknown;
  title: string;
  description: string;
  accessLevel: number;
  fileId: unknown;
  filename: string;
  contentType: string;
  size: number;
  uploadedBy: unknown;
  createdAt: Date;
  updatedAt: Date;
};

export type DocumentItem = {
  id: string;
  title: string;
  description: string;
  accessLevel: number;
  filename: string;
  contentType: string;
  size: number;
  uploadedBy: string | null;
  createdAt: string;
};

export function canViewDocument(
  user: { role: "admin" | "user"; accessLevel: number },
  document: { accessLevel: number },
) {
  return user.role === "admin" || user.accessLevel >= document.accessLevel;
}

export function serializeDocument(document: StoredDocument): DocumentItem {
  return {
    id: String(document._id),
    title: document.title,
    description: document.description,
    accessLevel: document.accessLevel,
    filename: document.filename,
    contentType: document.contentType,
    size: document.size,
    uploadedBy: document.uploadedBy ? String(document.uploadedBy) : null,
    createdAt: document.createdAt.toISOString(),
  };
}

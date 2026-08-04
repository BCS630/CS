import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { getStoredUserFromRequest } from "@/lib/auth";
import { canViewDocument } from "@/lib/documents";
import { getCollections, getPdfBucket } from "@/lib/mongodb";
import type { StoredDocument } from "@/lib/documents";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const currentUser = await getStoredUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  if (!ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid document id." }, { status: 400 });
  }

  const { documents } = await getCollections();
  const document = (await documents.findOne({ _id: new ObjectId(id) })) as StoredDocument | null;

  if (!document) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  if (!canViewDocument(currentUser, document)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const bucket = await getPdfBucket();
  const downloadStream = bucket.openDownloadStream(document.fileId as ObjectId);
  const chunks: Buffer[] = [];

  await new Promise<void>((resolve, reject) => {
    downloadStream.on("data", (chunk) => {
      chunks.push(Buffer.from(chunk));
    });
    downloadStream.on("error", reject);
    downloadStream.on("end", () => resolve());
  });

  const headers = new Headers();
  headers.set("content-type", document.contentType || "application/pdf");
  headers.set("content-disposition", `inline; filename="${document.filename}"`);
  headers.set("cache-control", "private, no-store");

  return new Response(Buffer.concat(chunks), { status: 200, headers });
}

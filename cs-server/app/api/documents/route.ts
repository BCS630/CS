import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { getStoredUserFromRequest } from "@/lib/auth";
import { serializeDocument, type StoredDocument } from "@/lib/documents";
import { getCollections, getPdfBucket } from "@/lib/mongodb";

export const runtime = "nodejs";

function toNumber(value: FormDataEntryValue | null) {
  const parsed = Number(value ?? 1);
  return Number.isFinite(parsed) ? parsed : 1;
}

export async function GET(request: NextRequest) {
  const currentUser = await getStoredUserFromRequest(request);

  if (!currentUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { documents } = await getCollections();
  const query = currentUser.role === "admin" ? {} : { accessLevel: { $lte: currentUser.accessLevel } };
  const records = (await documents.find(query).sort({ createdAt: -1 }).toArray()) as StoredDocument[];

  return NextResponse.json({
    documents: records.map((record) => serializeDocument(record)),
  });
}

export async function POST(request: NextRequest) {
  const currentUser = await getStoredUserFromRequest(request);

  if (!currentUser || currentUser.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await request.formData();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const accessLevel = toNumber(formData.get("accessLevel"));
  const file = formData.get("file");

  if (!title || !file || !(file instanceof File)) {
    return NextResponse.json(
      { error: "Title and PDF file are required." },
      { status: 400 },
    );
  }

  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) {
    return NextResponse.json(
      { error: "Only PDF files are allowed." },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const bucket = await getPdfBucket();
  const uploadResult = await new Promise<{ id: ObjectId }>((resolve, reject) => {
    const uploadStream = bucket.openUploadStream(file.name, {
      metadata: {
        contentType: file.type || "application/pdf",
        title,
        description,
        accessLevel,
        uploadedBy: currentUser._id.toString(),
      },
    });

    uploadStream.on("error", reject);
    uploadStream.on("finish", () => {
      resolve({ id: uploadStream.id as ObjectId });
    });
    uploadStream.end(buffer);
  });

  const { documents } = await getCollections();
  const now = new Date();

  const result = await documents.insertOne({
    title,
    description,
    accessLevel,
    fileId: uploadResult.id,
    filename: file.name,
    contentType: file.type || "application/pdf",
    size: buffer.length,
    uploadedBy: currentUser._id,
    createdAt: now,
    updatedAt: now,
  });

  const createdDocument = await documents.findOne({ _id: result.insertedId });

  return NextResponse.json(
    {
      document: serializeDocument(createdDocument as StoredDocument),
    },
    { status: 201 },
  );
}

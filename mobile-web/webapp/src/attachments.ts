// Images in both directions: the ones the user attaches to a prompt, and the
// ones the agent or its tools send back.
import type { ContentBlock } from "@agentclientprotocol/sdk";

export type Attachment = { id: number; name: string; data: string; mimeType: string };

export const MAX_ATTACHMENTS = 2;
// Phone photos are several MB; everything goes through a relay, and image
// models work at about one megapixel anyway.
const MAX_SIDE = 1536;
const JPEG_QUALITY = 0.9;
const SHOWN_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

let nextAttachmentId = 1;

/** Scale down and re-encode as JPEG. This also drops the photo's metadata (GPS position included). */
export async function readAttachment(file: File): Promise<Attachment> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    ctx.fillStyle = "#fff"; // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    return {
      id: nextAttachmentId++,
      name: file.name || "image",
      data: url.slice(url.indexOf(",") + 1),
      mimeType: "image/jpeg",
    };
  } finally {
    bitmap.close();
  }
}

export function attachmentUrl(a: Attachment): string {
  return `data:${a.mimeType};base64,${a.data}`;
}

export function promptBlocks(text: string, attachments: Attachment[]): ContentBlock[] {
  return [
    ...attachments.map((a): ContentBlock => ({ type: "image", data: a.data, mimeType: a.mimeType })),
    ...(text ? [{ type: "text", text } as ContentBlock] : []),
  ];
}

/** A data URL for an ACP image block, or null when it is not an image a browser shows safely. */
export function imageUrl(content: unknown): string | null {
  const c = content as { type?: string; data?: string; mimeType?: string } | undefined;
  if (c?.type !== "image" || !c.data || !c.mimeType || !SHOWN_TYPES.includes(c.mimeType)) return null;
  return `data:${c.mimeType};base64,${c.data}`;
}

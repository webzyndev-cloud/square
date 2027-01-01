import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import Sharp from "sharp";
import { COVER_HEIGHT, COVER_WIDTH } from "./presentation";
import { buildCoverOverlaySvg, type CoverSpec } from "./cover-svg";

export type GeneratedCover = {
  png: Buffer;
  /** Stored in cover_images.svg so ensureCover detects when artwork changes. */
  descriptor: string;
  source: string;
  licence: string;
};

const GENERATED_SOURCE =
  "AI-generated editorial illustration created for Square Ilmiah. Not a photograph, not evidence, not a chart of cited figures; the figures and sources are cited in the article itself.";
const GENERATED_LICENCE = "CC BY 4.0 — original work created for Square Ilmiah.";

async function readArtwork(slug: string): Promise<Buffer | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const cwd = process.cwd();
  const candidates = [
    path.join(cwd, "src", "assets", "covers", `${slug}.png`),
    path.join(cwd, "src", "assets", "covers", `${slug}.jpg`),
  ];
  for (const file of candidates) {
    try {
      return await readFile(file);
    } catch {
      /* try the next location */
    }
  }
  try {
    const imgDir = path.join(cwd, "src", "img");
    const match = (await readdir(imgDir)).find(
      (name) => name === `${slug}.png` || name === `${slug}.jpg` || name.startsWith(`${slug}.png_`),
    );
    if (match) return await readFile(path.join(imgDir, match));
  } catch {
    /* no src/img folder */
  }
  return null;
}

/** Cheap descriptor returned by ensureCover without rasterising the PNG again. */
export async function generatedCoverDescriptor(spec: CoverSpec): Promise<string | null> {
  const raw = await readArtwork(spec.slug);
  if (!raw) return null;
  const overlay = buildCoverOverlaySvg(spec);
  const digest = createHash("sha256").update(raw).update(overlay).digest("hex").slice(0, 16);
  return `generated-image:${spec.slug}:${digest}`;
}

/** Composites generated artwork with the crisp title/provenance overlay. */
export async function loadGeneratedCover(spec: CoverSpec): Promise<GeneratedCover | null> {
  const raw = await readArtwork(spec.slug);
  if (!raw) return null;

  const base = await Sharp(raw)
    .resize(COVER_WIDTH, COVER_HEIGHT, { fit: "cover", position: "centre" })
    .png()
    .toBuffer();
  const overlay = Buffer.from(buildCoverOverlaySvg(spec));
  const png = await Sharp(base)
    .composite([{ input: overlay }])
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();

  const descriptor = `generated-image:${spec.slug}:${createHash("sha256")
    .update(raw)
    .update(overlay)
    .digest("hex")
    .slice(0, 16)}`;

  return { png, descriptor, source: GENERATED_SOURCE, licence: GENERATED_LICENCE };
}

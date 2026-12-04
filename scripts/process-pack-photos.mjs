import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const srcDir = path.join(process.cwd(), "Study Survivor images");
const destDir = path.join(process.cwd(), "public", "products", "study-survivor");

/** Remove Gemini watermark with balanced margins so the pack stays centered. */
const TRIM_W = 0.15;
const TRIM_H = 0.11;

const maps = [
  { from: "IMG_6398.PNG", dest: "front.jpg", patchCorner: true },
  { from: "IMG_6395.PNG", dest: "front-angle.jpg", patchCorner: true },
  { from: "IMG_6393.PNG", dest: "back.jpg", patchCorner: true },
  { from: "IMG_6396.PNG", dest: "back-angle.jpg", patchCorner: true },
  { from: "IMG_6397.PNG", dest: "back-side.jpg", patchCorner: true },
  { from: "IMG_6394.PNG", dest: "nutrition.jpg", patchCorner: false, skipTrim: true },
];

async function sampleRgb(input, left, top) {
  const { data } = await sharp(input)
    .extract({ left, top, width: 12, height: 12 })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let r = 0,
    g = 0,
    b = 0;
  const n = data.length / 3;
  for (let i = 0; i < data.length; i += 3) {
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  }
  return { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) };
}

async function processOne(inputPath, outputPath, patchCorner, skipTrim = false) {
  const meta = await sharp(inputPath).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  const insetX = skipTrim ? 0 : Math.round(w * (TRIM_W / 2));
  const insetY = skipTrim ? 0 : Math.round(h * (TRIM_H / 2));
  const cropW = skipTrim ? w : w - Math.round(w * TRIM_W);
  const cropH = skipTrim ? h : h - Math.round(h * TRIM_H);

  let pipeline = skipTrim
    ? sharp(inputPath)
    : sharp(inputPath).extract({
        left: insetX,
        top: insetY,
        width: cropW,
        height: cropH,
      });

  if (patchCorner) {
    const bg = await sampleRgb(inputPath, Math.min(32, w - 64), Math.min(32, h - 64));
    const coverW = Math.round(cropW * 0.1);
    const coverH = Math.round(cropH * 0.09);
    const overlay = await sharp({
      create: {
        width: coverW,
        height: coverH,
        channels: 3,
        background: bg,
      },
    })
      .png()
      .toBuffer();
    pipeline = pipeline.composite([
      { input: overlay, left: cropW - coverW, top: cropH - coverH },
    ]);
  }

  await pipeline
    .resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toFile(outputPath);
  console.log("Wrote", path.basename(outputPath), `${cropW}x${cropH} centered`);
}

fs.mkdirSync(destDir, { recursive: true });

for (const { from, dest, patchCorner, skipTrim } of maps) {
  const input = path.join(srcDir, from);
  if (!fs.existsSync(input)) {
    console.error("Missing", input);
    process.exit(1);
  }
  await processOne(input, path.join(destDir, dest), patchCorner, skipTrim);
}
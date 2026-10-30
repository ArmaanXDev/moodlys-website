import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const assets = path.join(
  process.env.USERPROFILE ?? "",
  ".cursor",
  "projects",
  "c-Users-armaa-OneDrive-Desktop-Moodlys-Website",
  "assets",
);
const destDir = path.join(process.cwd(), "public", "products", "study-survivor");

const files = [
  { src: "IMG_6398-46c07973-e2ea-491e-bdeb-98f7c400c1ce.jpg", dest: "front.jpg", patchCorner: true },
  { src: "IMG_6395-45efff67-d23a-4818-9e18-6e0cf59f253b.jpg", dest: "front-angle.jpg", patchCorner: true },
  { src: "IMG_6393-03717e2d-7472-4c13-be74-61b86fa95ba7.jpg", dest: "back.jpg", patchCorner: true },
  { src: "IMG_6397-656f8861-f3bb-4ac7-a7c8-470f107f61c6.jpg", dest: "back-angle.jpg", patchCorner: true },
  {
    src: "IMG_6394-5ec7bb22-669c-477a-bf8e-6a36af43a4d6.jpg",
    dest: "nutrition.jpg",
    patchCorner: false,
  },
];

fs.mkdirSync(destDir, { recursive: true });

for (const file of files) {
  const input = path.join(assets, file.src);
  const output = path.join(destDir, file.dest);
  const image = sharp(input);
  const { width = 0, height = 0 } = await image.metadata();
  const cropW = Math.max(1, Math.round(width * 0.945));
  const cropH = Math.max(1, Math.round(height * 0.945));

  let pipeline = sharp(input).extract({ left: 0, top: 0, width: cropW, height: cropH });

  if (file.patchCorner) {
    const sampleX = Math.min(width - 8, cropW - 24);
    const sampleY = Math.min(height - 8, cropH - 24);
    const { data } = await sharp(input)
      .extract({ left: sampleX, top: sampleY, width: 8, height: 8 })
      .raw()
      .toBuffer({ resolveWithObject: true });
    const coverW = Math.round(cropW * 0.12);
    const coverH = Math.round(cropH * 0.12);
    const overlay = await sharp({
      create: {
        width: coverW,
        height: coverH,
        channels: 3,
        background: { r: data[0], g: data[1], b: data[2] },
      },
    })
      .png()
      .toBuffer();

    pipeline = pipeline.composite([
      {
        input: overlay,
        left: cropW - coverW,
        top: cropH - coverH,
      },
    ]);
  }

  await pipeline.jpeg({ quality: 88, mozjpeg: true }).toFile(output);

  console.log(`Wrote ${file.dest} (${cropW}x${cropH})${file.patchCorner ? " + corner patch" : ""}`);
}

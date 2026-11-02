import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const archSrc =
  process.argv[2] ??
  path.join(root, "public", "brand", "moodlys-arch-source.png");
const brandDir = path.join(root, "public", "brand");

const COCOA = { r: 0x2b, g: 0x17, b: 0x12 };
const CREAM = { r: 0xf7, g: 0xf0, b: 0xe5 };

function sampleBackgroundLum(data, width, height, channels) {
  const points = [
    [2, 2],
    [width - 3, 2],
    [2, height - 3],
    [width - 3, height - 3],
  ];
  let sum = 0;
  for (const [x, y] of points) {
    const i = (y * width + x) * channels;
    sum += (data[i] + data[i + 1] + data[i + 2]) / 3;
  }
  return sum / points.length;
}

async function wordmarkFromArch(inputPath, outputPath, rgb) {
  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const bgLum = sampleBackgroundLum(data, info.width, info.height, 4);
  const lightBackground = bgLum > 140;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const aIn = data[i + 3];
    const lum = (r + g + b) / 3;
    const rgbMax = Math.max(r, g, b);

    let alpha = 0;

    if (rgbMax === 0 && aIn > 0) {
      alpha = aIn;
    } else if (lightBackground) {
      if (lum < 210) {
        alpha = Math.min(255, Math.round(((255 - lum) / 255) * 255));
      }
    } else if (lum > 28) {
      alpha = Math.min(255, Math.round((lum / 255) * 255));
    }

    if (alpha < 12) {
      data[i + 3] = 0;
      continue;
    }
    data[i] = rgb.r;
    data[i + 1] = rgb.g;
    data[i + 2] = rgb.b;
    data[i + 3] = alpha;
  }

  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 10 })
    .png()
    .toFile(outputPath);

  const meta = await sharp(outputPath).metadata();
  return { width: meta.width ?? 0, height: meta.height ?? 0 };
}

await mkdir(brandDir, { recursive: true });

const brownMeta = await wordmarkFromArch(
  archSrc,
  path.join(brandDir, "moodlys-wordmark-brown.png"),
  COCOA,
);
await wordmarkFromArch(
  archSrc,
  path.join(brandDir, "moodlys-wordmark-cream.png"),
  CREAM,
);

const w = brownMeta.width;
const h = brownMeta.height;

const svgBrown = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" role="img" aria-label="MOODLYS">
  <image width="${w}" height="${h}" href="/brand/moodlys-wordmark-brown.png" />
</svg>`;

const svgLight = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" role="img" aria-label="MOODLYS">
  <image width="${w}" height="${h}" href="/brand/moodlys-wordmark-cream.png" />
</svg>`;

await fs.writeFile(path.join(brandDir, "moodlys-logo.svg"), svgBrown, "utf8");
await fs.writeFile(path.join(brandDir, "moodlys-logo-light.svg"), svgLight, "utf8");

const stats = await sharp(path.join(brandDir, "moodlys-wordmark-brown.png")).stats();
console.log(
  `Wordmark ${w}x${h} → public/brand/ (alpha max ${stats.channels[3]?.max ?? 0})`,
);

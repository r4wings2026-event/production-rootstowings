import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const BRAND_DIR = path.join(ROOT, "public", "brand");

async function render() {
  const iconSvg = await fs.readFile(path.join(BRAND_DIR, "logo-icon.svg"));
  const faviconSvg = await fs.readFile(path.join(ROOT, "src", "app", "icon.svg"));
  const avatarSvg = await fs.readFile(path.join(BRAND_DIR, "social-avatar.svg"));

  await fs.mkdir(BRAND_DIR, { recursive: true });

  // Favicon sizes (from simplified icon.svg)
  await sharp(faviconSvg, { density: 300 })
    .resize(16, 16)
    .png()
    .toFile(path.join(BRAND_DIR, "icon-16.png"));

  await sharp(faviconSvg, { density: 300 })
    .resize(32, 32)
    .png()
    .toFile(path.join(BRAND_DIR, "icon-32.png"));

  // Apple touch icon (180x180)
  await sharp(faviconSvg, { density: 300 })
    .resize(180, 180)
    .png()
    .toFile(path.join(ROOT, "src", "app", "apple-icon.png"));

  // High-res icon (512x512 on ivory background)
  await sharp(iconSvg, { density: 400 })
    .resize(512, 512)
    .flatten({ background: "#FAF7F0" })
    .png()
    .toFile(path.join(BRAND_DIR, "logo-icon-512.png"));

  // Social avatar (1080x1080)
  await sharp(avatarSvg, { density: 400 })
    .resize(1080, 1080)
    .png()
    .toFile(path.join(BRAND_DIR, "social-avatar-1080.png"));

  console.log("Rendered brand PNG assets successfully.");
}

render().catch((err) => {
  console.error(err);
  process.exit(1);
});

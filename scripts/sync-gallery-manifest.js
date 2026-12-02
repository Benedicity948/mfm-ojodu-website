import { readdir, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const galleryDirectory = join(projectRoot, "src", "assets", "gallery");
const manifestPath = join(projectRoot, "src", "gallery-photos.json");

const galleryFiles = (await readdir(galleryDirectory))
  .filter((filename) => extname(filename).toLowerCase() === ".jpg")
  .sort();

await writeFile(manifestPath, `${JSON.stringify(galleryFiles, null, 2)}\n`);
console.log(`Updated gallery photo manifest with ${galleryFiles.length} images.`);

import {
  readFile,
  readdir,
  rename,
  stat,
  writeFile,
} from "node:fs/promises";
import {
  basename,
  dirname,
  extname,
  join,
  relative,
  resolve,
} from "node:path";
import { fileURLToPath } from "node:url";
import { v2 as cloudinary } from "cloudinary";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const galleryDirectory = join(projectRoot, "src", "assets", "gallery");
const videoDirectory = join(projectRoot, "public", "videos");
const optimizedGalleryDirectory = join(
  projectRoot,
  ".media-staging",
  "images",
);
const compressedVideoDirectory = join(
  projectRoot,
  ".media-staging",
  "videos",
);
const compressionMarkerPath = join(
  compressedVideoDirectory,
  ".complete.json",
);
const migrationStatePath = join(projectRoot, ".cloudinary-migration.json");
const logoPath = join(
  projectRoot,
  "src",
  "assets",
  "mfm-ojodu-region-31-logo.png",
);
const videoManifestPath = join(projectRoot, "src", "gallery-videos.json");
const confirmed = process.argv.slice(2).includes("--confirm");
const skipOversizedVideos = process.argv
  .slice(2)
  .includes("--skip-oversized-videos");
const maxVideoBytes = 100 * 1024 * 1024;

async function readOptionalDirectory(directory) {
  try {
    return await readdir(directory);
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }
}

async function getAssets() {
  const [
    galleryNames,
    videoNames,
    optimizedGalleryNames,
    videoManifestContent,
    logoStats,
  ] = await Promise.all([
    readdir(galleryDirectory),
    readdir(videoDirectory),
    readOptionalDirectory(optimizedGalleryDirectory),
    readFile(videoManifestPath, "utf8"),
    stat(logoPath),
  ]);
  const expectedVideos = JSON.parse(videoManifestContent);
  const galleryFiles = galleryNames
    .filter((name) => extname(name).toLowerCase() === ".jpg")
    .sort();
  const localVideoFiles = videoNames
    .filter((name) => extname(name).toLowerCase() === ".mp4")
    .sort();
  if (!Array.isArray(expectedVideos)) {
    throw new Error("src/gallery-videos.json must contain an array of filenames.");
  }
  if (
    expectedVideos.some(
      (filename) =>
        typeof filename !== "string" ||
        basename(filename) !== filename ||
        extname(filename).toLowerCase() !== ".mp4",
    )
  ) {
    throw new Error("The video manifest must contain only MP4 filenames.");
  }
  const manifestVideoFiles = [...new Set(expectedVideos)].sort();
  const missingVideos = manifestVideoFiles.filter(
    (name) => !localVideoFiles.includes(name),
  );

  if (missingVideos.length) {
    throw new Error(
      `The video directory is missing files listed in the gallery manifest: ${missingVideos.join(", ")}.`,
    );
  }

  let optimizedGalleryByStem = new Map();
  if (optimizedGalleryNames?.length) {
    const supportedImageExtensions = new Set([
      ".avif",
      ".jpg",
      ".jpeg",
      ".png",
      ".webp",
    ]);
    optimizedGalleryByStem = new Map(
      optimizedGalleryNames
        .filter((name) =>
          supportedImageExtensions.has(extname(name).toLowerCase()),
        )
        .map((name) => [name.slice(0, -extname(name).length), name]),
    );
    const missingOptimizedImages = galleryFiles
      .map((filename) => filename.slice(0, -extname(filename).length))
      .filter((stem) => !optimizedGalleryByStem.has(stem));
    if (missingOptimizedImages.length) {
      throw new Error(
        `The Squoosh output directory is incomplete. Missing: ${missingOptimizedImages.join(", ")}.`,
      );
    }
  }

  let compressionComplete = false;
  try {
    const compressionMarker = JSON.parse(
      await readFile(compressionMarkerPath, "utf8"),
    );
    if (
      !Array.isArray(compressionMarker.files) ||
      [...compressionMarker.files].sort().join("\n") !==
        manifestVideoFiles.join("\n")
    ) {
      throw new Error(
        "The compression completion marker does not match src/gallery-videos.json. Run npm run media:compress again.",
      );
    }
    compressionComplete = true;
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }

  if (compressionComplete) {
    const missingCompressedVideos = [];
    for (const filename of manifestVideoFiles) {
      try {
        await stat(
          join(
            compressedVideoDirectory,
            `${filename.slice(0, -extname(filename).length)}.mp4`,
          ),
        );
      } catch (error) {
        if (error.code === "ENOENT") {
          missingCompressedVideos.push(filename);
        } else {
          throw error;
        }
      }
    }
    if (missingCompressedVideos.length) {
      throw new Error(
        `The completed compression batch is missing outputs: ${missingCompressedVideos.join(", ")}. Run npm run media:compress again.`,
      );
    }
  }

  return [
    {
      path: logoPath,
      bytes: logoStats.size,
      modifiedTime: logoStats.mtimeMs,
      resourceType: "image",
      publicId: "mfm-ojodu-site/brand/mfm-ojodu-region-31-logo",
      tags: ["mfm-ojodu-site", "brand"],
    },
    ...(await Promise.all(
      galleryFiles.map(async (filename) => {
        const stem = filename.slice(0, -extname(filename).length);
        const path = optimizedGalleryByStem.has(stem)
          ? join(optimizedGalleryDirectory, optimizedGalleryByStem.get(stem))
          : join(galleryDirectory, filename);
        const fileStats = await stat(path);
        return {
          path,
          bytes: fileStats.size,
          modifiedTime: fileStats.mtimeMs,
          resourceType: "image",
          publicId: `mfm-ojodu-site/gallery/${stem}`,
          tags: ["mfm-ojodu-site", "gallery"],
        };
      }),
    )),
    ...(await Promise.all(
      manifestVideoFiles.map(async (filename) => {
        const stem = filename.slice(0, -extname(filename).length);
        const compressedPath = join(
          compressedVideoDirectory,
          `${stem}.mp4`,
        );
        const path = compressionComplete
          ? compressedPath
          : join(videoDirectory, filename);
        const fileStats = await stat(path);
        return {
          path,
          bytes: fileStats.size,
          modifiedTime: fileStats.mtimeMs,
          resourceType: "video",
          publicId: `mfm-ojodu-site/videos/${stem}`,
          tags: ["mfm-ojodu-site", "gallery-video"],
          compressed: compressionComplete,
        };
      }),
    )),
  ];
}

function formatGiB(bytes) {
  return `${(bytes / 1024 ** 3).toFixed(2)} GiB`;
}

function formatSize(bytes) {
  return bytes >= 1024 ** 3
    ? formatGiB(bytes)
    : `${(bytes / 1024 ** 2).toFixed(1)} MiB`;
}

async function loadMigrationState(cloudName) {
  try {
    const savedState = JSON.parse(
      await readFile(migrationStatePath, "utf8"),
    );
    if (
      !savedState ||
      savedState.version !== 1 ||
      !savedState.assets ||
      typeof savedState.assets !== "object" ||
      Array.isArray(savedState.assets)
    ) {
      throw new Error(
        `Invalid Cloudinary migration progress file: ${migrationStatePath}.`,
      );
    }
    if (savedState.cloudName !== cloudName) {
      console.warn(
        "Ignoring migration progress saved for a different Cloudinary account or format.",
      );
      return { version: 1, cloudName, assets: {} };
    }
    return savedState;
  } catch (error) {
    if (error.code === "ENOENT") {
      return { version: 1, cloudName, assets: {} };
    }
    throw error;
  }
}

async function saveMigrationState(state) {
  const temporaryPath = `${migrationStatePath}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(state, null, 2), "utf8");
  await rename(temporaryPath, migrationStatePath);
}

async function migrate() {
  const assets = await getAssets();
  const totalBytes = assets.reduce((total, asset) => total + asset.bytes, 0);
  const photoCount = assets.filter(
    (asset) => asset.resourceType === "image",
  ).length;
  const videoCount = assets.filter(
    (asset) => asset.resourceType === "video",
  ).length;
  const oversizedVideos = assets.filter(
    (asset) =>
      asset.resourceType === "video" && asset.bytes > maxVideoBytes,
  );

  console.log(
    `Cloudinary migration inventory: ${photoCount} images, ${videoCount} videos, ${formatGiB(totalBytes)} total.`,
  );
  if (oversizedVideos.length) {
    console.log(
      `Cloudinary's current 100 MiB per-video limit affects: ${oversizedVideos
        .map((asset) => `${relative(projectRoot, asset.path)} (${formatSize(asset.bytes)})`)
        .join(", ")}.`,
    );
    if (skipOversizedVideos) {
      console.log(
        "These videos will be deferred; they will not be marked as uploaded.",
      );
    }
  }

  if (!confirmed) {
    if (
      assets.some(
        (asset) => asset.resourceType === "video" && !asset.compressed,
      )
    ) {
      console.log(
        "Video compression is not complete. Run npm run media:compress before confirming; original videos will never be uploaded.",
      );
    }
    console.log(
      "Dry run only; no files or credentials were sent. Check your Cloudinary upload and storage limits, then rerun with --confirm to upload.",
    );
    return;
  }

  if (
    assets.some(
      (asset) => asset.resourceType === "video" && !asset.compressed,
    )
  ) {
    throw new Error(
      "Video compression is not complete. Run npm run media:compress and review the dry run before uploading.",
    );
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env before uploading.",
    );
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  const migrationState = await loadMigrationState(cloudName);
  let uploadedCount = 0;
  let skippedCount = 0;
  const deferredVideos = skipOversizedVideos ? oversizedVideos : [];
  const deferredPublicIds = new Set(
    deferredVideos.map((asset) => asset.publicId),
  );
  const assetsToMigrate = assets.filter(
    (asset) => !deferredPublicIds.has(asset.publicId),
  );
  if (deferredVideos.length) {
    console.log(
      `Deferring ${deferredVideos.length} oversized video(s); migrating ${assetsToMigrate.length} other assets.`,
    );
  }

  for (const [index, asset] of assetsToMigrate.entries()) {
    const previousUpload = migrationState.assets[asset.publicId];
    if (
      previousUpload?.resourceType === asset.resourceType &&
      previousUpload.bytes === asset.bytes &&
      previousUpload.modifiedTime === asset.modifiedTime
    ) {
      skippedCount += 1;
      console.log(
        `Already uploaded ${index + 1}/${assetsToMigrate.length}: ${relative(projectRoot, asset.path)}`,
      );
      continue;
    }

    const size = formatSize(asset.bytes);
    console.log(
      `Uploading ${index + 1}/${assetsToMigrate.length}: ${relative(projectRoot, asset.path)} (${size})`,
    );
    const options = {
      public_id: asset.publicId,
      resource_type: asset.resourceType,
      overwrite: true,
      unique_filename: false,
      use_filename: false,
      tags: asset.tags,
    };
    const result =
      asset.resourceType === "video"
        ? await new Promise((resolve, reject) => {
            cloudinary.uploader.upload_large(
              asset.path,
              {
                ...options,
                chunk_size: 20 * 1024 * 1024,
              },
              (error, uploadResult) => {
                if (error) {
                  reject(
                    new Error(
                      `Cloudinary upload failed for ${asset.publicId}: ${error.message || String(error)}`,
                    ),
                  );
                } else {
                  resolve(uploadResult);
                }
              },
            );
          })
        : await cloudinary.uploader.upload(asset.path, options);

    if (result.error) {
      throw new Error(
        `Cloudinary upload failed for ${asset.publicId}: ${result.error.message}`,
      );
    }

    if (
      result.public_id !== asset.publicId ||
      result.resource_type !== asset.resourceType
    ) {
      throw new Error(
        `Cloudinary returned an unexpected resource for ${asset.publicId} (public_id: ${result.public_id ?? "missing"}, resource_type: ${result.resource_type ?? "missing"}).`,
      );
    }

    migrationState.assets[asset.publicId] = {
      resourceType: asset.resourceType,
      bytes: asset.bytes,
      modifiedTime: asset.modifiedTime,
    };
    await saveMigrationState(migrationState);
    uploadedCount += 1;
  }

  if (deferredVideos.length) {
    console.error(
      `Migration incomplete: uploaded ${uploadedCount}, skipped ${skippedCount}, deferred ${deferredVideos.length}. Raise the account's per-video limit or rerun without --skip-oversized-videos when the videos can be accepted.`,
    );
    process.exitCode = 1;
    return;
  }

  console.log(
    `Migration complete: uploaded ${uploadedCount}, skipped ${skippedCount}. Set CLOUDINARY_MEDIA_ENABLED=true in the build environment to serve them from Cloudinary.`,
  );
}

migrate().catch((error) => {
  console.error(`Cloudinary migration failed: ${error.message}`);
  process.exitCode = 1;
});

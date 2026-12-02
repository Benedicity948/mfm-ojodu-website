import { spawn } from "node:child_process";
import {
  mkdir,
  readFile,
  rename,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import { basename, dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourceDirectory = join(projectRoot, "public", "videos");
const outputDirectory = join(projectRoot, ".media-staging", "videos");
const completionMarkerPath = join(outputDirectory, ".complete.json");
const videoManifestPath = join(projectRoot, "src", "gallery-videos.json");
const ffmpegPath = process.env.FFMPEG_PATH || "ffmpeg";
const dryRun = process.argv.includes("--dry-run");
const overwrite = process.argv.includes("--force");
const onlyFilename = process.argv.find((argument) => argument.startsWith("--only="))?.slice(7);

function runFfmpeg(args) {
  return new Promise((resolvePromise, reject) => {
    const process = spawn(ffmpegPath, args, { stdio: "inherit" });
    process.on("error", (error) => {
      reject(
        new Error(
          `Could not start FFmpeg at "${ffmpegPath}". Install FFmpeg or set FFMPEG_PATH. ${error.message}`,
        ),
      );
    });
    process.on("exit", (code) => {
      if (code === 0) {
        resolvePromise();
      } else {
        reject(new Error(`FFmpeg exited with code ${code}.`));
      }
    });
  });
}

async function main() {
  const manifestVideos = JSON.parse(await readFile(videoManifestPath, "utf8"));
  if (!Array.isArray(manifestVideos)) {
    throw new Error("src/gallery-videos.json must contain an array of filenames.");
  }
  const invalidVideos = manifestVideos.filter(
    (filename) =>
      typeof filename !== "string" ||
      basename(filename) !== filename ||
      extname(filename).toLowerCase() !== ".mp4",
  );
  if (invalidVideos.length) {
    throw new Error("The video manifest must contain only MP4 filenames.");
  }
  const videos = [...new Set(manifestVideos)]
    .filter((filename) => !onlyFilename || filename === onlyFilename)
    .sort();

  if (videos.length === 0) {
    throw new Error("No matching MP4 videos are listed in src/gallery-videos.json.");
  }

  await mkdir(outputDirectory, { recursive: true });
  if (!dryRun && !onlyFilename) {
    await rm(completionMarkerPath, { force: true });
  }

  let sourceBytes = 0;
  let outputBytes = 0;

  for (const filename of videos) {
    const sourcePath = join(sourceDirectory, filename);
    const outputPath = join(outputDirectory, `${basename(filename, extname(filename))}.mp4`);
    const sourceStats = await stat(sourcePath);
    sourceBytes += sourceStats.size;

    if (dryRun) {
      console.log(`${filename}: ${(sourceStats.size / 1024 / 1024).toFixed(1)} MB`);
      continue;
    }

    try {
      const outputStats = await stat(outputPath);
      if (!overwrite) {
        if (outputStats.size === 0) {
          throw new Error(
            `Existing output is empty: ${outputPath}. Rerun with --force.`,
          );
        }
        outputBytes += outputStats.size;
        console.log(`Skipping existing output: ${filename}`);
        continue;
      }
    } catch (error) {
      if (error.code !== "ENOENT") {
        throw error;
      }
    }

    const partialOutputPath = `${outputPath}.partial.mp4`;
    await rm(partialOutputPath, { force: true });
    console.log(`Compressing ${filename}`);
    try {
      await runFfmpeg([
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-i",
        sourcePath,
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-vf",
        "scale=w='min(1920,iw)':h='min(1080,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "25",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        partialOutputPath,
      ]);
      const partialStats = await stat(partialOutputPath);
      if (partialStats.size === 0) {
        throw new Error(`FFmpeg produced an empty output for ${filename}.`);
      }
      await rename(partialOutputPath, outputPath);
    } catch (error) {
      await rm(partialOutputPath, { force: true });
      throw error;
    }

    const outputStats = await stat(outputPath);
    outputBytes += outputStats.size;
    console.log(
      `${filename}: ${(sourceStats.size / 1024 / 1024).toFixed(1)} MB -> ${(outputStats.size / 1024 / 1024).toFixed(1)} MB`,
    );
  }

  if (dryRun) {
    console.log(`Found ${videos.length} videos; estimated input size ${(sourceBytes / 1024 / 1024 / 1024).toFixed(2)} GB.`);
  } else {
    if (!onlyFilename) {
      await writeFile(
        completionMarkerPath,
        `${JSON.stringify(
          {
            completedAt: new Date().toISOString(),
            files: videos,
            maxWidth: 1920,
            maxHeight: 1080,
            crf: 25,
          },
          null,
          2,
        )}\n`,
      );
    }
    console.log(
      `Compression complete: ${(sourceBytes / 1024 / 1024 / 1024).toFixed(2)} GB -> ${(outputBytes / 1024 / 1024 / 1024).toFixed(2)} GB. Originals were left unchanged.`,
    );
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

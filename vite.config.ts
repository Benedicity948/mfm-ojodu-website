import { resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const cloudinaryEnv = loadEnv(mode, process.cwd(), "CLOUDINARY_");
  const mediaEnabled = cloudinaryEnv.CLOUDINARY_MEDIA_ENABLED === "true";

  if (mediaEnabled && !cloudinaryEnv.CLOUDINARY_CLOUD_NAME) {
    throw new Error(
      "CLOUDINARY_CLOUD_NAME is required when CLOUDINARY_MEDIA_ENABLED=true.",
    );
  }

  return {
    define: {
      "import.meta.env.VITE_CLOUDINARY_CLOUD_NAME": JSON.stringify(
        cloudinaryEnv.CLOUDINARY_CLOUD_NAME ?? "",
      ),
      "import.meta.env.VITE_CLOUDINARY_MEDIA_ENABLED": JSON.stringify(
        mediaEnabled ? "true" : "false",
      ),
    },
    resolve: {
      alias: mediaEnabled
        ? [
            {
              find: "./gallery-images",
              replacement: resolve(
                process.cwd(),
                "src",
                "cloudinary-gallery-images.ts",
              ),
            },
            {
              find: "./assets/mfm-ojodu-region-31-logo.png",
              replacement: resolve(process.cwd(), "src", "cloudinary-logo.ts"),
            },
          ]
        : [],
    },
    plugins: [react(), tailwindcss()],
    publicDir: mediaEnabled ? false : "public",
    server: {
      proxy: {
        "/api": "http://127.0.0.1:3001",
      },
    },
    build: {
      rollupOptions: {
        input: ["index.html", "gallery.html"],
      },
    },
  };
});

type CloudinaryResourceType = "image" | "video";

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const mediaEnabled = import.meta.env.VITE_CLOUDINARY_MEDIA_ENABLED === "true";

export function cloudinaryMediaUrl(
  resourceType: CloudinaryResourceType,
  publicId: string,
  localFallback: string,
) {
  if (!mediaEnabled) {
    return localFallback;
  }
  if (!cloudName) {
    throw new Error(
      "Cloudinary media is enabled, but CLOUDINARY_CLOUD_NAME is not configured.",
    );
  }

  const encodedPublicId = publicId
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  const transformation =
    resourceType === "image"
      ? "f_auto,q_auto,w_1600,c_limit/"
      : "f_auto,q_auto/";

  return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/${resourceType}/upload/${transformation}${encodedPublicId}`;
}

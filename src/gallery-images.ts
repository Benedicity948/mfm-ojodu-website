const galleryImages = import.meta.glob<string>(
  "./assets/gallery/mfm-gallery-*.jpg",
  { eager: true, import: "default" },
);

export default galleryImages;

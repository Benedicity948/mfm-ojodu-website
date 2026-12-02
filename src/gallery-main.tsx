import React from "react";
import ReactDOM from "react-dom/client";
import { GalleryPage } from "./App";
import "./index.css";
import { cloudinaryMediaUrl } from "./cloudinary";
import logo from "./assets/mfm-ojodu-region-31-logo.png";

const favicon =
  document.querySelector<HTMLLinkElement>('link[rel="icon"]') ??
  document.createElement("link");
favicon.rel = "icon";
favicon.href =
  import.meta.env.VITE_CLOUDINARY_MEDIA_ENABLED === "true"
    ? cloudinaryMediaUrl(
        "image",
        "mfm-ojodu-site/brand/mfm-ojodu-region-31-logo",
        "",
      )
    : logo;
if (!favicon.isConnected) document.head.append(favicon);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <GalleryPage />
  </React.StrictMode>
);

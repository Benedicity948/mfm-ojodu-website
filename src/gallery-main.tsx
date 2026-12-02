import React from "react";
import ReactDOM from "react-dom/client";
import { GalleryPage } from "./App";
import "./index.css";
import logo from "./assets/mfm-ojodu-region-31-logo.png";

const favicon =
  document.querySelector<HTMLLinkElement>('link[rel="icon"]') ??
  document.createElement("link");
favicon.rel = "icon";
favicon.href = logo;
if (!favicon.isConnected) document.head.append(favicon);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <GalleryPage />
  </React.StrictMode>
);

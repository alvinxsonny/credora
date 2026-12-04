import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Credora — Credit That Moves You Forward",
    short_name: "Credora",
    description:
      "Local-first loan application that never loses your place across devices or offline transitions.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBFAF8",
    theme_color: "#FF6A13",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

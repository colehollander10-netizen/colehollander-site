import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://colehollander.com" },
    { url: "https://colehollander.com/books" },
  ];
}

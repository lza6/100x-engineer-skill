import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const docs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/docs" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    lang: z.enum(["zh", "en"]),
    docSlug: z.string(),
    group: z.enum(["start", "core", "reference", "examples"]),
    order: z.number(),
    source: z.string(),
  }),
});

export const collections = { docs };

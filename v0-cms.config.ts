import { defineConfig, defineCollection, fields } from "v0-cms/config";
import { z } from "zod";
export default defineConfig({
  collections: {
    profile: defineCollection({
      label: "Profile",
      titleField: "name",
      body: false,
      schema: z.object({
        name: z.string(),
        location: z.string(),
        bio: fields.textarea(),
        email: fields.email().optional(),
        skills: fields.tags().optional(),
      }),
    }),
    projects: defineCollection({
      label: "Projects",
      body: false,
      schema: z.object({
        title: z.string(),
        image: fields.image(),
        description: fields.textarea(),
        role: z.string(),
        process: fields.textarea(),
        outcome: fields.textarea(),
        url: fields.url().optional(),
      }),
    }),
  },
});

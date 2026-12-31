import { createCms } from "v0-cms";
import config from "@/v0-cms.config";
export const cms = createCms({ config });
export type Profile = NonNullable<
  Awaited<ReturnType<typeof cms.getEntry<"profile">>>
>["data"];
export type Project = Awaited<
  ReturnType<typeof cms.getEntries<"projects">>
>[number]["data"];

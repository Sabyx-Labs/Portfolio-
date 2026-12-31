import { cms } from "@/lib/cms";
import Journey from "@/components/village/journey";
export default async function Page() {
  const [profile, projects] = await Promise.all([
    cms.getEntry("profile", "sabyasachi"),
    cms.getEntries("projects"),
  ]);
  if (!profile) throw new Error("Missing studio profile");
  return (
    <Journey profile={profile.data} projects={projects.map((p) => p.data)} />
  );
}

import { base } from "@/lib/base";
import { useEffect, useRef } from "react";
import { ArrowUpRight, X, MapPin } from "lucide-react";
import type { Profile, Project } from "@/lib/cms";
export const pages = ["Work", "About", "Contact"] as const;
export type Page = (typeof pages)[number];
export type Content = { profile: Profile; projects: Project[] };
export default function Panels({
  page,
  profile,
  projects,
  close,
}: Content & { page: Page; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-labelledby="heading"
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <article>
        <header>
          <h2 id="heading" className="font-serif">
            {page === "Work"
              ? "Selected work"
              : page === "About"
                ? "About me"
                : "Contact"}
          </h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {page === "Work" ? (
          projects.map((project) => (
            <section key={project.title}>
              <img src={base + project.image} alt={project.title} />
              <h3 className="font-serif">{project.title}</h3>
              <small>{project.role}</small>
              <p>{project.description}</p>
              <details>
                <summary>Read case study</summary>
                <p>{project.process}</p>
                <p>{project.outcome}</p>
              </details>
              {project.url && (
                <a href={project.url}>
                  Visit project <ArrowUpRight />
                </a>
              )}
            </section>
          ))
        ) : (
          <section>
            <img
              src={base + (page === "About" ? "/studio.webp" : "/porch.webp")}
              alt=""
            />
            <h3 className="font-serif">{profile.name}</h3>
            <span className="location">
              <MapPin size={16} />
              {profile.location}
            </span>
            {page === "About" ? (
              <>
                <p>{profile.bio}</p>
                {!!profile.skills?.length && (
                  <p>Skills: {profile.skills.join(" · ")}</p>
                )}
              </>
            ) : profile.email ? (
              <a href={`mailto:${profile.email}`}>
                {profile.email}
                <ArrowUpRight />
              </a>
            ) : (
              <p>Contact details coming soon.</p>
            )}
          </section>
        )}
      </article>
    </dialog>
  );
}

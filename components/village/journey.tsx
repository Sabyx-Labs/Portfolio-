"use client";
import { base } from "@/lib/base";
import { Component, useEffect, useState, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUp, ArrowUpRight, MapPin } from "lucide-react";
import Panels, { pages, type Content, type Page } from "./panels";
import Sound from "./sound";
const Scene = dynamic(() => import("./scene"), { ssr: false });
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function Journey(content: Content) {
  const { name, location } = content.profile;
  const [first, ...last] = name.split(" ");
  const [page, setPage] = useState<Page | null>(null),
    [motion, setMotion] = useState(false),
    [ready, setReady] = useState(false);
  const [stage, setStage] = useState(0),
    [intro, setIntro] = useState(true);
  const progress = useRef(0),
    track = useRef<HTMLElement>(null),
    view = useRef<HTMLDivElement>(null);
  function go(value: number) {
    window.scrollTo({
      top: (track.current!.offsetHeight - innerHeight) * value,
      behavior: motion ? "smooth" : "instant",
    });
  }
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const detect = () =>
      setMotion(
        !media.matches &&
          !!document.createElement("canvas").getContext("webgl2"),
      );
    detect();
    media.addEventListener("change", detect);
    const sync = () => {
      const t = (progress.current = Math.max(
        0,
        Math.min(
          1,
          scrollY / Math.max(1, track.current!.offsetHeight - innerHeight),
        ),
      ));
      setStage(t < 0.42 ? 0 : t < 0.91 ? 1 : 2);
      setIntro(t < 0.14);
      view.current?.style.setProperty(
        "--intro",
        String(Math.max(0, 1 - t * 7.2)),
      );
    };
    sync();
    window.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      media.removeEventListener("change", detect);
    };
  }, []);
  return (
    <main ref={track}>
      <div className={`viewport chapter-${stage}`} ref={view}>
        <div
          className="painting"
          aria-hidden="true"
          style={{
            backgroundImage: `url(${base}/${["village", "porch", "studio"][stage]}.webp)`,
          }}
        >
          {motion && (
            <Fallback>
              <Scene progress={progress} onReady={() => setReady(true)} />
            </Fallback>
          )}
        </div>
        <header className="top">
          <button
            className="brand font-serif"
            aria-label="Return home"
            onClick={() => go(0)}
          >
            SM<span>.</span>
          </button>
          <nav>
            {pages.map((p) => (
              <button key={p} onClick={() => setPage(p)}>
                {p}
                {p === "Contact" && <ArrowUpRight size={16} />}
              </button>
            ))}
          </nav>
        </header>
        <div className="intro" inert={!intro}>
          <h1 className="font-serif">
            {`${first} `}<em className="landscape:ml-[0.1em]">{last.join(" ")}</em>
          </h1>
          <p className="location">
            <MapPin size={17} />
            {location}
          </p>
          <button className="primary" onClick={() => setPage("Work")}>
            View work <ArrowUpRight size={18} />
          </button>
        </div>
        {stage === 2 && (
          <div className="hotspots">
            {pages.map((p) => (
              <button key={p} onClick={() => setPage(p)}>
                {p}
                <ArrowUpRight size={15} />
              </button>
            ))}
          </div>
        )}
        <footer>
          <Sound />
          <button className="explore" onClick={() => go([0.5, 1, 0][stage])}>
            <span>
              {stage === 2 ? <ArrowUp size={19} /> : <ArrowDown size={19} />}
            </span>
            {stage === 0
              ? ready && motion
                ? "Scroll to explore"
                : "Explore village"
              : stage === 1
                ? "Enter studio"
                : "Back home"}
          </button>
          <div className="steps" aria-label={`Scene ${stage + 1} of 3`}>
            0{stage + 1}
            <span>
              <i style={{ width: `${((stage + 1) * 100) / 3}%` }} />
            </span>
            03
          </div>
        </footer>
      </div>
      {page && <Panels {...content} page={page} close={() => setPage(null)} />}
    </main>
  );
}

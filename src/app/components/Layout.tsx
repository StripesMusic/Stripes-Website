import { Link, useLocation } from "react-router";
import { useState, useEffect, useRef } from "react";
import { PageTransition } from "./PageTransition";
import { StripesMark } from "./StripesMark";
import { Preloader } from "./Preloader";
import { useScenes } from "../lib/scenes";
import { showPreloader } from "../lib/intro";
import { setTheme, useTheme } from "../lib/theme";
import { socials } from "../data/socials";
import { isPreview } from "../lib/drafts";
import { audio } from "../lib/audio";
import { useAudio } from "../lib/useAudio";
import { PlayerBar } from "./PlayerBar";
import { DraftPanel } from "./DraftPanel";
import { Eq } from "./home/Eq";
import { epTracks } from "./home/EpBody";

const navLinks = [
  { name: "Music", path: "/music" },
  { name: "Designs", path: "/designs" },
  { name: "Drums", path: "/drums" },
  { name: "About", path: "/about" },
];

const legalLinks = [
  { name: "Privacy", path: "/privacy" },
  { name: "Terms", path: "/terms" },
  { name: "Accessibility", path: "/accessibility" },
];
const YEAR = new Date().getFullYear();

const toolsLinks = [
  { name: "GD Auto Export", path: "/tools/gd-auto-export" },
  { name: "Audio Silence Padder", path: "/tools/audio-silence-padder" },
  { name: "Spotify Art Tester", path: "/tools/spotify-art-tester" },
  { name: "SoundCloud Banner Splitter", path: "/tools/soundcloud-banner-splitter" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [preloading, setPreloading] = useState(showPreloader);
  const theme = useTheme();
  const flipTheme = () => setTheme(theme === "light" ? "dark" : "light");
  useScenes(location.pathname);
  const preview = isPreview();
  const s = useAudio();
  const ep = s.queue === epTracks;
  const epPlaying = ep && s.playing;
  // draft: "listen while you browse" plays the EP from the nav, on through every track
  const listen = () => {
    if (epPlaying) audio.pause();
    else if (ep && s.paused) audio.resume();
    else audio.playQueue(epTracks, 0);
  };
  // draft: the S in the nav bumps on each kick while something plays (not with reduced motion)
  const markRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!preview || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    return audio.onKick((k) => {
      markRef.current?.animate([{ transform: "scale(1)" }, { transform: `scale(${1 + 0.18 * k})` }, { transform: "scale(1)" }], { duration: 220, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" });
    });
  }, [preview]);

  // close the menus on a page change (the new page scrolls to the top itself, see PageTransition)
  useEffect(() => {
    setMenuOpen(false);
    setToolsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("s-locked", menuOpen);
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const isActive = (path: string) => location.pathname === path;
  const isToolsActive = location.pathname.startsWith("/tools");
  // Fangate (/link) pages stand alone, without the nav and footer
  const isLinkPage = location.pathname.startsWith("/link");
  const isHome = location.pathname === "/" || location.pathname === "/home";

  return (
    <div className="s-site">
      {preloading && <Preloader onDone={() => setPreloading(false)} />}
      {!isLinkPage && (
        <header className={"s-nav s-pad" + (scrolled ? " is-scrolled" : "")}>
          <Link to="/" className="s-brand" aria-label="Stripes, home">
            <span className="s-brand-pulse" ref={markRef}>
              <StripesMark className="s-brand-mark" />
            </span>
            <span>STRIPES</span>
          </Link>
          <nav className="s-nav-links" aria-label="Main">
            {navLinks.map((l) => (
              <Link key={l.path} to={l.path} aria-current={isActive(l.path) ? "page" : undefined}>
                {l.name}
              </Link>
            ))}
            <div className="s-tools-menu" onMouseEnter={() => setToolsOpen(true)} onMouseLeave={() => setToolsOpen(false)}>
              <button
                type="button"
                aria-expanded={toolsOpen}
                aria-current={isToolsActive ? "page" : undefined}
                onClick={() => setToolsOpen((v) => !v)}
              >
                Tools <span aria-hidden="true">{toolsOpen ? "−" : "+"}</span>
              </button>
              <div className={"s-tools-pop" + (toolsOpen ? " open" : "")}>
                <Link to="/tools" aria-current={isActive("/tools") ? "page" : undefined} tabIndex={toolsOpen ? 0 : -1}>
                  All tools
                </Link>
                {toolsLinks.map((l) => (
                  <Link key={l.path} to={l.path} aria-current={isActive(l.path) ? "page" : undefined} tabIndex={toolsOpen ? 0 : -1}>
                    {l.name}
                  </Link>
                ))}
              </div>
            </div>
          </nav>
          <div className="s-nav-end">
            {preview && (
              <button type="button" className="s-btn s-nav-listen" aria-pressed={epPlaying} onClick={listen} title="Play the EP while you browse">
                {epPlaying ? <Eq on /> : <span className="s-tri s-tri-sm" aria-hidden="true" />}
                {epPlaying ? "Pause" : "Listen"}
              </button>
            )}
            <Link to="/contact" className="s-btn s-nav-cta" aria-current={isActive("/contact") ? "page" : undefined}>
              Contact
            </Link>
            <button
              type="button"
              className="s-btn s-theme-btn"
              aria-label="Change colour scheme"
              title="Change colour scheme"
              onClick={flipTheme}
            >
              <span className="s-theme-ico" aria-hidden="true" />
            </button>
            <button type="button" className="s-btn s-nav-menu" aria-expanded={menuOpen} aria-controls="s-menu" onClick={() => setMenuOpen((v) => !v)}>
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </header>
      )}

      {!isLinkPage && (
        <div id="s-menu" className={"s-menu" + (menuOpen ? " open" : "")} aria-hidden={!menuOpen}>
          <nav className="s-pad s-menu-pad" aria-label="Mobile">
            {[{ name: "Home", path: "/" }, ...navLinks, { name: "Contact", path: "/contact" }].map((l) => (
              <Link key={l.path} to={l.path} tabIndex={menuOpen ? 0 : -1} aria-current={isActive(l.path) ? "page" : undefined}>
                {l.name}
              </Link>
            ))}
            <Link to="/tools" className="s-menu-small" tabIndex={menuOpen ? 0 : -1}>
              <span className="s-mono">Tools</span>
            </Link>
            {toolsLinks.map((l) => (
              <Link key={l.path} to={l.path} className="s-menu-small" tabIndex={menuOpen ? 0 : -1}>
                {l.name}
              </Link>
            ))}
          </nav>
        </div>
      )}

      {preview && !isLinkPage && <PlayerBar />}
      {preview && <DraftPanel />}
      {/* the wobble behind the texture's hand-drawn lines and inky titles (texture.css). Fine, small
          displacement, so lines fray and text bleeds at the edges without losing its shape. */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="s-rough-line">
          <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
        <filter id="s-rough-ink">
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2" />
        </filter>
      </svg>

      <main className={isLinkPage || isHome ? "" : "s-main"}>
        <PageTransition>{children}</PageTransition>
      </main>

      {/* download pages stand alone, but still link to the policies that cover them */}
      {isLinkPage && (
        <footer className="s-legal-mini s-pad">
          <span>© {YEAR} Stripes. All rights reserved.</span>
          {legalLinks.slice(0, 2).map((l) => (
            <Link key={l.path} to={l.path}>
              {l.name}
            </Link>
          ))}
        </footer>
      )}

      {!isLinkPage && (
        <footer className="s-footer" data-scene="footer">
          <div className="s-panel s-pad s-footer-inner">
            <div className="s-footer-top">
              <div className="s-footer-cta">
                <p className="s-big">Have a release coming up? Hmu :)</p>
                <Link className="s-btn s-btn-solid" to="/contact">
                  Commission art
                </Link>
              </div>
            </div>
            <div className="s-footer-cols">
              <div>
                <p className="s-mono">Pages</p>
                <ul>
                  {[{ name: "Home", path: "/" }, ...navLinks, { name: "Contact", path: "/contact" }].map((l) => (
                    <li key={l.path}>
                      <Link to={l.path}>{l.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="s-mono">Tools</p>
                <ul>
                  {toolsLinks.map((l) => (
                    <li key={l.path}>
                      <Link to={l.path}>{l.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="s-mono">Socials</p>
                <ul>
                  {socials.map((l) => (
                    <li key={l.name}>
                      <a href={l.href} target="_blank" rel="noopener noreferrer">
                        {l.name} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="s-footer-word" aria-hidden="true">
              {"STRIPES".split("").map((c, i) => (
                <span key={i}>{c}</span>
              ))}
            </p>
            <div className="s-footer-base">
              <span className="s-mono">© {YEAR} Stripes. All rights reserved.</span>
              <nav className="s-footer-legal" aria-label="Legal">
                {legalLinks.map((l) => (
                  <Link key={l.path} className="s-mono" to={l.path}>
                    {l.name}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

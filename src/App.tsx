import AudioWave from "./AudioWave";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { ContextMenu, type ContextMenuAction } from "./ContextMenu";
import { Dropdown } from "./Dropdown";
import { GlassIcon } from "./GlassIcon";
import { FeaturesContent, PrivacyContent, SupportContent } from "./InfoWindows";
import { triggerDownload } from "./config";

type WindowId = "readme" | "features" | "privacy" | "support" | "install" | "folder";
type IconId = "readme" | "features" | "privacy" | "support" | "dmg";
type SheetId = "readme" | "features" | "privacy" | "support";

type WindowState = {
  id: WindowId;
  open: boolean;
  x: number;
  y: number;
  z: number;
};

type SpawnedFolder = {
  id: string;
  label: string;
  x: number;
  y: number;
};

const MENU_HEIGHT = 28;
const WINDOW_MARGIN = 24;
const MAX_FOLDERS = 10;
const FOLDER_ICON_WIDTH = 96;
const FOLDER_ICON_HEIGHT = 92;
const FOLDER_MARGIN = 12;

const WINDOW_FALLBACK_HEIGHT: Record<WindowId, number> = {
  readme: 400,
  features: 500,
  privacy: 560,
  support: 430,
  install: 330,
  folder: 330,
};

function clampFolderPosition(
  x: number,
  y: number,
  viewportWidth: number,
  viewportHeight: number,
) {
  const minX = FOLDER_MARGIN;
  const maxX = Math.max(minX, viewportWidth - FOLDER_ICON_WIDTH - FOLDER_MARGIN);
  const minY = MENU_HEIGHT + FOLDER_MARGIN;
  const maxY = Math.max(minY, viewportHeight - FOLDER_ICON_HEIGHT - FOLDER_MARGIN);
  return {
    x: Math.round(Math.min(maxX, Math.max(minX, x))),
    y: Math.round(Math.min(maxY, Math.max(minY, y))),
  };
}

function clampWindowPosition(
  x: number,
  y: number,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
) {
  const minX = WINDOW_MARGIN;
  const maxX = Math.max(minX, viewportWidth - width - WINDOW_MARGIN);
  const minY = MENU_HEIGHT + WINDOW_MARGIN;
  const maxY = Math.max(minY, viewportHeight - height - WINDOW_MARGIN);
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

function openingPosition(
  id: WindowId,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
) {
  if (id === "install") {
    return clampWindowPosition(
      (viewportWidth - width) / 2,
      (viewportHeight - height) / 2 + 16,
      width,
      height,
      viewportWidth,
      viewportHeight,
    );
  }

  if (id === "folder") {
    return clampWindowPosition(
      (viewportWidth - width) / 2,
      Math.max(MENU_HEIGHT + 80, (viewportHeight - height) / 2 - 48),
      width,
      height,
      viewportWidth,
      viewportHeight,
    );
  }

  const meta = WINDOW_META[id];
  return clampWindowPosition(
    meta.x,
    meta.y,
    width,
    height,
    viewportWidth,
    viewportHeight,
  );
}
const WINDOW_META: Record<
  WindowId,
  { title: string; width: number; x: number; y: number }
> = {
  readme: { title: "Read me", width: 620, x: 190, y: 84 },
  features: { title: "Features", width: 640, x: 220, y: 120 },
  privacy: { title: "Privacy", width: 480, x: 250, y: 156 },
  support: { title: "Support", width: 480, x: 280, y: 192 },
  install: { title: "AirCast", width: 520, x: 330, y: 600 },
  folder: { title: "untitled folder", width: 460, x: 490, y: 180 },
};

function formatClock(date: Date) {
  const weekday = date.toLocaleDateString("en-GB", { weekday: "short" });
  const day = date.getDate();
  const month = date.toLocaleDateString("en-GB", { month: "short" });
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${weekday} ${day} ${month}  ${hours}:${minutes}`;
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" ? false : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

async function copyPageLink() {
  const url = window.location.href;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return;
    } catch {
      // Fall through to the textarea fallback.
    }
  }

  const area = document.createElement("textarea");
  area.value = url;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

function AppIcon({ size }: { size: number }) {
  return (
    <img
      className="app-icon-img"
      src="/assets/aircast-app-icon.png"
      width={size}
      height={size}
      alt="AirCast app icon"
      draggable={false}
    />
  );
}

function MenuBars() {
  return (
    <svg
      className="menu-app-icon-img"
      width={18}
      height={18}
      viewBox="0 0 18.5 18.72"
      fill="#ffffff"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="0" y="5.76" width="2.95" height="7.2" rx="1.475" />
      <rect x="5.18" y="2.88" width="2.95" height="12.96" rx="1.475" />
      <rect x="10.37" y="0" width="2.95" height="18.72" rx="1.475" />
      <rect x="15.55" y="3.96" width="2.95" height="10.8" rx="1.475" />
    </svg>
  );
}

function DesktopIcon({
  id,
  label,
  selected,
  onSelect,
  onOpen,
}: {
  id: IconId;
  label: string;
  selected: boolean;
  onSelect: (id: IconId) => void;
  onOpen: (id: IconId) => void;
}) {
  return (
    <button
      type="button"
      className={selected ? "desktop-icon is-selected" : "desktop-icon"}
      onClick={() => {
        onSelect(id);
        onOpen(id);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onOpen(id);
        }
      }}
    >
      <GlassIcon kind={id} />
      <span className="icon-label">{label}</span>
    </button>
  );
}

function WindowChrome({
  title,
  titleId,
  onClose,
  onFocus,
  onDragStart,
  children,
}: {
  title: string;
  titleId: string;
  onClose: () => void;
  onFocus: () => void;
  onDragStart: (event: ReactPointerEvent<HTMLDivElement>) => void;
  children: ReactNode;
}) {
  return (
    <>
      <div
        className="window-titlebar"
        onPointerDown={(event) => {
          onFocus();
          if ((event.target as HTMLElement).closest("button")) return;
          onDragStart(event);
        }}
      >
        <div className="window-dots">
          <img src="/assets/4ad4df81f495ccdb.svg" width={47} height={11} alt="" />
          <button type="button" className="dot-hit close" aria-label={`Close ${title}`} onClick={onClose} />
          <button type="button" className="dot-hit" aria-label="Minimize" tabIndex={-1} />
          <button type="button" className="dot-hit" aria-label="Zoom" tabIndex={-1} />
        </div>
        <h2 id={titleId} className="window-title">
          {title}
        </h2>
        <span className="window-spacer" />
      </div>
      {children}
    </>
  );
}

function InstallStage({ playKey }: { playKey: number }) {
  const [sliding, setSliding] = useState(false);

  useEffect(() => {
    if (playKey === 0) return;
    if (prefersReducedMotion()) {
      setSliding(false);
      return;
    }
    setSliding(false);
    const start = window.requestAnimationFrame(() => setSliding(true));
    const reset = window.setTimeout(() => setSliding(false), 1600);
    return () => {
      window.cancelAnimationFrame(start);
      window.clearTimeout(reset);
    };
  }, [playKey]);

  return (
    <div className="install-stage">
      <div className="install-app">
        <div className={sliding ? "install-mover is-sliding" : "install-mover"}>
          <AppIcon size={96} />
        </div>
        <p>AirCast</p>
      </div>
      <img className="install-arrow" src="/assets/60ccbec4d7e51ab3.svg" width={60} height={12} alt="" />
      <div className="install-folder">
        <GlassIcon kind="features" size={96} />
        <p>Applications</p>
      </div>
    </div>
  );
}

export default function App() {
  const mobile = useMediaQuery("(max-width: 899px)");
  const [clock, setClock] = useState(() => formatClock(new Date()));
  const [dropdownOpen, setDropdownOpen] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [selectedIcon, setSelectedIcon] = useState<string>("readme");
  const [folders, setFolders] = useState<SpawnedFolder[]>([]);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [menuCopied, setMenuCopied] = useState(false);
  const menuCopyTimer = useRef<number | null>(null);
  const folderDrag = useRef<{ id: string; startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null);
  const suppressFolderClick = useRef(false);
  const [draggingFolder, setDraggingFolder] = useState<string | null>(null);
  const [windows, setWindows] = useState<WindowState[]>([
    { id: "readme", open: true, x: 190, y: 84, z: 20 },
    { id: "features", open: false, x: 220, y: 120, z: 20 },
    { id: "privacy", open: false, x: 250, y: 156, z: 20 },
    { id: "support", open: false, x: 280, y: 192, z: 20 },
    { id: "install", open: false, x: 330, y: 600, z: 20 },
    { id: "folder", open: false, x: 490, y: 180, z: 20 },
  ]);
  const zTop = useRef(21);
  const [installPlay, setInstallPlay] = useState(0);
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [copied, setCopied] = useState(false);
  const drag = useRef<{
    id: WindowId;
    dx: number;
    dy: number;
    width: number;
    height: number;
  } | null>(null);
  const windowNodes = useRef<Partial<Record<WindowId, HTMLElement | null>>>({});

  const openWindows = useMemo(
    () => windows.filter((item) => item.open).sort((a, b) => a.z - b.z),
    [windows],
  );

  useEffect(() => {
    const tick = () => setClock(formatClock(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (mobile) {
        if (sheet) setSheet(null);
        return;
      }
      if (contextMenu) return;
      const front = [...windows].filter((item) => item.open).sort((a, b) => b.z - a.z)[0];
      if (front) closeWindow(front.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const current = drag.current;
      if (!current) return;
      const next = clampWindowPosition(
        event.clientX - current.dx,
        event.clientY - current.dy,
        current.width,
        current.height,
        window.innerWidth,
        window.innerHeight,
      );
      setWindows((list) =>
        list.map((item) =>
          item.id === current.id ? { ...item, x: next.x, y: next.y } : item,
        ),
      );
    };
    const onUp = () => {
      drag.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  const bringToFront = (id: WindowId) => {
    zTop.current += 1;
    const next = zTop.current;
    setWindows((list) =>
      list.map((item) => (item.id === id ? { ...item, z: next } : item)),
    );
  };

  const closeWindow = (id: WindowId) => {
    setWindows((list) =>
      list.map((item) => (item.id === id ? { ...item, open: false } : item)),
    );
  };

  const openWindow = (id: WindowId) => {
    const meta = WINDOW_META[id];
    const node = windowNodes.current[id];
    const width = node?.offsetWidth ?? meta.width;
    const height = node?.offsetHeight ?? WINDOW_FALLBACK_HEIGHT[id];
    const position = openingPosition(
      id,
      width,
      height,
      window.innerWidth,
      window.innerHeight,
    );

    setWindows((list) =>
      list.map((item) => {
        if (item.id !== id) return item;
        if (item.open && id !== "install") return item;
        return { ...item, open: true, x: position.x, y: position.y };
      }),
    );
    bringToFront(id);
    if (id === "install") startInstall();
  };

  const startInstall = () => {
    setInstallPlay((current) => current + 1);
    const delay = prefersReducedMotion() ? 0 : 800;
    window.setTimeout(() => {
      triggerDownload();
    }, delay);
  };

  const handleDownload = () => {
    if (!triggerDownload()) openWindow("install");
  };

  const openIcon = (id: IconId) => {
    setSelectedIcon(id);
    if (id === "dmg") openWindow("install");
    else openWindow(id);
  };

  useLayoutEffect(() => {
    if (mobile) return;

    const clampOpenWindows = () => {
      setWindows((list) => {
        let changed = false;
        const next = list.map((item) => {
          if (!item.open) return item;
          const node = windowNodes.current[item.id];
          const width = node?.offsetWidth ?? WINDOW_META[item.id].width;
          const height = node?.offsetHeight ?? WINDOW_FALLBACK_HEIGHT[item.id];
          const position = clampWindowPosition(
            item.x,
            item.y,
            width,
            height,
            window.innerWidth,
            window.innerHeight,
          );
          if (position.x === item.x && position.y === item.y) return item;
          changed = true;
          return { ...item, x: position.x, y: position.y };
        });
        return changed ? next : list;
      });
    };

    clampOpenWindows();
    window.addEventListener("resize", clampOpenWindows);
    const observer = new ResizeObserver(clampOpenWindows);
    for (const item of windows) {
      const node = windowNodes.current[item.id];
      if (item.open && node) observer.observe(node);
    }
    return () => {
      window.removeEventListener("resize", clampOpenWindows);
      observer.disconnect();
    };
  }, [mobile, windows]);

  const sendLink = async () => {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: "AirCast", url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    window.location.href = `mailto:?subject=AirCast%20for%20Mac&body=${encodeURIComponent(url)}`;
  };

  const handleCopy = async () => {
    await copyPageLink();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const closeContextMenu = () => {
    if (menuCopyTimer.current !== null) {
      window.clearTimeout(menuCopyTimer.current);
      menuCopyTimer.current = null;
    }
    setMenuCopied(false);
    setContextMenu(null);
  };

  useEffect(() => {
    return () => {
      if (menuCopyTimer.current !== null) {
        window.clearTimeout(menuCopyTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (mobile || folders.length === 0) return;
    const onResize = () => {
      setFolders((prev) =>
        prev.map((folder) => {
          const next = clampFolderPosition(
            folder.x,
            folder.y,
            window.innerWidth,
            window.innerHeight,
          );
          if (next.x === folder.x && next.y === folder.y) return folder;
          return { ...folder, x: next.x, y: next.y };
        }),
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [mobile, folders.length]);

  const handleContextMenuAction = (action: ContextMenuAction) => {
    if (action === "download") {
      closeContextMenu();
      handleDownload();
      return;
    }

    if (action === "new-folder") {
      if (contextMenu && folders.length < MAX_FOLDERS) {
        const nextNum = folders.length + 1;
        const label = nextNum === 1 ? "untitled folder" : "untitled folder " + nextNum;
        const pos = clampFolderPosition(
          contextMenu.x - FOLDER_ICON_WIDTH / 2,
          contextMenu.y - 32,
          window.innerWidth,
          window.innerHeight,
        );
        const id = "folder-" + nextNum;
        setFolders((prev) => [...prev, { id, label, x: pos.x, y: pos.y }]);
        setSelectedIcon(id);
      }
      closeContextMenu();
      return;
    }

    if (action === "copy-link") {
      void copyPageLink();
      setMenuCopied(true);
      if (menuCopyTimer.current !== null) {
        window.clearTimeout(menuCopyTimer.current);
      }
      menuCopyTimer.current = window.setTimeout(() => {
        menuCopyTimer.current = null;
        setMenuCopied(false);
        setContextMenu(null);
      }, 1000);
      return;
    }

    closeContextMenu();
    openWindow(action);
  };

  if (mobile) {
    return (
      <div className="page mobile-page">
        <div className="wallpaper" aria-hidden="true">
          <img src="/assets/clouds-wallpaper.webp" alt="" />
        </div>

        <header className="mobile-topbar">
          <p className="mobile-brand">AirCast</p>
          <svg className="mobile-topbar-icon" width={19.83} height={20} viewBox="0 0 19.83 20" fill="#ffffff" aria-hidden="true" focusable="false">
            <rect x="0" y="6.09" width="3.13" height="7.826" rx="1.565" />
            <rect x="5.57" y="3.04" width="3.13" height="13.913" rx="1.565" />
            <rect x="11.13" y="0" width="3.13" height="20" rx="1.565" />
            <rect x="16.7" y="4.35" width="3.13" height="11.304" rx="1.565" />
          </svg>
        </header>

        <main className="mobile-main">

          <section className="mobile-hero glass-panel">
            <h1>
              ONE MAC.
              <br />
              EVERY SPEAKER.
            </h1>
            <p className="mobile-hero-body">
              AirCast plays your music on every AirPlay speaker in the house at once, in
              sync, right from the Mac menu bar. Try it below.
            </p>
            <div className="mobile-hero-actions">
              <button type="button" className="btn btn-solid" onClick={() => void sendLink()}>
                Send the link to my Mac
              </button>
              <button type="button" className="btn btn-glass" onClick={() => void handleCopy()}>
                {copied ? "Copied" : "Copy link"}
              </button>
            </div>
            <p className="mobile-hero-note">
              AirCast is a Mac app. Open the link on your Mac to download it.
            </p>
          </section>

          <div className="mobile-preview">
            <Dropdown playing={playing} onPlayingChange={setPlaying} />
          </div>

          <nav className="mobile-dock glass-panel" aria-label="Desktop icons">
            {(
              [
                ["readme", "Read me"],
                ["features", "Features"],
                ["privacy", "Privacy"],
                ["support", "Support"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="desktop-icon"
                onClick={() => setSheet(id)}
              >
                <GlassIcon kind={id} />
                <span className="icon-label">{label}</span>
              </button>
            ))}
          </nav>
        </main>

        {sheet ? (
          <div className="sheet-layer">
            <button
              type="button"
              className="sheet-backdrop"
              aria-label="Close sheet"
              onClick={() => setSheet(null)}
            />
            <section
              className="mobile-sheet glass-panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby="sheet-title"
            >
              <header className="sheet-header">
                <h2 id="sheet-title">
                  {sheet === "readme"
                    ? "Read me"
                    : sheet === "features"
                      ? "Features"
                      : sheet === "privacy"
                        ? "Privacy"
                        : "Support"}
                </h2>
                <button type="button" className="sheet-close" onClick={() => setSheet(null)}>
                  Close
                </button>
              </header>
              {sheet === "readme" ? (
                <div className="sheet-body">
                  <p className="sheet-headline">
                    ONE MAC.
                    <br />
                    EVERY SPEAKER.
                  </p>
                  <p>
                    AirCast plays your music on every AirPlay speaker in the house at once,
                    in sync, right from the Mac menu bar. Try it below.
                  </p>
                </div>
              ) : (
                <div className="sheet-body info-sheet">
                  {sheet === "features" ? <FeaturesContent /> : null}
                  {sheet === "privacy" ? <PrivacyContent /> : null}
                  {sheet === "support" ? <SupportContent /> : null}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className="page desktop-page"
      onContextMenu={(event) => {
        const target = event.target as HTMLElement | null;
        if (!target) return;
        if (target.closest(".desktop-window, .dropdown-anchor, .menubar")) {
          return;
        }
        event.preventDefault();
        if (menuCopyTimer.current !== null) {
          window.clearTimeout(menuCopyTimer.current);
          menuCopyTimer.current = null;
        }
        setMenuCopied(false);
        setContextMenu({ x: event.clientX, y: event.clientY });
      }}
    >
      <div className="wallpaper" aria-hidden="true">
        <img src="/assets/clouds-wallpaper.webp" alt="" />
      </div>

      <AudioWave paused={!playing} />

      <header className="menubar">
        <nav className="menubar-left" aria-label="Primary">
          <span className="menubar-brand">AirCast</span>
          <button type="button" onClick={() => openWindow("features")}>
            Features
          </button>
          <button type="button" onClick={() => openWindow("privacy")}>
            Privacy
          </button>
          <button type="button" onClick={() => openWindow("support")}>
            Support
          </button>
        </nav>
        <div className="menubar-right">
          <button
            type="button"
            className="menu-app-icon"
            aria-label="AirCast menu"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((open) => !open)}
          >
            <MenuBars />
          </button>
          <time className="menubar-clock">{clock}</time>
        </div>
      </header>

      <div className="desktop-icons">
        <DesktopIcon
          id="readme"
          label="Read me"
          selected={selectedIcon === "readme"}
          onSelect={setSelectedIcon}
          onOpen={openIcon}
        />
        <DesktopIcon
          id="features"
          label="Features"
          selected={selectedIcon === "features"}
          onSelect={setSelectedIcon}
          onOpen={openIcon}
        />
        <DesktopIcon
          id="privacy"
          label="Privacy"
          selected={selectedIcon === "privacy"}
          onSelect={setSelectedIcon}
          onOpen={openIcon}
        />
        <DesktopIcon
          id="support"
          label="Support"
          selected={selectedIcon === "support"}
          onSelect={setSelectedIcon}
          onOpen={openIcon}
        />
        <DesktopIcon
          id="dmg"
          label="AirCast.dmg"
          selected={selectedIcon === "dmg"}
          onSelect={setSelectedIcon}
          onOpen={openIcon}
        />
      </div>

      {folders.map((folder) => (
        <button
          key={folder.id}
          type="button"
          className={
            "desktop-icon desktop-folder-icon" +
            (selectedIcon === folder.id ? " is-selected" : "") +
            (draggingFolder === folder.id ? " is-dragging" : "")
          }
          style={{ left: folder.x, top: folder.y }}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            folderDrag.current = { id: folder.id, startX: event.clientX, startY: event.clientY, originX: folder.x, originY: folder.y, moved: false };
          }}
          onPointerMove={(event) => {
            const d = folderDrag.current;
            if (!d || d.id !== folder.id) return;
            const dx = event.clientX - d.startX;
            const dy = event.clientY - d.startY;
            if (!d.moved) {
              if (Math.hypot(dx, dy) < 5) return;
              d.moved = true;
              setDraggingFolder(folder.id);
              setSelectedIcon(folder.id);
              setFolders((prev) => [...prev.filter((f) => f.id !== folder.id), ...prev.filter((f) => f.id === folder.id)]);
            }
            const next = clampFolderPosition(d.originX + dx, d.originY + dy, window.innerWidth, window.innerHeight);
            setFolders((prev) => prev.map((f) => (f.id === folder.id ? { ...f, x: next.x, y: next.y } : f)));
          }}
          onPointerUp={() => {
            const d = folderDrag.current;
            if (d && d.moved) suppressFolderClick.current = true;
            folderDrag.current = null;
            setDraggingFolder(null);
          }}
          onPointerCancel={() => {
            folderDrag.current = null;
            setDraggingFolder(null);
          }}
          onClick={() => {
            if (suppressFolderClick.current) {
              suppressFolderClick.current = false;
              return;
            }
            setSelectedIcon(folder.id);
            openWindow("folder");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              setSelectedIcon(folder.id);
              openWindow("folder");
            }
          }}
        >
          <GlassIcon kind="features" size={64} />
          <span className="icon-label">{folder.label}</span>
        </button>
      ))}

      {dropdownOpen ? (
        <div className="dropdown-anchor">
          <Dropdown
            onQuit={() => setDropdownOpen(false)}
            playing={playing}
            onPlayingChange={setPlaying}
          />
        </div>
      ) : null}

      {openWindows.map((item, rank) => {
        const meta = WINDOW_META[item.id];
        const style: CSSProperties = {
          left: item.x,
          top: item.y,
          width: meta.width,
          zIndex: 20 + rank, // windows stay in 20..~25, always below popover (9000) and menubar (9500)
        };
        return (
          <section
            key={item.id}
            ref={(node) => {
              windowNodes.current[item.id] = node;
            }}
            className={`desktop-window glass-panel${item.id === "features" || item.id === "privacy" || item.id === "support" ? " is-info-window" : ""}`}
            style={style}
            aria-labelledby={`${item.id}-title`}
            onPointerDown={() => bringToFront(item.id)}
          >
            <WindowChrome
              title={meta.title}
              titleId={`${item.id}-title`}
              onClose={() => closeWindow(item.id)}
              onFocus={() => bringToFront(item.id)}
              onDragStart={(event) => {
                const rect = event.currentTarget.parentElement?.getBoundingClientRect();
                if (!rect) return;
                drag.current = {
                  id: item.id,
                  dx: event.clientX - rect.left,
                  dy: event.clientY - rect.top,
                  width: rect.width,
                  height: rect.height,
                };
              }}
            >
              {item.id === "readme" ? (
                <div className="readme-content">
                  <h1>
                    ONE MAC.
                    <br />
                    EVERY SPEAKER.
                  </h1>
                  <p>
                    AirCast plays your music on every AirPlay speaker in the house at once,
                    in sync, right from the menu bar. Try it in the corner of this screen.
                  </p>
                  <div className="readme-actions">
                    <button type="button" className="btn btn-solid" onClick={handleDownload}>
                      Download for Mac
                    </button>
                    <button
                      type="button"
                      className="btn btn-glass"
                      onClick={() => openWindow("features")}
                    >
                      Open Features
                    </button>
                  </div>
                </div>
              ) : null}

              {item.id === "features" ? <FeaturesContent /> : null}
              {item.id === "privacy" ? <PrivacyContent /> : null}
              {item.id === "support" ? <SupportContent /> : null}

              {item.id === "install" ? (
                <div className="install-content">
                  <InstallStage playKey={installPlay} />
                  <p>Double-click AirCast.dmg on the desktop, or just press the button.</p>
                  <button type="button" className="btn btn-solid" onClick={startInstall}>
                    Download for Mac
                  </button>
                </div>
              ) : null}

              {item.id === "folder" ? (
                <div className="folder-note-content">
                  <h1>YOU FOUND IT.</h1>
                  <div className="folder-note-body">
                    <p>Thank you for poking around.</p>
                    <p>
                      I made AirCast because I wanted the music on my Mac in every room, no
                      matter which app it was playing in. I could not find a simple way to do
                      that, so I built one.
                    </p>
                    <p>
                      Enjoy the music.
                      <br />
                      Andraz
                    </p>
                  </div>
                </div>
              ) : null}
            </WindowChrome>
          </section>
        );
      })}

      {contextMenu ? (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          canCreateFolder={folders.length < MAX_FOLDERS}
          copied={menuCopied}
          onAction={handleContextMenuAction}
          onClose={closeContextMenu}
        />
      ) : null}
    </div>
  );
}

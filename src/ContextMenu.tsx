import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type ContextMenuAction =
  | "download"
  | "new-folder"
  | "readme"
  | "features"
  | "privacy"
  | "support"
  | "copy-link";

type MenuEntry =
  | { type: "item"; id: ContextMenuAction; label: string }
  | { type: "separator"; id: string };

const MENU_HEIGHT = 28;
const VIEWPORT_MARGIN = 8;
const FALLBACK_WIDTH = 220;
const FALLBACK_HEIGHT = 241;

function clampMenuPosition(
  x: number,
  y: number,
  width: number,
  height: number,
  viewportWidth: number,
  viewportHeight: number,
) {
  const minX = VIEWPORT_MARGIN;
  const maxX = Math.max(minX, viewportWidth - width - VIEWPORT_MARGIN);
  const minY = MENU_HEIGHT + VIEWPORT_MARGIN;
  const maxY = Math.max(minY, viewportHeight - height - VIEWPORT_MARGIN);
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

export function ContextMenu({
  x,
  y,
  canCreateFolder,
  copied,
  onAction,
  onClose,
}: {
  x: number;
  y: number;
  canCreateFolder: boolean;
  copied: boolean;
  onAction: (action: ContextMenuAction) => void;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [pos, setPos] = useState(() =>
    clampMenuPosition(
      x,
      y,
      FALLBACK_WIDTH,
      FALLBACK_HEIGHT,
      window.innerWidth,
      window.innerHeight,
    ),
  );

  const entries: MenuEntry[] = [
    { type: "item", id: "download", label: "Download AirCast" },
    { type: "separator", id: "sep-1" },
    { type: "item", id: "new-folder", label: "New Folder" },
    { type: "separator", id: "sep-2" },
    { type: "item", id: "readme", label: "Read me" },
    { type: "item", id: "features", label: "Features" },
    { type: "item", id: "privacy", label: "Privacy" },
    { type: "item", id: "support", label: "Support" },
    { type: "separator", id: "sep-3" },
    { type: "item", id: "copy-link", label: copied ? "Copied" : "Copy link" },
  ];

  const items = entries.filter(
    (entry): entry is Extract<MenuEntry, { type: "item" }> => entry.type === "item",
  );

  useLayoutEffect(() => {
    const node = menuRef.current;
    const width = node?.offsetWidth ?? FALLBACK_WIDTH;
    const height = node?.offsetHeight ?? FALLBACK_HEIGHT;
    setPos(
      clampMenuPosition(
        x,
        y,
        width,
        height,
        window.innerWidth,
        window.innerHeight,
      ),
    );
  }, [x, y]);

  useEffect(() => {
    menuRef.current?.focus({ preventScroll: true });
    setActiveIndex(-1);
  }, [x, y]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (menuRef.current && target && menuRef.current.contains(target)) return;
      onClose();
    };
    const onScroll = () => onClose();
    const onResize = () => onClose();
    const onBlur = () => onClose();

    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("blur", onBlur);
    };
  }, [onClose]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key === "ArrowDown") {
        event.preventDefault();
        const next = activeIndex < items.length - 1 ? activeIndex + 1 : 0;
        setActiveIndex(next);
        itemRefs.current[next]?.focus({ preventScroll: true });
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        const next = activeIndex > 0 ? activeIndex - 1 : items.length - 1;
        setActiveIndex(next);
        itemRefs.current[next]?.focus({ preventScroll: true });
        return;
      }

      if (event.key === "Home") {
        event.preventDefault();
        setActiveIndex(0);
        itemRefs.current[0]?.focus({ preventScroll: true });
        return;
      }

      if (event.key === "End") {
        event.preventDefault();
        const last = items.length - 1;
        setActiveIndex(last);
        itemRefs.current[last]?.focus({ preventScroll: true });
        return;
      }

      if ((event.key === "Enter" || event.key === " ") && activeIndex >= 0) {
        const chosen = items[activeIndex];
        if (!chosen) return;
        event.preventDefault();
        if (chosen.id === "new-folder" && !canCreateFolder) return;
        onAction(chosen.id);
      }
    };

    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [activeIndex, canCreateFolder, items, onAction, onClose]);

  let itemIdx = -1;

  return (
    <div
      ref={menuRef}
      className="context-menu glass-panel"
      role="menu"
      aria-label="Desktop actions"
      tabIndex={-1}
      style={{ left: pos.x, top: pos.y }}
      onContextMenu={(event) => event.preventDefault()}
      onMouseLeave={() => setActiveIndex(-1)}
    >
      {entries.map((entry) => {
        if (entry.type === "separator") {
          return (
            <div
              key={entry.id}
              className="context-menu-separator"
              role="separator"
              aria-orientation="horizontal"
            >
              <span />
            </div>
          );
        }

        itemIdx += 1;
        const currentIdx = itemIdx;
        const disabled = entry.id === "new-folder" && !canCreateFolder;
        const active = activeIndex === currentIdx;
        const cls =
          "context-menu-item" +
          (active ? " is-active" : "") +
          (disabled ? " is-disabled" : "");

        return (
          <button
            key={entry.id}
            ref={(el) => {
              itemRefs.current[currentIdx] = el;
            }}
            type="button"
            role="menuitem"
            aria-disabled={disabled || undefined}
            className={cls}
            onMouseEnter={() => setActiveIndex(currentIdx)}
            onFocus={() => setActiveIndex(currentIdx)}
            onClick={() => {
              if (disabled) return;
              onAction(entry.id);
            }}
          >
            <span>{entry.label}</span>
          </button>
        );
      })}
    </div>
  );
}

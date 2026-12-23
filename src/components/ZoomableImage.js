"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const MIN = 1;
const MAX = 5;

const WIDTHS = [480, 800, 1200, 1600];

/** Inline view only: the zoom overlay keeps the original so text stays sharp. */
function inlineSrcSet(src) {
  if (!src || !src.includes("cdn.sanity.io/images/")) return undefined;
  const base = src.split("?")[0];
  return WIDTHS.map((w) => `${base}?w=${w}&fit=max&auto=format ${w}w`).join(", ");
}

export default function ZoomableImage({ src, alt, className = "", sizes = "100vw" }) {
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const stageRef = useRef(null);
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const dragRef = useRef(null);

  const reset = useCallback(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    reset();
  }, [reset]);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus({ preventScroll: true });

    // Capture phase: the dialog sits above the menu pager and flipbook, so their
    // arrow and Escape handlers must not react while it is open.
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.stopPropagation();
      } else if (e.key === "Tab") {
        const buttons = dialogRef.current?.querySelectorAll("button");
        if (!buttons?.length) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        const active = document.activeElement;
        if (!dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prev;
      trigger?.focus({ preventScroll: true });
    };
  }, [open, close]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !open) return;
    const onWheel = (e) => {
      e.preventDefault();
      setScale((s) => Math.min(MAX, Math.max(MIN, +(s - e.deltaY * 0.002).toFixed(3))));
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [open]);

  const zoomBy = (delta) => {
    setScale((s) => {
      const next = Math.min(MAX, Math.max(MIN, +(s + delta).toFixed(3)));
      if (next === 1) setPos({ x: 0, y: 0 });
      return next;
    });
  };

  const onPointerDown = (e) => {
    if (scale <= 1) return;
    e.preventDefault();
    dragRef.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y };
    setDragging(true);
    e.target.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    setPos({ x: d.ox + (e.clientX - d.x), y: d.oy + (e.clientY - d.y) });
  };

  const onPointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const onDoubleClick = () => {
    if (scale > 1) reset();
    else {
      setScale(2);
      setPos({ x: 0, y: 0 });
    }
  };

  return (
    <>
      <img
        ref={triggerRef}
        src={src}
        srcSet={inlineSrcSet(src)}
        sizes={sizes}
        alt={alt}
        className={`${className} cursor-zoom-in focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-terracotta`}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        data-cursor="ZOOM"
        onClick={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          setOpen(true);
        }}
        loading="lazy"
        decoding="async"
      />
      {open &&
        createPortal(
          <div
            ref={dialogRef}
            className="fixed inset-0 z-[10000] flex flex-col bg-black/95"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label={alt}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3" onClick={(e) => e.stopPropagation()}>
              <span className="truncate text-label-caps-sm uppercase tracking-widest text-white/70">{alt}</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => zoomBy(-0.5)}
                  className="h-9 w-9 border border-white/30 text-white transition-colors hover:bg-white hover:text-black"
                >
                  −
                </button>
                <span className="w-14 text-center text-body-sm tabular-nums text-white/80">{Math.round(scale * 100)}%</span>
                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => zoomBy(0.5)}
                  className="h-9 w-9 border border-white/30 text-white transition-colors hover:bg-white hover:text-black"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="ml-2 h-9 border border-white/30 px-3 text-label-caps-sm uppercase tracking-widest text-white transition-colors hover:bg-white hover:text-black"
                >
                  Reset
                </button>
                <button
                  ref={closeRef}
                  type="button"
                  aria-label="Close"
                  onClick={close}
                  className="ml-2 h-9 w-9 border border-white/30 text-white transition-colors hover:bg-white hover:text-black"
                >
                  ×
                </button>
              </div>
            </div>

            <div
              ref={stageRef}
              className="flex min-h-0 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={src}
                alt={alt}
                draggable={false}
                onDoubleClick={onDoubleClick}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="max-h-full max-w-full select-none"
                style={{
                  transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
                  cursor: scale > 1 ? (dragging ? "grabbing" : "grab") : "zoom-in",
                  transformOrigin: "center",
                  transition: dragging ? "none" : "transform 0.15s ease-out",
                }}
              />
            </div>

            <div className="border-t border-white/15 px-4 py-3 text-center text-body-sm text-white/50" onClick={(e) => e.stopPropagation()}>
              Scroll to zoom · Drag to pan · Double-click to reset · Esc to close
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

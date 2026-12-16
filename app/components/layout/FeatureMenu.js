"use client";

import { useEffect, useRef, useState } from "react";
import { EllipsisVertical } from "lucide-react";
import { NavIcon, goToFeature } from "@/components/layout/nav-icons";

// Phone-only "⋮" menu: lists every feature (the tab pill is hidden on phones).
export default function FeatureMenu({ sections, active, onSelect }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (box.current && !box.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="hdr-menu" ref={box}>
      <button
        type="button"
        className="hdr-icon"
        onClick={() => setOpen((o) => !o)}
        aria-label="Features menu"
        aria-haspopup="menu"
        aria-expanded={open}
        title="Features"
      >
<EllipsisVertical aria-hidden="true" />
      </button>
      {open && (
        <div className="hdr-menu-panel" role="menu" aria-label="Features">
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              role="menuitem"
              className={s.id === active ? "on" : ""}
              onClick={() => {
                setOpen(false);
                goToFeature(s.id, onSelect);
              }}
            >
              <span className="nav-ico">
                <NavIcon name={s.icon} />
              </span>
              <span className="hdr-menu-lbl">{s.label}</span>
              {s.id === active && <span className="hdr-menu-dot" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

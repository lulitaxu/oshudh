"use client";

import { Map } from "lucide-react";
import FeatureNav from "@/components/layout/FeatureNav";
import FeatureMenu from "@/components/layout/FeatureMenu";

// Top bar: logo (home), feature tabs (results only), map icon for pharmacies.
export default function Header({
  showNav,
  sections,
  activeSection,
  onSelectSection,
  onHome,
  homeDisabled,
  onOpenPharmacies,
  onScanAgain,
}) {
  return (
    <header className="top">
      <button
        type="button"
        className="brand brand-home"
        onClick={onHome}
        disabled={homeDisabled}
        aria-label="Oshudh home, scan a prescription"
        title="Home"
      >
        <img className="brand-mark" src="/icon.svg" alt="" aria-hidden="true" />
        Oshudh<small>ওষুধ</small>
      </button>
      <div className="hdr-nav">
        {showNav && (
          <FeatureNav
            sections={sections}
            active={activeSection}
            onSelect={onSelectSection}
          />
        )}
      </div>
      <div className="hdr-end">
        <button
          className="hdr-icon"
          onClick={onOpenPharmacies}
          aria-label="Pharmacies on map"
          title="Pharmacies near you"
        >
<Map aria-hidden="true" />
        </button>
        {showNav && (
          <FeatureMenu
            sections={sections}
            active={activeSection}
            onSelect={onSelectSection}
          />
        )}
      </div>
    </header>
  );
}

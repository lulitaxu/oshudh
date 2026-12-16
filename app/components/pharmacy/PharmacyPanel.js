"use client";

import * as Dialog from "@radix-ui/react-dialog";
import PharmacyFinder from "@/components/pharmacy/PharmacyFinder";

// Opened from the map icon in the top bar. Shows every pharmacy near the user.
// Radix Dialog provides the focus trap, Escape and scroll lock.
export default function PharmacyPanel({ medicines, onClose }) {
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="sd-backdrop">
          <Dialog.Content
            className="sd"
            aria-label="Pharmacies near you"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sd-head">
              <Dialog.Title asChild>
                <h2>Pharmacies</h2>
              </Dialog.Title>
              <div className="sd-tools">
                <Dialog.Close asChild>
                  <button className="sp-close" aria-label="Close pharmacies">
                    ×
                  </button>
                </Dialog.Close>
              </div>
            </div>
            <Dialog.Description
              style={{
                position: "absolute",
                width: 1,
                height: 1,
                overflow: "hidden",
                clip: "rect(0 0 0 0)",
                whiteSpace: "nowrap",
              }}
            >
              Pharmacies near your location, with phone numbers to call and
              ask about your medicines.
            </Dialog.Description>
            <div className="sd-block">
              <PharmacyFinder medicines={medicines} />
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

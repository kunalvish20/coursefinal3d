"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { useEditorStore } from "@/bento/stores/editor-store";
import { useTrayStore } from "@/bento/stores/tray-store";
import type { TrayConfig } from "@/bento/features/tray/types/tray";
import { ProductPreview } from "./ProductPreview";

const products = [
  ["Partition", "Configurable dividers"],
  ["Box", "Screw-on lid"],
  ["Wall Tray", "Screw mounting holes"],
  ["Carrying Tray", "Integrated handle"],
  ["Box (No Hardware)", "Lift-off lid"],
  ["Gridfinity", "42 mm modular footprint"],
  ["Slide Box", "Rail-guided lid"],
  ["Folding Box", "Flat print with hinged lid"],
  ["Folding Tray", "Flat print with fold-up walls"],
] as const;
export function ProductGallery() {
  const open = useEditorStore((s) => s.productGalleryOpen);
  const setOpen = useEditorStore((s) => s.setProductGalleryOpen);
  const currentProduct = useTrayStore((s) => s.config.product ?? "Partition");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (open && element && !element.open) element.showModal();
    if (!open && element?.open) element.close();
  }, [open]);
  function selectProduct(product: NonNullable<TrayConfig["product"]>) {
    const { config, replaceConfig } = useTrayStore.getState();
    replaceConfig({ ...config, product }, true);
    useEditorStore.getState().setWorkspaceMode("size");
    setOpen(false);
  }
  return (
    <dialog ref={dialog} className="product-gallery" aria-labelledby="product-gallery-title"
      onCancel={(event) => { event.preventDefault(); setOpen(false); }}
      onClick={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <header>
        <h2 id="product-gallery-title">Choose a product</h2>
        <button onClick={() => setOpen(false)} aria-label="Close product gallery"><X /></button>
      </header>
      <div className="product-grid">
        {products.map(([name, badge]) => (
          <button key={name} aria-pressed={currentProduct === name}
            onClick={() => selectProduct(name)}>
            <span className="product-preview"><ProductPreview product={name} /></span>
            <span><strong>{name}</strong><small>{badge}</small></span>
          </button>
        ))}
      </div>
    </dialog>
  );
}

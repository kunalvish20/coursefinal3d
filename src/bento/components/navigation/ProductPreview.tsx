import type { TrayConfig } from "@/bento/features/tray/types/tray";

export function ProductPreview({ product }: { product: NonNullable<TrayConfig["product"]> }) {
  const folding = product === "Folding Box" || product === "Folding Tray";
  const lid = product === "Box" || product === "Box (No Hardware)" || product === "Slide Box";
  const color = product === "Wall Tray" ? "#ad6145" : product === "Gridfinity" ? "#377b73" : "#3e71ab";

  return (
    <svg viewBox="0 0 160 88" aria-hidden="true">
      <ellipse cx="80" cy="71" rx="58" ry="9" fill="#182b3c" opacity=".09" />
      {folding ? (
        <g transform="translate(78 47) matrix(1 .39 -1 .39 0 0)" stroke="#27547d" strokeWidth="1.25" strokeLinejoin="round">
          <path fill="#669bd3" d="M-22-17h44v34h-44z M-22-31h44v14h-44z M-22 17h44v14h-44z M-36-17h14v34h-14z M22-17h14v34h-14z" />
          {product === "Folding Box" && <path fill="#96bce4" d="M-22-54h44v23h-44z" />}
        </g>
      ) : (
        <g stroke="#20364a" strokeOpacity=".3" strokeLinejoin="round">
          <path fill={color} d="M28 43 80 23 132 43 132 59 80 79 28 59Z" />
          <path fill="#172c40" opacity=".32" d="M80 63 132 43 132 59 80 79Z" />
          <path fill="#b6cadd" d="M28 43 80 23 132 43 80 63Z" />
          <path fill="#365370" d="M38 43 80 27 122 43 80 59Z" />
          {product === "Partition" && <path d="m59 35 42 16m0-16L59 51" fill="none" stroke="#b6cadd" strokeOpacity="1" strokeWidth="3" />}
          {product === "Wall Tray" && <path fillRule="evenodd" fill={color} d="m39 40 41-16V11L39 27Z m9-8a2 2 0 1 0 4 0 2 2 0 0 0-4 0m20-8a2 2 0 1 0 4 0 2 2 0 0 0-4 0" />}
          {product === "Carrying Tray" && <path d="m57 49 0-17q0-5 6-7l30-11q7-2 7 5v14" fill="none" stroke={color} strokeOpacity="1" strokeWidth="6" />}
          {product === "Gridfinity" && <path d="m45 65v4l12 5v-4m43 1v4l14-5v-4" fill="none" stroke="#214b46" strokeOpacity="1" strokeWidth="3" />}
          {lid && <path fill={product === "Box (No Hardware)" ? "#86a89b" : "#87aed6"} d={product === "Slide Box" ? "m63 31 45-17 39 15-45 17Z" : "M33 27 80 9 127 27v5L80 50 33 32Z"} />}
          {product === "Box" && <path d="m46 29 3-1m62 2 3-1" stroke="#20364a" strokeOpacity="1" strokeWidth="3" strokeLinecap="round" />}
        </g>
      )}
    </svg>
  );
}

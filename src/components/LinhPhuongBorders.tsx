import React from "react";

export type BorderStyleId =
  | "classic"
  | "obsidian-gold"
  | "jade-emerald"
  | "sapphire-royal"
  | "imperial-gold"
  | "royal-plum"
  | "vermilion-bright"
  | "bronze-antique";

export interface BorderPreset {
  id: BorderStyleId;
  name: string;
  subtitle: string;
  frameImageUrl: string | null; // null = classic (baked into clean base)
  previewImageUrl: string;
  railPattern?: "none" | "hoivan" | "diamond" | "beaded";
  accentGold: string;
}

export const BORDER_PRESETS: BorderPreset[] = [
  {
    id: "classic",
    name: "Chu Sa Cổ Điển",
    subtitle: "Nguyên bản đỏ thẫm vân mây",
    frameImageUrl: null,
    previewImageUrl: "/assets/linh-phuong-base-v5.png",
    railPattern: "none",
    accentGold: "#fde047",
  },
  {
    id: "obsidian-gold",
    name: "Huyền Vũ Hắc Kim",
    subtitle: "Đen tuyền khảm vàng Hồi Văn",
    frameImageUrl: "/assets/frames/obsidian-gold.png?v=5",
    previewImageUrl: "/assets/frames/obsidian-gold.png?v=5",
    railPattern: "hoivan",
    accentGold: "#fde047",
  },
  {
    id: "jade-emerald",
    name: "Thanh Long Bích Ngọc",
    subtitle: "Ngọc bích cung đình vân vàng",
    frameImageUrl: "/assets/frames/jade-emerald.png?v=5",
    previewImageUrl: "/assets/frames/jade-emerald.png?v=5",
    railPattern: "none",
    accentGold: "#fef08a",
  },
  {
    id: "sapphire-royal",
    name: "Thanh Hoa Lưu Ly",
    subtitle: "Lam ngọc hoàng triều nạm châu",
    frameImageUrl: "/assets/frames/sapphire-royal.png?v=5",
    previewImageUrl: "/assets/frames/sapphire-royal.png?v=5",
    railPattern: "beaded",
    accentGold: "#fef08a",
  },
  {
    id: "imperial-gold",
    name: "Hoàng Kim Long Bào",
    subtitle: "Vàng hổ phách chạm Hồi Văn",
    frameImageUrl: "/assets/frames/imperial-gold.png?v=5",
    previewImageUrl: "/assets/frames/imperial-gold.png?v=5",
    railPattern: "hoivan",
    accentGold: "#fef9c3",
  },
  {
    id: "royal-plum",
    name: "Tử Vi Cung Đình",
    subtitle: "Tím quý tộc hoa văn gấm",
    frameImageUrl: "/assets/frames/royal-plum.png?v=5",
    previewImageUrl: "/assets/frames/royal-plum.png?v=5",
    railPattern: "diamond",
    accentGold: "#fef08a",
  },
  {
    id: "vermilion-bright",
    name: "Chu Tước Đỏ Son",
    subtitle: "Son đỏ lễ hội vân mây vàng",
    frameImageUrl: "/assets/frames/vermilion-bright.png?v=5",
    previewImageUrl: "/assets/frames/vermilion-bright.png?v=5",
    railPattern: "none",
    accentGold: "#fef08a",
  },
  {
    id: "bronze-antique",
    name: "Thanh Đồng Cổ Tự",
    subtitle: "Đồng cổ chạm khắc truyền thống",
    frameImageUrl: "/assets/frames/bronze-antique.png?v=5",
    previewImageUrl: "/assets/frames/bronze-antique.png?v=5",
    railPattern: "diamond",
    accentGold: "#fcd34d",
  },
];

/** Renders the high-res sculpted frame PNG + optional subtle carved gold rail accents cleanly inside the side rails */
export const CustomSvgBorderOverlay: React.FC<{ preset: BorderPreset }> = ({ preset }) => {
  if (!preset.frameImageUrl) return null;

  const uid = `lp-rail-${preset.id}`;

  return (
    <g pointerEvents="none">
      {/* Real sculpted 4-corner clouds & frame perimeter */}
      <image
        data-frame-layer={preset.frameImageUrl}
        href={preset.frameImageUrl}
        x={0}
        y={0}
        width={1632}
        height={2184}
        preserveAspectRatio="none"
      />

      {/* Optional crisp continuous carved gold rail accents strictly along straight rails (clear of corners & midpoints) */}
      {preset.railPattern && preset.railPattern !== "none" && (
        <g opacity={0.62}>
          <defs>
            <pattern id={`${uid}-h`} width="44" height="22" patternUnits="userSpaceOnUse">
              {preset.railPattern === "hoivan" ? (
                <path
                  d="M 2 18 L 2 4 L 36 4 L 36 16 L 14 16 L 14 9 L 26 9"
                  fill="none"
                  stroke={preset.accentGold}
                  strokeWidth={2}
                />
              ) : preset.railPattern === "diamond" ? (
                <path
                  d="M 0 11 L 11 3 L 22 11 L 11 19 Z M 22 11 L 33 3 L 44 11 L 33 19 Z"
                  fill="none"
                  stroke={preset.accentGold}
                  strokeWidth={1.8}
                />
              ) : (
                <g fill={preset.accentGold}>
                  <circle cx={11} cy={11} r={3.5} />
                  <circle cx={33} cy={11} r={3.5} />
                </g>
              )}
            </pattern>
            <pattern id={`${uid}-v`} width="22" height="44" patternUnits="userSpaceOnUse">
              {preset.railPattern === "hoivan" ? (
                <path
                  d="M 18 2 L 4 2 L 4 36 L 16 36 L 16 14 L 9 14 L 9 26"
                  fill="none"
                  stroke={preset.accentGold}
                  strokeWidth={2}
                />
              ) : preset.railPattern === "diamond" ? (
                <path
                  d="M 11 0 L 3 11 L 11 22 L 19 11 Z M 11 22 L 3 33 L 11 44 L 19 33 Z"
                  fill="none"
                  stroke={preset.accentGold}
                  strokeWidth={1.8}
                />
              ) : (
                <g fill={preset.accentGold}>
                  <circle cx={11} cy={11} r={3.5} />
                  <circle cx={11} cy={33} r={3.5} />
                </g>
              )}
            </pattern>
          </defs>

          {/* Left rail segments (above & below midpoint ornament) */}
          <rect x={28} y={310} width={22} height={680} fill={`url(#${uid}-v)`} />
          <rect x={28} y={1195} width={22} height={680} fill={`url(#${uid}-v)`} />

          {/* Right rail segments */}
          <rect x={1582} y={310} width={22} height={680} fill={`url(#${uid}-v)`} />
          <rect x={1582} y={1195} width={22} height={680} fill={`url(#${uid}-v)`} />

          {/* Top rail */}
          <rect x={420} y={24} width={792} height={22} fill={`url(#${uid}-h)`} />

          {/* Bottom rail segments (left & right of bottom midpoint ornament) */}
          <rect x={420} y={2136} width={300} height={22} fill={`url(#${uid}-h)`} />
          <rect x={912} y={2136} width={300} height={22} fill={`url(#${uid}-h)`} />
        </g>
      )}
    </g>
  );
};

/** Live cropped top-left corner thumbnail directly showing the sculpted cloud & material of each preset */
export const BorderPresetThumbnail: React.FC<{ preset: BorderPreset }> = ({ preset }) => (
  <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-amber-300/80 shadow-sm bg-[#fde047]">
    <svg viewBox="0 0 380 300" className="w-full h-full block">
      <rect x={0} y={0} width={380} height={300} fill="#fde047" />
      <image
        href={preset.previewImageUrl}
        x={0}
        y={0}
        width={1632}
        height={2184}
        preserveAspectRatio="none"
      />
    </svg>
  </div>
);

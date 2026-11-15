import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import {
  RotateCcw,
  Download,
  Check,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Frame,
} from "lucide-react";
import {
  BORDER_PRESETS,
  BorderStyleId,
  CustomSvgBorderOverlay,
  BorderPresetThumbnail,
} from "./LinhPhuongBorders";
import {
  LINH_PHUONG_TEMPLATES,
  LinhPhuongTemplateId,
  HexagramBars,
  RadialArmState,
  CornerHexState,
  getTemplatePreset,
} from "./LinhPhuongTemplates";

interface TemplateInstanceState {
  title: string;
  borderStyle: BorderStyleId;
  radials: RadialArmState[];
  corners: CornerHexState[];
}

interface LinhPhuongMultiState {
  activeTemplateId: LinhPhuongTemplateId;
  templates: Record<LinhPhuongTemplateId, TemplateInstanceState>;
}

const STORAGE_KEY_V4 = "linh_phuong_diagram_v4";
const STORAGE_KEY_V3 = "linh_phuong_diagram_v3";

const INNER_RADIAL_D = [-329, -308, -288, -267, -246, -226] as const;
const OUTER_RADIAL_D = [-502, -476, -450, -416, -390, -364] as const;

// Fixed uniform bar dimensions for ALL corner hexagrams (never squished when adding hào)
const CORNER_BAR_HEIGHT = 15.5;
const CORNER_BAR_STEP = 20;

const createTemplateInstance = (templateId: LinhPhuongTemplateId): TemplateInstanceState => {
  const preset = getTemplatePreset(templateId);
  return {
    title: preset.defaultTitle,
    borderStyle: "classic",
    radials: preset.createDefaultRadials(),
    corners: preset.createDefaultCorners(),
  };
};

const createInitialMultiState = (): LinhPhuongMultiState => ({
  activeTemplateId: "ram-2027",
  templates: {
    "ram-2027": createTemplateInstance("ram-2027"),
    "ong-tao-2026": createTemplateInstance("ong-tao-2026"),
    "giao-thua-2027": createTemplateInstance("giao-thua-2027"),
    "tac-phuc-2027": createTemplateInstance("tac-phuc-2027"),
  },
});

/** Single faceted crimson hào bar */
const SvgHaoBar: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  gapRatio?: number;
  isYang: boolean;
  isHighlighted?: boolean;
  onClick: () => void;
  onHover?: () => void;
}> = ({
  x,
  y,
  width,
  height,
  gapRatio = 0.09,
  isYang,
  isHighlighted,
  onClick,
  onHover,
}) => {
  const gapWidth = width * gapRatio;
  const segWidth = (width - gapWidth) / 2;

  const renderFacetBar = (bx: number, bw: number) => (
    <g>
      <rect x={bx} y={y} width={bw} height={height} fill="url(#rubyBevelGrad)" />
      <rect
        x={bx}
        y={y}
        width={bw}
        height={Math.max(1.8, height * 0.2)}
        fill="#ef4444"
        fillOpacity={0.75}
      />
      <rect
        x={bx}
        y={y + height - Math.max(1.8, height * 0.22)}
        width={bw}
        height={Math.max(1.8, height * 0.22)}
        fill="#6b0709"
        fillOpacity={0.85}
      />
      <rect x={bx} y={y} width={2} height={height} fill="#f87171" fillOpacity={0.4} />
      <rect x={bx + bw - 2} y={y} width={2} height={height} fill="#5c0608" fillOpacity={0.7} />
    </g>
  );

  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onMouseEnter={onHover}
      className="cursor-pointer group"
      role="button"
      tabIndex={0}
      aria-label={isYang ? "Hào Dương — nhấn để đổi sang Âm" : "Hào Âm — nhấn để đổi sang Dương"}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <rect
        x={x - 5}
        y={y - 3}
        width={width + 10}
        height={height + 6}
        fill="transparent"
        rx={2}
      />
      <rect
        x={x - 3}
        y={y - 2.5}
        width={width + 6}
        height={height + 5}
        rx={2}
        fill={isHighlighted ? "rgba(255, 255, 255, 0.2)" : "transparent"}
        stroke={isHighlighted ? "#fef9c3" : "transparent"}
        strokeWidth={2}
        className="transition-all duration-150 group-hover:stroke-[#fef9c3] group-hover:fill-[rgba(255,255,255,0.16)]"
      />
      {isYang ? (
        renderFacetBar(x, width)
      ) : (
        <>
          {renderFacetBar(x, segWidth)}
          {renderFacetBar(x + segWidth + gapWidth, segWidth)}
        </>
      )}
    </g>
  );
};

/** Compact +/- SVG pill pair used on canvas (auto-stripped when exporting PNG) */
const SvgPlusMinusChip: React.FC<{
  x: number;
  y: number;
  canAdd: boolean;
  canSub: boolean;
  addLabel?: string;
  onAdd: () => void;
  onSub: () => void;
}> = ({ x, y, canAdd, canSub, addLabel = "+ Hào", onAdd, onSub }) => (
  <g data-no-export="true" transform={`translate(${x}, ${y})`}>
    <g
      onClick={(e) => {
        e.stopPropagation();
        onAdd();
      }}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label="Thêm 1 hào"
    >
      <rect
        x={-48}
        y={-13}
        width={62}
        height={26}
        rx={13}
        fill={canAdd ? "#b91c1c" : "#94a3b8"}
        stroke="#fef08a"
        strokeWidth={2}
      />
      <text
        x={-17}
        y={5}
        textAnchor="middle"
        fill="#ffffff"
        fontSize={14}
        fontWeight={800}
        fontFamily="sans-serif"
      >
        {addLabel}
      </text>
    </g>
    <g
      onClick={(e) => {
        e.stopPropagation();
        onSub();
      }}
      className="cursor-pointer"
      role="button"
      tabIndex={0}
      aria-label="Bớt 1 hào"
    >
      <rect
        x={18}
        y={-13}
        width={30}
        height={26}
        rx={13}
        fill={canSub ? "#ffffff" : "#cbd5e1"}
        stroke="#b91c1c"
        strokeWidth={2}
      />
      <text
        x={33}
        y={5}
        textAnchor="middle"
        fill="#991b1b"
        fontSize={17}
        fontWeight={800}
        fontFamily="sans-serif"
      >
        −
      </text>
    </g>
  </g>
);

export const LinhPhuongDiagram: React.FC = () => {
  const [multiState, setMultiState] = useState<LinhPhuongMultiState>(() => {
    const base = createInitialMultiState();
    try {
      const savedV4 = localStorage.getItem(STORAGE_KEY_V4);
      if (savedV4) {
        const parsed = JSON.parse(savedV4);
        if (parsed && parsed.templates) {
          const mergedTemplates = { ...base.templates };
          for (const tpl of LINH_PHUONG_TEMPLATES) {
            const savedTpl = parsed.templates[tpl.id];
            if (
              savedTpl &&
              typeof savedTpl.title === "string" &&
              Array.isArray(savedTpl.radials) &&
              Array.isArray(savedTpl.corners) &&
              savedTpl.corners.length === 4 &&
              typeof savedTpl.corners[0]?.upperBottomRowY === "number"
            ) {
              const validBorder = BORDER_PRESETS.some((p) => p.id === savedTpl.borderStyle);
              mergedTemplates[tpl.id] = {
                ...savedTpl,
                borderStyle: validBorder ? savedTpl.borderStyle : "classic",
              };
            }
          }
          const validActive = LINH_PHUONG_TEMPLATES.some((t) => t.id === parsed.activeTemplateId);
          return {
            activeTemplateId: validActive ? parsed.activeTemplateId : "ram-2027",
            templates: mergedTemplates,
          };
        }
      }

      const savedV3 = localStorage.getItem(STORAGE_KEY_V3);
      if (savedV3) {
        const parsedV3 = JSON.parse(savedV3);
        if (
          parsedV3 &&
          typeof parsedV3.title === "string" &&
          Array.isArray(parsedV3.radials) &&
          Array.isArray(parsedV3.corners) &&
          parsedV3.corners.length === 4
        ) {
          const defCorners = base.templates["ram-2027"].corners;
          const validBorder = BORDER_PRESETS.some((p) => p.id === parsedV3.borderStyle);
          base.templates["ram-2027"] = {
            title: parsedV3.title,
            borderStyle: validBorder ? parsedV3.borderStyle : "classic",
            radials: parsedV3.radials,
            corners: defCorners.map((dc, idx) => ({
              ...dc,
              upperBars: Array.isArray(parsedV3.corners[idx]?.upperBars)
                ? parsedV3.corners[idx].upperBars
                : dc.upperBars,
              lowerBars: Array.isArray(parsedV3.corners[idx]?.lowerBars)
                ? parsedV3.corners[idx].lowerBars
                : dc.lowerBars,
            })),
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return base;
  });

  const activeTemplateId = multiState.activeTemplateId;
  const activeTemplate = getTemplatePreset(activeTemplateId);
  const state = multiState.templates[activeTemplateId];

  const updateActiveTemplate = useCallback(
    (updater: (prev: TemplateInstanceState) => TemplateInstanceState) => {
      setMultiState((prev) => ({
        ...prev,
        templates: {
          ...prev.templates,
          [prev.activeTemplateId]: updater(prev.templates[prev.activeTemplateId]),
        },
      }));
    },
    []
  );

  const [isEditingTitleInline, setIsEditingTitleInline] = useState(false);
  const [showBorderPicker, setShowBorderPicker] = useState(false);
  const [activeBarKey, setActiveBarKey] = useState<string | null>(null);
  const [activeCornerIdx, setActiveCornerIdx] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, panX: 0, panY: 0 });
  const pinchRef = useRef<{ dist: number; startZoom: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const inlineInputRef = useRef<HTMLInputElement | null>(null);
  const borderPickerRef = useRef<HTMLDivElement | null>(null);
  const cornerHideTimerRef = useRef<number | null>(null);
  const titleTextRef = useRef<SVGTextElement | null>(null);
  const [measuredTitleScaleX, setMeasuredTitleScaleX] = useState<number | null>(null);

  const touchCornerControls = useCallback((cornerIdx: number) => {
    setActiveCornerIdx(cornerIdx);
    if (cornerHideTimerRef.current) {
      window.clearTimeout(cornerHideTimerRef.current);
    }
    cornerHideTimerRef.current = window.setTimeout(() => {
      setActiveCornerIdx(null);
      setActiveBarKey((prev) => (prev?.startsWith(`corner-${cornerIdx}-`) ? null : prev));
    }, 4000);
  }, []);

  const clearCornerControls = useCallback(() => {
    if (cornerHideTimerRef.current) {
      window.clearTimeout(cornerHideTimerRef.current);
      cornerHideTimerRef.current = null;
    }
    setActiveCornerIdx(null);
    setActiveBarKey(null);
  }, []);

  useEffect(() => {
    return () => {
      if (cornerHideTimerRef.current) {
        window.clearTimeout(cornerHideTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_V4, JSON.stringify(multiState));
    } catch {
      // ignore storage errors
    }
  }, [multiState]);

  useEffect(() => {
    if (isEditingTitleInline && inlineInputRef.current) {
      inlineInputRef.current.focus();
      inlineInputRef.current.select();
    }
  }, [isEditingTitleInline]);

  // Clamp strictly within image perimeter so panning never exposes blank margins
  const clampPan = useCallback((nx: number, ny: number, targetZoom: number) => {
    if (targetZoom <= 1) return { x: 0, y: 0 };
    const box = viewportRef.current?.getBoundingClientRect();
    if (!box) return { x: nx, y: ny };
    const maxX = ((targetZoom - 1) * box.width) / 2;
    const maxY = ((targetZoom - 1) * box.height) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  }, []);

  const applyZoom = useCallback(
    (nextZoomRaw: number) => {
      const nextZoom = Math.min(3.5, Math.max(1, Number(nextZoomRaw.toFixed(2))));
      setZoom(nextZoom);
      setPan((prev) => clampPan(prev.x, prev.y, nextZoom));
    },
    [clampPan]
  );

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.25 : -0.25;
      applyZoom(zoom + delta);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoom, applyZoom]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1 || e.button !== 0) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragStateRef.current.active || zoom <= 1) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const dy = e.clientY - dragStateRef.current.startY;
    if (Math.hypot(dx, dy) > 6) {
      dragStateRef.current.moved = true;
    }
    if (dragStateRef.current.moved) {
      setPan(clampPan(dragStateRef.current.panX + dx, dragStateRef.current.panY + dy, zoom));
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 30);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      dragStateRef.current.active = false;
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchRef.current = { dist, startZoom: zoom };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = dist / pinchRef.current.dist;
      applyZoom(pinchRef.current.startZoom * ratio);
    }
  };

  const handleTouchEnd = () => {
    pinchRef.current = null;
  };

  const guardClick = (cb: () => void) => {
    if (dragStateRef.current.moved) return;
    cb();
  };

  const handleSelectTemplate = (templateId: LinhPhuongTemplateId) => {
    clearCornerControls();
    setIsEditingTitleInline(false);
    setMeasuredTitleScaleX(null);
    setMultiState((prev) => ({ ...prev, activeTemplateId: templateId }));
  };

  const handleTitleChange = (nextTitle: string) => {
    updateActiveTemplate((prev) => ({ ...prev, title: nextTitle }));
  };

  const handleSelectBorder = (borderStyle: BorderStyleId) => {
    updateActiveTemplate((prev) => ({ ...prev, borderStyle }));
  };

  const handleBorderClick = () => {
    guardClick(() => {
      clearCornerControls();
      setShowBorderPicker(true);
      setTimeout(() => {
        borderPickerRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 40);
    });
  };

  const toggleRadialBar = useCallback(
    (armIdx: number, ring: "inner" | "outer", barIdx: number) => {
      guardClick(() => {
        setActiveCornerIdx(null);
        updateActiveTemplate((prev) => {
          const nextRadials = prev.radials.map((arm, idx) => {
            if (idx !== armIdx) return arm;
            const nextBars: HexagramBars = [...arm[ring]] as HexagramBars;
            nextBars[barIdx] = !nextBars[barIdx];
            return { ...arm, [ring]: nextBars };
          });
          return { ...prev, radials: nextRadials };
        });
        setActiveBarKey(`radial-${armIdx}-${ring}-${barIdx}`);
      });
    },
    [updateActiveTemplate]
  );

  const toggleCornerBar = useCallback(
    (cornerIdx: number, part: "upper" | "lower", barIdx: number) => {
      guardClick(() => {
        updateActiveTemplate((prev) => {
          const nextCorners = prev.corners.map((c, idx) => {
            if (idx !== cornerIdx) return c;
            const nextUpper = part === "upper" ? [...c.upperBars] : c.upperBars;
            const nextLower = part === "lower" ? [...c.lowerBars] : c.lowerBars;
            if (part === "upper") nextUpper[barIdx] = !nextUpper[barIdx];
            else nextLower[barIdx] = !nextLower[barIdx];
            return { ...c, upperBars: nextUpper, lowerBars: nextLower };
          });
          return { ...prev, corners: nextCorners };
        });
        setActiveBarKey(`corner-${cornerIdx}-${part}-${barIdx}`);
        touchCornerControls(cornerIdx);
      });
    },
    [touchCornerControls, updateActiveTemplate]
  );

  const adjustCornerHao = useCallback(
    (cornerIdx: number, part: "upper" | "lower", delta: 1 | -1, showOnCanvas = false) => {
      if (showOnCanvas || activeCornerIdx === cornerIdx) {
        touchCornerControls(cornerIdx);
      }
      updateActiveTemplate((prev) => {
        const nextCorners = prev.corners.map((c, idx) => {
          if (idx !== cornerIdx) return c;
          const targetArr = part === "upper" ? c.upperBars : c.lowerBars;
          const maxLen = c.hasDot ? (part === "upper" ? 6 : 7) : part === "upper" ? 5 : 6;
          if (delta === 1) {
            if (targetArr.length >= maxLen) return c;
            const nextVal = targetArr.length % 2 === 1;
            const updatedArr =
              part === "upper" ? [nextVal, ...targetArr] : [...targetArr, nextVal];
            return {
              ...c,
              upperBars: part === "upper" ? updatedArr : c.upperBars,
              lowerBars: part === "lower" ? updatedArr : c.lowerBars,
            };
          } else {
            if (targetArr.length <= 1) return c;
            const updatedArr =
              part === "upper" ? targetArr.slice(1) : targetArr.slice(0, -1);
            return {
              ...c,
              upperBars: part === "upper" ? updatedArr : c.upperBars,
              lowerBars: part === "lower" ? updatedArr : c.lowerBars,
            };
          }
        });
        return { ...prev, corners: nextCorners };
      });
    },
    [activeCornerIdx, touchCornerControls, updateActiveTemplate]
  );

  const inspectRadial = (armIdx: number, ring: "inner" | "outer", barIdx: number) => {
    setActiveBarKey(`radial-${armIdx}-${ring}-${barIdx}`);
  };

  const inspectCorner = (cornerIdx: number, part: "upper" | "lower", barIdx: number) => {
    setActiveBarKey(`corner-${cornerIdx}-${part}-${barIdx}`);
  };

  const handleReset = () => {
    updateActiveTemplate(() => createTemplateInstance(activeTemplateId));
    clearCornerControls();
    setIsEditingTitleInline(false);
    setMeasuredTitleScaleX(null);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const activePreset =
    BORDER_PRESETS.find((p) => p.id === state.borderStyle) || BORDER_PRESETS[0];

  const handleDownloadPng = async () => {
    if (!svgRef.current) return;
    setIsExporting(true);
    try {
      const W = 1632;
      const H = 2184;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        setIsExporting(false);
        return;
      }

      const loadImage = (src: string) =>
        new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });

      // 1. Draw clean base canvas for the active template
      const baseImg = await loadImage(activeTemplate.baseImageUrl);
      ctx.drawImage(baseImg, 0, 0, W, H);

      // 2. If a non-classic sculpted frame PNG is active, composite it onto canvas
      if (activePreset.frameImageUrl) {
        const frameImg = await loadImage(activePreset.frameImageUrl);
        ctx.drawImage(frameImg, 0, 0, W, H);
      }

      // 3. Draw SVG overlay (stripping <image> tags & UI-only controls)
      const svgClone = svgRef.current.cloneNode(true) as SVGSVGElement;
      svgClone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      svgClone.setAttribute("width", String(W));
      svgClone.setAttribute("height", String(H));

      svgClone.querySelectorAll("image").forEach((el) => el.remove());
      svgClone.querySelectorAll("[data-no-export='true']").forEach((el) => el.remove());

      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svgClone);
      const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const svgUrl = URL.createObjectURL(svgBlob);

      const overlayImg = await loadImage(svgUrl);
      ctx.drawImage(overlayImg, 0, 0, W, H);
      URL.revokeObjectURL(svgUrl);

      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      const slug = (state.title || "linh-phuong")
        .toLowerCase()
        .replace(/[^a-z0-9\u00C0-\u1EF9]+/gi, "-")
        .replace(/^-|-$/g, "");
      link.download = `${slug || "linh-phuong"}.png`;
      link.href = pngUrl;
      link.click();
    } catch {
      // ignore export errors
    } finally {
      setIsExporting(false);
    }
  };

  const displayTitle = state.title.trim() ? state.title : activeTemplate.defaultTitle;
  const charCount = displayTitle.length;
  const fallbackScaleX =
    charCount <= 26 ? 0.8 : charCount <= 34 ? 0.64 : charCount <= 44 ? 0.52 : 0.43;
  const titleFontSize = charCount <= 42 ? 96 : 82;

  useLayoutEffect(() => {
    let cancelled = false;
    const measureFit = () => {
      if (cancelled) return;
      const el = titleTextRef.current;
      if (!el) return;
      const bboxWidth = el.getBBox().width || el.getComputedTextLength();
      if (bboxWidth > 0) {
        const maxAllowedWidth = 1220;
        const fitScale = Math.min(0.92, maxAllowedWidth / bboxWidth);
        setMeasuredTitleScaleX(Number(fitScale.toFixed(3)));
      }
    };

    measureFit();
    const timer = window.setTimeout(measureFit, 120);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureFit).catch(() => {});
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [displayTitle, titleFontSize, activeTemplateId]);

  const titleScaleX = measuredTitleScaleX ?? fallbackScaleX;

  return (
    <section className="mt-10 max-w-7xl mx-auto w-full px-3 sm:px-4 pb-10">
      <div className="bg-gradient-to-b from-amber-50/90 via-white to-amber-50/50 rounded-2xl sm:rounded-3xl border border-amber-200/80 shadow-md p-4 sm:p-6 md:p-8">
        {/* Header & Action Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-amber-200/70">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-100 rounded-xl border border-red-200/70 shadow-sm shrink-0">
              <Sparkles className="w-5 h-5 text-red-700" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-red-900 uppercase tracking-tight">
                Đồ Hình Linh Phương
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Chọn mẫu Linh Phương bên dưới, rồi chạm trực tiếp vào tiêu đề để sửa chữ, viền để đổi khung, và các hào để biến quẻ hoặc thêm/bớt hào.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {/* Compact inline zoom controls */}
            <div className="inline-flex items-center gap-1 bg-white border border-amber-300/80 rounded-xl px-1.5 py-1">
              <button
                type="button"
                onClick={() => applyZoom(zoom - 0.35)}
                disabled={zoom <= 1}
                className="p-1 rounded-lg hover:bg-amber-50 disabled:opacity-35 text-slate-700 cursor-pointer"
                title="Thu nhỏ"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[40px] text-center text-xs font-black text-slate-800 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => applyZoom(zoom + 0.35)}
                disabled={zoom >= 3.5}
                className="p-1 rounded-lg hover:bg-amber-50 disabled:opacity-35 text-slate-700 cursor-pointer"
                title="Phóng to"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoom > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  className="p-1 rounded-lg text-red-700 bg-red-50 hover:bg-red-100 cursor-pointer"
                  title="Đưa về 100%"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowBorderPicker((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
                showBorderPicker
                  ? "bg-red-50 text-red-800 border-red-300"
                  : "bg-white text-slate-700 hover:bg-amber-50 border-amber-300/80"
              }`}
            >
              <Frame className="w-3.5 h-3.5 text-red-700" />
              Khung: {activePreset.name}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-amber-900 bg-amber-100/90 hover:bg-amber-200/90 border border-amber-300/80 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Khôi phục mẫu
            </button>
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              {isExporting ? "Đang xuất ảnh..." : "Tải ảnh PNG"}
            </button>
          </div>
        </div>

        {/* 4 Linh Phương Templates Switcher */}
        <div className="mt-3.5 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
          {LINH_PHUONG_TEMPLATES.map((tpl) => {
            const isSelected = tpl.id === activeTemplateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl.id)}
                className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? "bg-red-50/90 border-red-600 ring-2 ring-red-500/25 shadow-sm"
                    : "bg-white border-amber-200/90 hover:border-amber-400 hover:bg-amber-50/50"
                }`}
              >
                <div className="w-10 h-13 rounded-md overflow-hidden shrink-0 border border-amber-300/90 bg-yellow-300 shadow-xs">
                  <img
                    src={tpl.previewImageUrl}
                    alt={tpl.shortName}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <span className="min-w-0">
                  <span
                    className={`block text-xs sm:text-sm font-black truncate ${
                      isSelected ? "text-red-900" : "text-slate-800"
                    }`}
                  >
                    {tpl.shortName}
                  </span>
                  <span className="block text-[10px] sm:text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {tpl.subtitle}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Ornate Border Style Picker Gallery */}
        {showBorderPicker && (
          <div
            ref={borderPickerRef}
            className="mt-4 bg-white rounded-2xl border border-amber-200 shadow-sm p-3.5 sm:p-4"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Frame className="w-4 h-4 text-red-700" />
                <span className="text-xs sm:text-sm font-black text-red-900 uppercase tracking-wide">
                  Chọn Kiểu Khung Viền ({BORDER_PRESETS.length} mẫu)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowBorderPicker(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                Thu gọn
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BORDER_PRESETS.map((preset) => {
                const isSelected = state.borderStyle === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectBorder(preset.id)}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "border-red-600 bg-red-50/70 ring-2 ring-red-500/25 shadow-sm"
                        : "border-slate-200 hover:border-amber-300 hover:bg-amber-50/40"
                    }`}
                  >
                    <BorderPresetThumbnail preset={preset} />
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-slate-900 truncate">
                        {preset.name}
                      </span>
                      <span className="block text-[10px] text-slate-500 line-clamp-2 leading-tight mt-0.5">
                        {preset.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Zoomable & Pannable Poster Canvas */}
        <div className="mt-4 flex justify-center">
          <div
            ref={viewportRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{
              touchAction: zoom > 1 ? "none" : "pan-y",
              cursor: zoom > 1 ? "grab" : "default",
            }}
            className="relative w-full max-w-[780px] rounded-md sm:rounded-lg overflow-hidden shadow-[0_18px_50px_rgba(92,8,10,0.28)] select-none bg-[#facc15]"
          >
            <div
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: "center center",
                transition: dragStateRef.current.active ? "none" : "transform 0.12s ease-out",
              }}
              className="relative w-full will-change-transform"
            >
              {/* Inline Title Edit Overlay */}
              {isEditingTitleInline && (
                <div className="absolute inset-x-0 top-[7%] z-20 flex justify-center px-6 sm:px-10">
                  <div className="flex items-center gap-1.5 w-full max-w-[90%] bg-amber-100/95 backdrop-blur-sm border-2 border-red-600 rounded-lg px-3 py-1.5 shadow-lg">
                    <input
                      ref={inlineInputRef}
                      type="text"
                      value={state.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === "Escape") {
                          setIsEditingTitleInline(false);
                        }
                      }}
                      onBlur={() => setIsEditingTitleInline(false)}
                      className="w-full bg-transparent text-center font-serif font-bold text-red-700 text-sm sm:text-lg md:text-xl tracking-wide focus:outline-none uppercase"
                    />
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => setIsEditingTitleInline(false)}
                      className="p-1 rounded bg-red-600 text-white hover:bg-red-700 shrink-0 cursor-pointer"
                      title="Xong"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <svg
                ref={svgRef}
                viewBox="0 0 1632 2184"
                onClick={() => guardClick(clearCornerControls)}
                className="w-full h-auto block"
                role="img"
                aria-label={displayTitle}
              >
                <defs>
                  <linearGradient id="rubyBevelGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#dc2626" />
                    <stop offset="35%" stopColor="#b91c1c" />
                    <stop offset="70%" stopColor="#991b1b" />
                    <stop offset="100%" stopColor="#7f1d1d" />
                  </linearGradient>
                </defs>

                {/* Base Artwork Layer (watermark-free) */}
                <image
                  data-base-layer="true"
                  href={activeTemplate.baseImageUrl}
                  x={0}
                  y={0}
                  width={1632}
                  height={2184}
                  preserveAspectRatio="none"
                />

                {/* Ornate Sculpted Frame Overlay */}
                <CustomSvgBorderOverlay preset={activePreset} />

                {/* Interactive Border Hit Zones */}
                <g
                  onClick={(e) => {
                    e.stopPropagation();
                    handleBorderClick();
                  }}
                  className="cursor-pointer group"
                  role="button"
                  tabIndex={0}
                  aria-label="Bấm vào viền để thay đổi kiểu khung viền"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleBorderClick();
                    }
                  }}
                >
                  <rect x={0} y={0} width={1632} height={92} fill="transparent" />
                  <rect x={0} y={2088} width={1632} height={96} fill="transparent" />
                  <rect x={0} y={92} width={104} height={1996} fill="transparent" />
                  <rect x={1528} y={92} width={104} height={1996} fill="transparent" />
                  <rect
                    x={16}
                    y={16}
                    width={1600}
                    height={2152}
                    fill="none"
                    stroke="#fef08a"
                    strokeWidth={5}
                    strokeOpacity={0}
                    className="group-hover:stroke-opacity-60 transition-opacity"
                  />
                </g>

                {/* Editable Title */}
                <g
                  onClick={(e) => {
                    e.stopPropagation();
                    guardClick(() => {
                      clearCornerControls();
                      setIsEditingTitleInline(true);
                    });
                  }}
                  className="cursor-pointer group"
                  role="button"
                  tabIndex={0}
                  aria-label="Nhấn để chỉnh sửa tiêu đề Linh Phương"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setIsEditingTitleInline(true);
                    }
                  }}
                >
                  <rect
                    x={120}
                    y={activeTemplate.titleY - 106}
                    width={1392}
                    height={140}
                    rx={12}
                    fill="transparent"
                    stroke="transparent"
                    strokeDasharray="10 6"
                    strokeWidth={3}
                    className="group-hover:fill-[rgba(255,255,255,0.16)] group-hover:stroke-[#dc2626] transition-all"
                  />
                  <g transform={`translate(816, ${activeTemplate.titleY}) scale(${titleScaleX}, 1.06)`}>
                    <text
                      ref={titleTextRef}
                      x={0}
                      y={0}
                      textAnchor="middle"
                      fill="#ef1c1c"
                      stroke="#ef1c1c"
                      strokeWidth={0.9}
                      strokeLinejoin="round"
                      paintOrder="stroke fill"
                      fontSize={titleFontSize}
                      fontWeight={700}
                      letterSpacing={0.4}
                      fontFamily="'Times New Roman', 'Noto Serif', Georgia, serif"
                    >
                      {displayTitle.toUpperCase()}
                    </text>
                  </g>
                </g>

                {/* 8 Radial Hexagrams */}
                {state.radials.map((arm, armIdx) => (
                  <g
                    key={arm.id}
                    transform={`translate(${activeTemplate.radialCx}, ${activeTemplate.radialCy}) rotate(${arm.angle})`}
                  >
                    {arm.inner.map((isYang, barIdx) => (
                      <SvgHaoBar
                        key={`in-${barIdx}`}
                        x={-52.5}
                        y={INNER_RADIAL_D[barIdx]}
                        width={105}
                        height={15.5}
                        gapRatio={0.095}
                        isYang={isYang}
                        isHighlighted={activeBarKey === `radial-${armIdx}-inner-${barIdx}`}
                        onClick={() => toggleRadialBar(armIdx, "inner", barIdx)}
                        onHover={() => inspectRadial(armIdx, "inner", barIdx)}
                      />
                    ))}
                    {arm.outer.map((isYang, barIdx) => (
                      <SvgHaoBar
                        key={`out-${barIdx}`}
                        x={-108}
                        y={OUTER_RADIAL_D[barIdx]}
                        width={216}
                        height={20}
                        gapRatio={0.09}
                        isYang={isYang}
                        isHighlighted={activeBarKey === `radial-${armIdx}-outer-${barIdx}`}
                        onClick={() => toggleRadialBar(armIdx, "outer", barIdx)}
                        onHover={() => inspectRadial(armIdx, "outer", barIdx)}
                      />
                    ))}
                  </g>
                ))}

                {/* 4 Corner Hexagrams — Constant full bar size, dynamic ▲/▼/● markers */}
                {state.corners.map((corner, cornerIdx) => {
                  const xLeft = corner.cx - corner.width / 2;
                  const upperCount = corner.upperBars.length;
                  const lowerCount = corner.lowerBars.length;
                  const isLeftSide = cornerIdx === 0 || cornerIdx === 2;

                  const upperStart = corner.upperBottomRowY - (upperCount - 1) * CORNER_BAR_STEP;
                  const lowerStart = corner.lowerStartY;

                  const triangleBaseY = upperStart - 20;
                  const triangleTipY = upperStart - 60;

                  const upperMidY =
                    upperStart + ((upperCount - 1) * CORNER_BAR_STEP + CORNER_BAR_HEIGHT) / 2;
                  const sideChipX = isLeftSide ? corner.cx + 114 : corner.cx - 114;
                  const lastBarBottomY =
                    lowerStart + (lowerCount - 1) * CORNER_BAR_STEP + CORNER_BAR_HEIGHT;

                  const dotCy = corner.dotY ?? corner.upperBottomRowY + 34;
                  const showCornerControls = activeCornerIdx === cornerIdx;

                  return (
                    <g key={corner.id}>
                      {/* Dynamic Triangle Marker (▲ for top, ▼ for bottom) */}
                      <g
                        onClick={(e) => {
                          e.stopPropagation();
                          guardClick(() => touchCornerControls(cornerIdx));
                        }}
                        className="cursor-pointer"
                      >
                        {corner.hasDot ? (
                          <polygon
                            points={`${corner.cx - 19},${upperStart - 59} ${corner.cx + 19},${upperStart - 59} ${corner.cx},${upperStart - 19}`}
                            fill="#e11d1d"
                          />
                        ) : (
                          <polygon
                            points={`${corner.cx},${triangleTipY - 12} ${corner.cx - 19},${triangleBaseY} ${corner.cx + 19},${triangleBaseY}`}
                            fill="#e11d1d"
                          />
                        )}
                      </g>

                      {/* Upper hào (constant full size) */}
                      {corner.upperBars.map((isYang, barIdx) => (
                        <SvgHaoBar
                          key={`cu-${barIdx}`}
                          x={xLeft}
                          y={upperStart + barIdx * CORNER_BAR_STEP}
                          width={corner.width}
                          height={CORNER_BAR_HEIGHT}
                          gapRatio={0.085}
                          isYang={isYang}
                          isHighlighted={activeBarKey === `corner-${cornerIdx}-upper-${barIdx}`}
                          onClick={() => toggleCornerBar(cornerIdx, "upper", barIdx)}
                          onHover={() => inspectCorner(cornerIdx, "upper", barIdx)}
                        />
                      ))}

                      {/* Dynamic crimson dot ● between upper & lower on bottom ▼ corners */}
                      {corner.hasDot && (
                        <circle
                          cx={corner.cx}
                          cy={dotCy}
                          r={12.5}
                          fill="#e11d1d"
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            guardClick(() => touchCornerControls(cornerIdx));
                          }}
                        />
                      )}

                      {/* Lower hào (constant full size) */}
                      {corner.lowerBars.map((isYang, barIdx) => (
                        <SvgHaoBar
                          key={`cl-${barIdx}`}
                          x={xLeft}
                          y={lowerStart + barIdx * CORNER_BAR_STEP}
                          width={corner.width}
                          height={CORNER_BAR_HEIGHT}
                          gapRatio={0.085}
                          isYang={isYang}
                          isHighlighted={activeBarKey === `corner-${cornerIdx}-lower-${barIdx}`}
                          onClick={() => toggleCornerBar(cornerIdx, "lower", barIdx)}
                          onHover={() => inspectCorner(cornerIdx, "lower", barIdx)}
                        />
                      ))}

                      {/* On-canvas +/- chips appear ONLY while actively editing this corner */}
                      {showCornerControls && (
                        <>
                          <SvgPlusMinusChip
                            x={sideChipX}
                            y={upperMidY}
                            canAdd={upperCount < (corner.hasDot ? 6 : 5)}
                            canSub={upperCount > 1}
                            addLabel="+ Trên"
                            onAdd={() => adjustCornerHao(cornerIdx, "upper", 1, true)}
                            onSub={() => adjustCornerHao(cornerIdx, "upper", -1, true)}
                          />
                          <SvgPlusMinusChip
                            x={corner.cx}
                            y={lastBarBottomY + 24}
                            canAdd={lowerCount < (corner.hasDot ? 7 : 6)}
                            canSub={lowerCount > 1}
                            addLabel="+ Dưới"
                            onAdd={() => adjustCornerHao(cornerIdx, "lower", 1, true)}
                            onSub={() => adjustCornerHao(cornerIdx, "lower", -1, true)}
                          />
                        </>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

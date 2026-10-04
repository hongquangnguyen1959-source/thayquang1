import React, { useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCcw, Maximize2 } from 'lucide-react';
import { TransformWrapper, TransformComponent } from './ZoomPanView';

interface ImageLightboxModalProps {
  imageUrl: string | null;
  onClose: () => void;
  title?: string;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  imageUrl,
  onClose,
  title = "Xem chi tiết hình ảnh",
}) => {
  useEffect(() => {
    if (!imageUrl) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Prevent background scrolling when modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [imageUrl, onClose]);

  if (!imageUrl) return null;

  return (
    <div
      id="image-lightbox-overlay"
      className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-md flex flex-col select-none animate-in fade-in duration-200"
      onClick={(e) => {
        // Close if clicking the outer container directly
        if ((e.target as HTMLElement).id === 'image-lightbox-overlay') {
          onClose();
        }
      }}
    >
      <TransformWrapper
        initialScale={1}
        minScale={0.5}
        maxScale={6}
        centerOnInit={true}
      >
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            {/* Top Toolbar */}
            <div className="w-full flex items-center justify-between px-4 py-3 bg-neutral-900/90 border-b border-neutral-800 text-white z-20 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <Maximize2 className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="text-sm font-medium truncate text-neutral-200">
                  {title}
                </span>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => zoomIn(0.25)}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                  title="Phóng to (+)"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => zoomOut(0.25)}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                  title="Thu nhỏ (-)"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => resetTransform()}
                  className="p-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 transition-colors"
                  title="Đặt lại kích thước gốc"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <div className="w-[1px] h-5 bg-neutral-700 mx-1" />
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white transition-colors"
                  title="Đóng (Esc)"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Main Zoomable Image View */}
            <div className="relative flex-1 w-full h-full overflow-hidden flex items-center justify-center p-2 sm:p-4">
              <TransformComponent
                wrapperClassName="!w-full !h-full flex items-center justify-center overflow-hidden cursor-grab active:cursor-grabbing"
                contentClassName="flex items-center justify-center"
              >
                <img
                  src={imageUrl}
                  alt="Enlarged"
                  className="max-h-[82vh] max-w-[94vw] object-contain rounded-lg shadow-2xl transition-all"
                  draggable={false}
                />
              </TransformComponent>
            </div>

            {/* Bottom Tip Bar */}
            <div className="w-full py-2.5 px-4 bg-neutral-900/80 border-t border-neutral-800 text-center text-xs text-neutral-400 shrink-0">
              <span>💡 Chụm 2 ngón tay hoặc cuộn chuột để phóng to / thu nhỏ • Kéo để di chuyển • Bấm đúp để phóng to</span>
            </div>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

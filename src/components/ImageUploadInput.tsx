import React, { useRef, useState } from 'react';
import { Image as ImageIcon, X, Loader2, ZoomIn } from 'lucide-react';
import { processImageFile, ProcessedImage } from '../utils/imageUtils';
import { ImageLightboxModal } from './common/ImageLightboxModal';

interface ImageUploadInputProps {
  image: ProcessedImage | null;
  onImageChange: (image: ProcessedImage | null) => void;
  className?: string;
  iconSize?: number;
  disabled?: boolean;
}

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  image,
  onImageChange,
  className = '',
  iconSize = 20,
  disabled = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Reset input so re-selecting same file triggers change
    e.target.value = '';

    setIsProcessing(true);
    try {
      const processed = await processImageFile(file);
      onImageChange(processed);
    } catch (error) {
      console.error('Failed to process uploaded image:', error);
      alert('Không thể xử lý hình ảnh này. Vui lòng thử ảnh định dạng JPG/PNG/WEBP khác.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <div className="relative inline-flex items-center">
        <input
          type="file"
          ref={fileInputRef}
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled || isProcessing}
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isProcessing}
          className={`p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
          title="Tải lên hình ảnh để AI phân tích"
        >
          {isProcessing ? (
            <Loader2 style={{ width: iconSize, height: iconSize }} className="animate-spin text-blue-600" />
          ) : (
            <ImageIcon style={{ width: iconSize, height: iconSize }} />
          )}
        </button>

        {image && (
          <div className="absolute bottom-full mb-2 left-0 z-20 flex items-center gap-2 p-1.5 bg-white rounded-xl shadow-lg border border-slate-200">
            <div 
              onClick={() => setIsLightboxOpen(true)}
              className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 cursor-zoom-in group"
              title="Bấm để phóng to xem ảnh"
            >
              <img
                src={image.previewUrl}
                alt="Preview"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                <ZoomIn className="w-4 h-4" />
              </div>
            </div>
            <button
              type="button"
              onClick={() => onImageChange(null)}
              className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-rose-500 transition-colors"
              title="Xóa hình ảnh"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {isLightboxOpen && image && (
        <ImageLightboxModal
          imageUrl={image.previewUrl}
          onClose={() => setIsLightboxOpen(false)}
          title="Hình ảnh đã chọn tải lên"
        />
      )}
    </>
  );
};

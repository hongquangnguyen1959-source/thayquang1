import React, { useState } from "react";
import { createPortal } from "react-dom";
import { Download, CheckCircle2, Loader2, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface PWAInstallButtonProps {
  className?: string;
  variant?: "header" | "menu";
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = "",
}) => {
  const { isInstalled, install } = usePWAInstall();
  const [isPending, setIsPending] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // 1. Khi bấm nút Tải Về Máy -> Mở hộp thoại xác nhận
  const handleButtonClick = () => {
    if (isInstalled) {
      showToast("Ứng dụng đã được cài đặt trên máy của bạn!");
      return;
    }
    setShowConfirm(true);
  };

  // 2. Khi người dùng bấm "OK (Tải về)" -> Tiến hành cài đặt ngay
  const handleConfirmInstall = async () => {
    setShowConfirm(false);
    setIsPending(true);
    try {
      const res = await install();
      if (res === "accepted") {
        showToast("Đang cài đặt ứng dụng vào máy của bạn...");
      } else if (res === "installed") {
        showToast("Ứng dụng đã được cài đặt thành công!");
      } else if (res === "opened_tab") {
        showToast("Đang mở trang cài đặt, vui lòng bấm Cài Đặt khi được hỏi!");
      } else if (res === "ios") {
        showToast("Trên Safari iPhone: Bấm nút Chia sẻ (⎋) -> chọn 'Thêm vào MH chính'");
      } else if (res === "waiting") {
        const url = new URL(window.location.href);
        url.searchParams.set("install", "true");
        window.open(url.toString(), "_blank");
      }
    } catch {
      window.open(window.location.href, "_blank");
    } finally {
      setIsPending(false);
    }
  };

  if (isInstalled) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-xl text-xs font-semibold shrink-0 ${className}`}>
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>Đã cài đặt</span>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={handleButtonClick}
        disabled={isPending}
        title="Tải về và cài đặt ứng dụng vào máy"
        className={`flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl font-bold shadow-md hover:shadow-lg transition-all active:scale-95 border border-amber-400/40 text-xs sm:text-sm group shrink-0 disabled:opacity-75 cursor-pointer ${className}`}
      >
        <div className="p-1 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
          {isPending ? (
            <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white animate-bounce" />
          )}
        </div>
        <div className="flex flex-col items-start leading-tight">
          <span className="text-[11px] sm:text-xs font-black uppercase tracking-wider">
            {isPending ? "Đang Tải..." : "Tải Về Máy"}
          </span>
          <span className="text-[8px] sm:text-[9px] text-amber-100 hidden sm:inline">
            Cài đặt tự động
          </span>
        </div>
      </button>

      {/* Dùng React Portal để đưa hộp thoại ra ngoài thẻ <header>, render trực tiếp lên document.body
          Tránh bị overflow-hidden và z-index của header hay thanh menu che khuất */}
      {showConfirm &&
        createPortal(
          <div
            id="pwa-install-modal-backdrop"
            className="fixed inset-0 z-[999999] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in"
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0 }}
          >
            <div
              id="pwa-install-modal-dialog"
              className="bg-[#FAF8F5] border-2 border-amber-400/90 rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] max-w-sm w-full overflow-hidden p-6 text-center relative animate-in fade-in zoom-in-95 duration-200"
            >
              <button
                onClick={() => setShowConfirm(false)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Icon minh họa */}
              <div className="w-16 h-16 mx-auto mb-3.5 bg-gradient-to-tr from-amber-500 via-amber-600 to-amber-700 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-amber-600/30 border border-amber-300/40">
                <Smartphone className="w-8 h-8 drop-shadow" />
              </div>

              <h3 className="text-base sm:text-lg font-black text-slate-900 mb-1.5">
                Cài Đặt Ứng Dụng
              </h3>

              <p className="text-sm sm:text-base font-bold text-amber-900 mb-2 leading-snug">
                Bạn có muốn tải app về máy không?
              </p>

              <p className="text-xs text-slate-600 mb-6 leading-relaxed">
                Ứng dụng sẽ được cài đặt trực tiếp vào màn hình chính thiết bị để mở nhanh, mượt mà và không bị vướng thanh địa chỉ trình duyệt.
              </p>

              {/* Hai nút hành động: Hủy và Đồng ý (OK) */}
              <div className="flex gap-3 justify-center">
                <button
                  type="button"
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3 px-4 bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-700 font-bold rounded-xl text-xs sm:text-sm transition-all cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={handleConfirmInstall}
                  className="flex-1 py-3 px-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 hover:from-amber-600 hover:to-amber-800 active:scale-95 text-white font-black rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-600/30 transition-all cursor-pointer flex items-center justify-center gap-1.5 border border-amber-300/50"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>OK (Tải về)</span>
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Thông báo Toast ngắn gọn (tự tắt) */}
      {toastMessage &&
        createPortal(
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[999999] px-5 py-3 bg-slate-950/95 text-white text-xs sm:text-sm font-semibold rounded-2xl shadow-2xl border border-amber-500/50 backdrop-blur-md flex items-center gap-2.5 max-w-[90vw] text-center animate-bounce-short">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <span>{toastMessage}</span>
          </div>,
          document.body
        )}
    </>
  );
};

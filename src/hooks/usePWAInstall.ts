import { useEffect, useState, useCallback, useRef } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    return (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent })
      .deferredPWAInstallPrompt || null;
  });
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isIframe, setIsIframe] = useState(false);
  const promptRef = useRef<BeforeInstallPromptEvent | null>(deferredPrompt);

  useEffect(() => {
    promptRef.current = deferredPrompt;
  }, [deferredPrompt]);

  useEffect(() => {
    // Kiểm tra xem đang chạy trong iframe hay không
    const inIframe = window.self !== window.top;
    setIsIframe(inIframe);

    // Kiểm tra xem ứng dụng đã cài đặt (standalone) chưa
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    // Phát hiện thiết bị iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(isIOSDevice);

    const checkGlobal = () => {
      const globalPrompt = (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent })
        .deferredPWAInstallPrompt;
      if (globalPrompt) {
        setDeferredPrompt(globalPrompt);
        promptRef.current = globalPrompt;
      }
    };
    checkGlobal();

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const p = e as BeforeInstallPromptEvent;
      (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent }).deferredPWAInstallPrompt = p;
      setDeferredPrompt(p);
      promptRef.current = p;

      // Nếu mở trang với tham số ?install=true, tự động kích hoạt hộp thoại cài đặt
      const params = new URLSearchParams(window.location.search);
      if (params.get("install") === "true" || params.get("install") === "1") {
        setTimeout(() => {
          p.prompt().catch(() => {});
        }, 500);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      promptRef.current = null;
      (window as unknown as { deferredPWAInstallPrompt?: unknown }).deferredPWAInstallPrompt = null;
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("pwa-prompt-ready", checkGlobal);
    window.addEventListener("appinstalled", handleAppInstalled);
    window.addEventListener("pwa-installed", handleAppInstalled);

    // Nếu đã có sẵn prompt và có query ?install=true
    const params = new URLSearchParams(window.location.search);
    if ((params.get("install") === "true" || params.get("install") === "1") && promptRef.current) {
      setTimeout(() => {
        promptRef.current?.prompt().catch(() => {});
      }, 500);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("pwa-prompt-ready", checkGlobal);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("pwa-installed", handleAppInstalled);
    };
  }, []);

  const install = useCallback(async (): Promise<"accepted" | "dismissed" | "opened_tab" | "ios" | "installed" | "waiting"> => {
    // 1. Nếu đã cài đặt rồi
    if (isInstalled) {
      return "installed";
    }

    // 2. Nếu đang chạy trong iframe (như preview trong AI Studio) -> Trình duyệt chặn install trong iframe
    // Ta mở ra tab mới nguyên bản để trình duyệt kích hoạt cài đặt trực tiếp
    if (isIframe) {
      const url = new URL(window.location.href);
      url.searchParams.set("install", "true");
      window.open(url.toString(), "_blank");
      return "opened_tab";
    }

    // 3. Nếu là iOS (Safari không hỗ trợ API prompt tự động)
    if (isIOS) {
      return "ios";
    }

    // 4. Lấy prompt hiện tại hoặc từ biến toàn cục
    let promptToUse =
      promptRef.current ||
      (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent }).deferredPWAInstallPrompt;

    // Nếu chưa có prompt ngay lúc bấm, đợi nhanh 1.5 giây xem có event không
    if (!promptToUse) {
      const waitedPrompt = await new Promise<BeforeInstallPromptEvent | null>((resolve) => {
        let timer: number | undefined = window.setTimeout(() => {
          window.removeEventListener("beforeinstallprompt", onPrompt);
          window.removeEventListener("pwa-prompt-ready", onReady);
          resolve(null);
        }, 1500);

        function onPrompt(e: Event) {
          cleanup();
          resolve(e as BeforeInstallPromptEvent);
        }

        function onReady() {
          const p = (window as unknown as { deferredPWAInstallPrompt?: BeforeInstallPromptEvent })
            .deferredPWAInstallPrompt;
          if (p) {
            cleanup();
            resolve(p);
          }
        }

        function cleanup() {
          if (timer) clearTimeout(timer);
          window.removeEventListener("beforeinstallprompt", onPrompt);
          window.removeEventListener("pwa-prompt-ready", onReady);
        }

        window.addEventListener("beforeinstallprompt", onPrompt, { once: true });
        window.addEventListener("pwa-prompt-ready", onReady, { once: true });
      });

      if (waitedPrompt) {
        promptToUse = waitedPrompt;
      }
    }

    // 5. Nếu có prompt -> Kích hoạt hộp thoại cài đặt hệ thống của Chrome / Android
    if (promptToUse) {
      try {
        await promptToUse.prompt();
        const choice = await promptToUse.userChoice;
        if (choice.outcome === "accepted") {
          setIsInstalled(true);
          setDeferredPrompt(null);
          promptRef.current = null;
          (window as unknown as { deferredPWAInstallPrompt?: unknown }).deferredPWAInstallPrompt = null;
          return "accepted";
        }
        return "dismissed";
      } catch (err) {
        console.error("Lỗi prompt:", err);
      }
    }

    // Trường hợp khác (ví dụ: đã cài hoặc trình duyệt tự động quản lý qua menu)
    return "waiting";
  }, [isInstalled, isIframe, isIOS]);

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    isIframe,
    install,
  };
}

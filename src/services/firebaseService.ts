import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  signInWithRedirect, 
  getRedirectResult, 
  GoogleAuthProvider,
  User
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = (firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== "(default)")
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);

// Gracefully resolve any pending redirect sign-in results on initial boot
if (typeof window !== "undefined") {
  getRedirectResult(auth).catch((err) => {
    console.warn("Notice checking redirect result:", err?.code || err?.message);
  });
}

export interface GoogleLoginResult {
  success: boolean;
  user?: User | null;
  popupBlocked?: boolean;
  errorMessage?: string;
}

/**
 * Robust Google Login handler that gracefully handles:
 * - auth/popup-blocked (attempts redirect if top-level, or advises user)
 * - auth/popup-closed-by-user
 * - auth/cancelled-popup-request
 * - iframe restrictions
 */
export async function loginWithGoogle(): Promise<GoogleLoginResult> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  try {
    const cred = await signInWithPopup(auth, provider);
    return { success: true, user: cred.user };
  } catch (err: any) {
    const code = err?.code || "";

    // 1. User dismissed or cancelled
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
      return { success: false, errorMessage: "Đã hủy đăng nhập." };
    }

    // 2. Browser or iframe blocked popup
    if (code === "auth/popup-blocked") {
      console.warn("Browser blocked popup window. Checking redirect capability...");

      // If running directly in main browser window (not iframe), attempt redirect
      const isTopWindow = typeof window !== "undefined" && window.self === window.top;
      if (isTopWindow) {
        try {
          await signInWithRedirect(auth, provider);
          return { success: true };
        } catch (redirectErr: any) {
          console.warn("signInWithRedirect fallback warning:", redirectErr?.code || redirectErr?.message);
        }
      }

      return {
        success: false,
        popupBlocked: true,
        errorMessage: "Trình duyệt đã chặn cửa sổ đăng nhập (Pop-up). Vui lòng cho phép Pop-up trên trình duyệt hoặc mở ứng dụng trong tab mới.",
      };
    }

    // 3. Domain not authorized in Firebase Console (e.g. Vercel, custom domain)
    if (code === "auth/unauthorized-domain") {
      const currentHost = typeof window !== "undefined" ? window.location.hostname : "tên miền của bạn";
      return {
        success: false,
        errorMessage: `Tên miền "${currentHost}" chưa được cấp phép (Authorized Domains) trong Firebase Console. Vui lòng thêm "${currentHost}" vào Firebase Console > Authentication > Settings > Authorized domains.`,
      };
    }

    // 4. Other auth errors
    console.warn("Google sign-in status:", code, err?.message);
    return {
      success: false,
      errorMessage: err?.message || "Đăng nhập không thành công. Vui lòng thử lại.",
    };
  }
}

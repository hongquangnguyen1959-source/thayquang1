import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  onSnapshot, 
  serverTimestamp, 
  collection, 
  query, 
  where, 
  getDocs 
} from "firebase/firestore";
import { db, auth } from "./firebaseService";
import { User } from "firebase/auth";

export type SubscriptionModule = "tu_vi" | "tu_tru" | "thai_at" | "all_access";

export const ADMIN_EMAIL = "hodacanhduy1203@gmail.com";

// Default Bank / VietQR Config
export interface BankConfig {
  bankId: string; // e.g. "MB", "VCB", "TCB", "ICB"
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  pricePerMonth: number; // default 300,000 VND
  hotlinePhone?: string; // Optional phone/Zalo for quick support
}

export const DEFAULT_BANK_CONFIG: BankConfig = {
  bankId: "MB",
  bankName: "MB Bank (Ngân hàng Quân Đội)",
  accountNumber: "0901234567",
  accountHolder: "HO DAC ANH DUY",
  pricePerMonth: 300000,
  hotlinePhone: "",
};

export interface PaymentOrder {
  id: string; // Order code e.g. "THUE982341"
  userId: string;
  userEmail: string;
  module: SubscriptionModule;
  moduleName: string;
  amount: number;
  durationDays: number;
  status: "pending" | "pending_verification" | "completed" | "cancelled";
  bankAccount: string;
  bankName: string;
  accountHolder: string;
  transferContent: string;
  createdAt: any;
  notifiedAt?: any;
  activatedAt?: any;
}

export interface UserSubscription {
  active: boolean;
  expiresAt: number; // milliseconds timestamp
  activatedAt?: number;
  packageName?: string;
  codeUsed?: string;
}

export interface UserProfile {
  email: string;
  displayName?: string;
  subscriptions?: Record<string, UserSubscription>;
  createdAt?: any;
  updatedAt?: any;
}

export const MODULE_NAMES: Record<SubscriptionModule, string> = {
  tu_vi: "Luận Giải Tử Vi AI",
  tu_tru: "Luận Giải Tứ Trụ Bát Tự AI",
  thai_at: "Luận Giải Thái Ất Thần Kinh AI",
  all_access: "Toàn Bộ Hệ Thống (All-Access)",
};

export interface AvailableModuleInfo {
  id: SubscriptionModule;
  name: string;
  shortName: string;
  icon: string;
}

export const AVAILABLE_MODULES: AvailableModuleInfo[] = [
  { id: "thai_at", name: "Thái Ất Thần Kinh AI", shortName: "Thái Ất", icon: "⚡" },
  { id: "tu_vi", name: "Tử Vi Đẩu Số AI", shortName: "Tử Vi", icon: "🌌" },
  { id: "tu_tru", name: "Tứ Trụ Bát Tự AI", shortName: "Tứ Trụ", icon: "🏛️" },
];

/**
 * Get active Bank & Pricing Config (from Firestore or default fallback)
 */
export async function getBankConfig(): Promise<BankConfig> {
  try {
    const ref = doc(db, "system_settings", "payment_config");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return { ...DEFAULT_BANK_CONFIG, ...snap.data() };
    }
  } catch (e) {
    console.warn("Failed to fetch custom bank config, using default:", e);
  }
  return DEFAULT_BANK_CONFIG;
}

/**
 * Update Bank Config (Admin only)
 */
export async function updateBankConfig(config: Partial<BankConfig>): Promise<void> {
  const ref = doc(db, "system_settings", "payment_config");
  await setDoc(ref, { ...config, updatedAt: serverTimestamp() }, { merge: true });
}

export type PlanType = "month" | "year" | "all_access";

export interface SubscriptionPlan {
  id: PlanType;
  name: string;
  module: SubscriptionModule;
  durationDays: number;
  amount: number;
  description: string;
  badge?: string;
  savingsText?: string;
}

export function getSubscriptionPlans(module: SubscriptionModule, basePrice = 300000): SubscriptionPlan[] {
  const effectiveModule: SubscriptionModule = module === "all_access" ? "tu_vi" : module;
  const modLabel = MODULE_NAMES[effectiveModule] || "1 Phân Hệ";
  return [
    {
      id: "month",
      name: "Thuê 1 Tháng",
      module: effectiveModule,
      durationDays: 30,
      amount: basePrice || 300000,
      description: `30 ngày mở khóa ${modLabel}`,
      badge: "Phổ Biến",
    },
    {
      id: "year",
      name: "Gói 1 Năm",
      module: effectiveModule,
      durationDays: 365,
      amount: 2500000,
      description: `365 ngày mở khóa ${modLabel}`,
      badge: "Tiết Kiệm",
      savingsText: "Tiết kiệm 1.100.000 đ",
    },
    {
      id: "all_access",
      name: "Gói Toàn Năng",
      module: "all_access",
      durationDays: 365,
      amount: 3900000,
      description: "365 ngày mở khóa TRỌN BỘ Tử Vi, Tứ Trụ, Thái Ất",
      badge: "VIP Trọn Bộ",
      savingsText: "Mở khóa toàn bộ hệ thống",
    },
  ];
}

/**
 * Generate VietQR Quick Link URL
 */
export function generateVietQRUrl(bankId: string, accountNo: string, amount: number, content: string): string {
  const cleanBank = bankId.trim();
  const cleanAcc = accountNo.trim();
  const cleanContent = encodeURIComponent(content.trim());
  return `https://img.vietqr.io/image/${cleanBank}-${cleanAcc}-compact2.png?amount=${amount}&addInfo=${cleanContent}&accountName=${encodeURIComponent("HO DAC ANH DUY")}`;
}

/**
 * Create a new Payment Order for automated subscription unlocking
 */
export async function createPaymentOrder(
  user: User,
  module: SubscriptionModule,
  bankConfig: BankConfig = DEFAULT_BANK_CONFIG,
  planOptions?: {
    amount?: number;
    durationDays?: number;
    planName?: string;
  }
): Promise<PaymentOrder> {
  // Generate random unique order code, e.g. THUE7842
  const randNum = Math.floor(1000 + Math.random() * 9000);
  const orderId = `THUE${randNum}`;
  const userHandle = user.email ? user.email.split('@')[0] : user.displayName || user.uid.slice(0, 6);
  const transferContent = `${orderId} ${userHandle}`.toUpperCase().substring(0, 25);

  const amount = planOptions?.amount ?? (bankConfig.pricePerMonth || 300000);
  const durationDays = planOptions?.durationDays ?? 30;

  const orderData: PaymentOrder = {
    id: orderId,
    userId: user.uid,
    userEmail: user.email?.toLowerCase() || "",
    module,
    moduleName: planOptions?.planName || MODULE_NAMES[module] || "Bản Quyền AI",
    amount,
    durationDays,
    status: "pending",
    bankAccount: bankConfig.accountNumber,
    bankName: bankConfig.bankName,
    accountHolder: bankConfig.accountHolder,
    transferContent,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, "orders", orderId), orderData);
  return orderData;
}

/**
 * Update an existing payment order with a new plan
 */
export async function updatePaymentOrderPlan(
  orderId: string,
  module: SubscriptionModule,
  amount: number,
  durationDays: number,
  planName: string
): Promise<boolean> {
  try {
    const ref = doc(db, "orders", orderId);
    await updateDoc(ref, {
      module,
      amount,
      durationDays,
      moduleName: planName,
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.error("Error updating order plan:", err);
    return false;
  }
}

/**
 * Customer notifies that they have completed the bank transfer.
 * Status becomes "pending_verification" so Admin can review and approve.
 */
export async function notifyPaymentTransferred(orderId: string): Promise<boolean> {
  try {
    const orderRef = doc(db, "orders", orderId);
    await updateDoc(orderRef, {
      status: "pending_verification",
      notifiedAt: serverTimestamp(),
    });
    return true;
  } catch (err) {
    console.error("Error notifying payment transferred:", err);
    return false;
  }
}

/**
 * Complete & Activate a Payment Order immediately (unlocks 30 days)
 */
export async function completePaymentOrder(orderId: string): Promise<boolean> {
  try {
    const orderRef = doc(db, "orders", orderId);
    const orderSnap = await getDoc(orderRef);
    if (!orderSnap.exists()) return false;

    const order = orderSnap.data() as PaymentOrder;
    if (order.status === "completed") return true; // already done

    const now = Date.now();
    const durationDays = order.durationDays || 30;
    const durationMs = durationDays * 24 * 60 * 60 * 1000;

    // Fetch user doc
    const userRef = doc(db, "users", order.userId);
    const userSnap = await getDoc(userRef);
    let existingSubs: Record<string, UserSubscription> = {};
    if (userSnap.exists()) {
      existingSubs = userSnap.data()?.subscriptions || {};
    }

    const currentSub = existingSubs[order.module];
    const baseTime = currentSub && currentSub.active && currentSub.expiresAt > now
      ? currentSub.expiresAt
      : now;
    const newExpiresAt = baseTime + durationMs;

    existingSubs[order.module] = {
      active: true,
      expiresAt: newExpiresAt,
      activatedAt: now,
      packageName: MODULE_NAMES[order.module],
      codeUsed: `ORDER_${orderId}`,
    };

    // Save to user profile
    await setDoc(
      userRef,
      {
        email: order.userEmail,
        subscriptions: existingSubs,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Mark order completed
    await updateDoc(orderRef, {
      status: "completed",
      activatedAt: serverTimestamp(),
    });

    // Update local cache
    try {
      localStorage.setItem(`bqlp_sub_${order.userId}`, JSON.stringify(existingSubs));
    } catch (e) {}

    return true;
  } catch (err) {
    console.error("Error completing payment order:", err);
    return false;
  }
}

/**
 * Checks if a user has access to a specific module
 */
export function checkUserModuleAccess(
  user: User | null,
  module: SubscriptionModule,
  profile: UserProfile | null
): { hasAccess: boolean; isExpired?: boolean; expiresAt?: number; daysLeft?: number; isSuperAdmin?: boolean } {
  if (!user) {
    return { hasAccess: false };
  }

  // Super Admin has unlimited free access to all modules
  if (user.email === ADMIN_EMAIL) {
    return { hasAccess: true, isSuperAdmin: true };
  }

  // Check Local Cache as fallback
  let localSubs: Record<string, UserSubscription> = {};
  try {
    const cached = localStorage.getItem(`bqlp_sub_${user.uid}`);
    if (cached) {
      localSubs = JSON.parse(cached);
    }
  } catch (e) {
    // Ignore cache parse errors
  }

  const subscriptions = profile?.subscriptions || localSubs;

  // 1. Check All-Access package
  const allAccessSub = subscriptions?.all_access;
  if (allAccessSub && allAccessSub.active) {
    const now = Date.now();
    if (allAccessSub.expiresAt > now) {
      const daysLeft = Math.ceil((allAccessSub.expiresAt - now) / (1000 * 60 * 60 * 24));
      return { hasAccess: true, expiresAt: allAccessSub.expiresAt, daysLeft };
    }
  }

  // 2. Check Specific Module package
  const modSub = subscriptions?.[module];
  if (modSub && modSub.active) {
    const now = Date.now();
    if (modSub.expiresAt > now) {
      const daysLeft = Math.ceil((modSub.expiresAt - now) / (1000 * 60 * 60 * 24));
      return { hasAccess: true, expiresAt: modSub.expiresAt, daysLeft };
    }
    return { hasAccess: false, isExpired: true, expiresAt: modSub.expiresAt };
  }

  return { hasAccess: false };
}

/**
 * Subscribe to realtime user profile changes
 */
export function subscribeToUserProfile(
  userId: string,
  callback: (profile: UserProfile | null) => void
): () => void {
  if (!userId) {
    callback(null);
    return () => {};
  }

  const userDocRef = doc(db, "users", userId);
  return onSnapshot(
    userDocRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as UserProfile;
        // Cache locally for instant load on refresh
        try {
          if (data.subscriptions) {
            localStorage.setItem(`bqlp_sub_${userId}`, JSON.stringify(data.subscriptions));
          }
        } catch (e) {}
        callback(data);
      } else {
        callback(null);
      }
    },
    (err) => {
      console.warn("Error reading user profile from Firestore:", err);
      // Fallback to local cache
      try {
        const cached = localStorage.getItem(`bqlp_sub_${userId}`);
        if (cached) {
          callback({
            email: auth.currentUser?.email || "",
            subscriptions: JSON.parse(cached),
          });
          return;
        }
      } catch (e) {}
      callback(null);
    }
  );
}

/**
 * Redeem an access code to unlock a package
 */
export async function redeemActivationCode(
  codeText: string,
  user: User
): Promise<{ success: boolean; message: string; module?: string; days?: number }> {
  if (!user) {
    return { success: false, message: "Vui lòng đăng nhập tài khoản Google để kích hoạt gói." };
  }

  const cleanCode = codeText.trim().toUpperCase();
  if (!cleanCode) {
    return { success: false, message: "Vui lòng nhập mã kích hoạt." };
  }

  try {
    const codeRef = doc(db, "access_codes", cleanCode);
    const codeSnap = await getDoc(codeRef);

    if (!codeSnap.exists()) {
      return { success: false, message: "Mã kích hoạt không tồn tại hoặc đã nhập sai." };
    }

    const codeData = codeSnap.data();

    if (!codeData.active) {
      return { success: false, message: "Mã này đã bị vô hiệu hóa hoặc đã hết hiệu lực." };
    }

    if (codeData.max_uses && codeData.uses >= codeData.max_uses) {
      return { success: false, message: "Mã này đã đạt số lượt sử dụng tối đa." };
    }

    const packageType: SubscriptionModule = codeData.packageType || "all_access";
    const durationDays: number = Number(codeData.durationDays) || 30;
    const now = Date.now();
    const durationMs = durationDays * 24 * 60 * 60 * 1000;

    // Fetch existing user profile
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);
    let existingSubs: Record<string, UserSubscription> = {};

    if (userSnap.exists()) {
      existingSubs = userSnap.data()?.subscriptions || {};
    }

    // Extend if currently active, or set from now
    const currentSub = existingSubs[packageType];
    const baseTime = currentSub && currentSub.active && currentSub.expiresAt > now
      ? currentSub.expiresAt
      : now;
    const newExpiresAt = baseTime + durationMs;

    existingSubs[packageType] = {
      active: true,
      expiresAt: newExpiresAt,
      activatedAt: now,
      packageName: MODULE_NAMES[packageType] || packageType,
      codeUsed: cleanCode,
    };

    // Save to user profile
    await setDoc(
      userRef,
      {
        email: user.email || "",
        displayName: user.displayName || "Người dùng",
        subscriptions: existingSubs,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    // Increment code usage
    const newUses = (codeData.uses || 0) + 1;
    const updates: any = {
      uses: newUses,
      lastUsed: serverTimestamp(),
    };
    if (codeData.max_uses && newUses >= codeData.max_uses) {
      updates.active = false;
    }
    await updateDoc(codeRef, updates);

    // Update local cache
    try {
      localStorage.setItem(`bqlp_sub_${user.uid}`, JSON.stringify(existingSubs));
    } catch (e) {}

    return {
      success: true,
      message: `Kích hoạt thành công gói ${MODULE_NAMES[packageType]} (${durationDays} ngày)!`,
      module: MODULE_NAMES[packageType],
      days: durationDays,
    };
  } catch (error: any) {
    console.error("Error redeeming code:", error);
    return {
      success: false,
      message: error?.message || "Đã xảy ra lỗi khi xác thực mã kích hoạt.",
    };
  }
}

/**
 * Grant subscription directly by Admin to an email/uid
 */
export async function grantSubscriptionByAdmin(
  targetUid: string,
  targetEmail: string,
  packageType: SubscriptionModule,
  durationDays: number
): Promise<void> {
  const userRef = doc(db, "users", targetUid);
  const now = Date.now();
  const expiresAt = now + durationDays * 24 * 60 * 60 * 1000;

  const userSnap = await getDoc(userRef);
  let existingSubs: Record<string, UserSubscription> = {};
  if (userSnap.exists()) {
    existingSubs = userSnap.data()?.subscriptions || {};
  }

  existingSubs[packageType] = {
    active: true,
    expiresAt,
    activatedAt: now,
    packageName: MODULE_NAMES[packageType] || packageType,
    codeUsed: "ADMIN_DIRECT_GRANT",
  };

  await setDoc(
    userRef,
    {
      email: targetEmail,
      subscriptions: existingSubs,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

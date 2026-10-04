import React, { useState, useEffect } from "react";
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  serverTimestamp, 
  query, 
  orderBy,
  where,
  onSnapshot 
} from "firebase/firestore";
import { db } from "../services/firebaseService";
import { 
  X, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Users, 
  Key, 
  Calendar, 
  Crown, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  Dices,
  Send,
  Loader2,
  Receipt,
  Landmark,
  Save,
  Check,
  AlertCircle
} from "lucide-react";
import { 
  SubscriptionModule, 
  MODULE_NAMES, 
  grantSubscriptionByAdmin,
  BankConfig,
  DEFAULT_BANK_CONFIG,
  getBankConfig,
  updateBankConfig,
  PaymentOrder,
  completePaymentOrder
} from "../services/subscriptionService";

interface AccessCode {
  id: string;
  code: string;
  active: boolean;
  owner?: string;
  uses: number;
  max_uses?: number;
  packageType?: SubscriptionModule;
  durationDays?: number;
  createdAt?: any;
  lastUsed?: any;
}

export default function AdminModal({ onClose }: { onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<"orders" | "codes" | "direct_grant" | "bank_settings">("orders");
  const [codes, setCodes] = useState<AccessCode[]>([]);
  const [orders, setOrders] = useState<PaymentOrder[]>([]);
  const [newCode, setNewCode] = useState("");
  const [newOwner, setNewOwner] = useState("");
  const [packageType, setPackageType] = useState<SubscriptionModule>("all_access");
  const [durationDays, setDurationDays] = useState<number>(30);
  const [maxUses, setMaxUses] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingVerificationCount = orders.filter((o) => o.status === "pending_verification").length;

  // Bank settings state
  const [bankConfig, setBankConfig] = useState<BankConfig>(DEFAULT_BANK_CONFIG);
  const [isSavingBank, setIsSavingBank] = useState(false);
  const [bankSavedMsg, setBankSavedMsg] = useState(false);

  // Direct grant state
  const [grantEmail, setGrantEmail] = useState("");
  const [grantPackage, setGrantPackage] = useState<SubscriptionModule>("all_access");
  const [grantDays, setGrantDays] = useState<number>(30);
  const [grantStatus, setGrantStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchCodes = async () => {
    try {
      const q = query(collection(db, "access_codes"), orderBy("code"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() } as AccessCode));
      setCodes(data);
    } catch (error) {
      console.error("Error fetching codes:", error);
    }
  };

  const fetchOrders = async () => {
    try {
      const q = query(collection(db, "orders"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map((d: any) => ({ id: d.id, ...d.data() } as PaymentOrder));
      // Sort pending verification first, then newest
      data.sort((a, b) => {
        if (a.status === "pending_verification" && b.status !== "pending_verification") return -1;
        if (b.status === "pending_verification" && a.status !== "pending_verification") return 1;
        return (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
      });
      setOrders(data);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const fetchSettings = async () => {
    try {
      const config = await getBankConfig();
      setBankConfig(config);
    } catch (error) {
      console.error("Error fetching settings:", error);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    Promise.all([fetchCodes(), fetchOrders(), fetchSettings()]).finally(() => {
      setIsLoading(false);
    });

    // Real-time listener for orders so Admin gets live alerts when customer clicks "Báo chuyển khoản"
    const unsub = onSnapshot(collection(db, "orders"), (snap) => {
      const data = snap.docs.map((d: any) => ({ id: d.id, ...d.data() } as PaymentOrder));
      data.sort((a, b) => {
        if (a.status === "pending_verification" && b.status !== "pending_verification") return -1;
        if (b.status === "pending_verification" && a.status !== "pending_verification") return 1;
        return (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
      });
      setOrders(data);
    });

    return () => unsub();
  }, []);

  const generateRandomCode = () => {
    const prefixMap: Record<SubscriptionModule, string> = {
      all_access: "ALL",
      tu_vi: "TUVI",
      tu_tru: "TUTRU",
      thai_at: "THAIAT",
    };
    const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    setNewCode(`${prefixMap[packageType]}-${durationDays}D-${randomSuffix}`);
  };

  const handleAddCode = async () => {
    if (!newCode.trim()) return;
    const cleanCode = newCode.trim().toUpperCase();
    setIsSubmitting(true);
    try {
      await setDoc(doc(db, "access_codes", cleanCode), {
        code: cleanCode,
        active: true,
        owner: newOwner.trim() || "Khách hàng",
        uses: 0,
        max_uses: maxUses || 1,
        packageType,
        durationDays,
        createdAt: serverTimestamp(),
      });
      setNewCode("");
      setNewOwner("");
      await fetchCodes();
    } catch (error) {
      console.error("Error adding code:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleStatus = async (id: string, currentActive: boolean) => {
    try {
      await updateDoc(doc(db, "access_codes", id), {
        active: !currentActive,
      });
      await fetchCodes();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Bạn có chắc muốn xóa vĩnh viễn mã này?")) return;
    try {
      await deleteDoc(doc(db, "access_codes", id));
      await fetchCodes();
    } catch (error) {
      console.error("Error deleting code:", error);
    }
  };

  const handleApproveOrder = async (orderId: string) => {
    try {
      await completePaymentOrder(orderId);
      await fetchOrders();
    } catch (error) {
      console.error("Error approving order:", error);
    }
  };

  const handleSaveBankConfig = async () => {
    setIsSavingBank(true);
    try {
      await updateBankConfig(bankConfig);
      setBankSavedMsg(true);
      setTimeout(() => setBankSavedMsg(false), 2500);
    } catch (error) {
      console.error("Error saving bank config:", error);
    } finally {
      setIsSavingBank(false);
    }
  };

  const handleDirectGrant = async () => {
    if (!grantEmail.trim()) {
      setGrantStatus({ type: "error", message: "Vui lòng nhập Email của người dùng." });
      return;
    }

    setIsSubmitting(true);
    setGrantStatus(null);
    try {
      const cleanEmail = grantEmail.trim().toLowerCase();
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", cleanEmail));
      const snapshot = await getDocs(q);

      let targetUid = "";
      if (!snapshot.empty) {
        targetUid = snapshot.docs[0].id;
      } else {
        targetUid = "user_" + Math.random().toString(36).substring(2, 10);
      }

      await grantSubscriptionByAdmin(targetUid, cleanEmail, grantPackage, grantDays);
      setGrantStatus({
        type: "success",
        message: `Đã cấp quyền thành công cho ${cleanEmail} (${MODULE_NAMES[grantPackage]} - ${grantDays} ngày)!`,
      });
      setGrantEmail("");
    } catch (err: any) {
      console.error("Direct grant error:", err);
      setGrantStatus({
        type: "error",
        message: err?.message || "Không thể cấp quyền. Vui lòng thử lại sau.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="bg-[#FAF8F5] rounded-3xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col max-h-[90vh] border border-amber-200">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white flex justify-between items-center shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none -mr-16 -mt-16" />
          <div className="flex items-center gap-3 relative z-10">
            <div className="p-2.5 bg-amber-500/20 rounded-2xl border border-amber-400/30 text-amber-300">
              <Crown className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black uppercase tracking-wider font-serif text-amber-100">
                Quản Trị Bản Quyền AI & Thu Phí
              </h3>
              <p className="text-[11px] text-amber-300/80 uppercase font-bold tracking-widest">
                Thuê 1 Tháng 300k • Mở Tự Động • VietQR
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors relative z-10">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-amber-200/80 bg-amber-50/50 px-4 sm:px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("orders")}
            className={`py-3 px-3.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "orders" ? "border-amber-700 text-amber-900" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Receipt className="w-4 h-4" />
            <span>Lịch Sử Đơn Hàng ({orders.length})</span>
            {pendingVerificationCount > 0 && (
              <span className="px-1.5 py-0.5 bg-rose-600 text-white rounded-full text-[10px] font-black animate-pulse">
                {pendingVerificationCount} cần duyệt
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab("bank_settings")}
            className={`py-3 px-3.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "bank_settings" ? "border-amber-700 text-amber-900" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Cấu Hình Ngân Hàng & Giá</span>
          </button>

          <button
            onClick={() => setActiveTab("codes")}
            className={`py-3 px-3.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "codes" ? "border-amber-700 text-amber-900" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Key className="w-4 h-4" />
            <span>Mã Kích Hoạt ({codes.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("direct_grant")}
            className={`py-3 px-3.5 text-xs font-black uppercase tracking-wider border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === "direct_grant" ? "border-amber-700 text-amber-900" : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Cấp Quyền Cho Email</span>
          </button>
        </div>

        {/* Tab: Orders List */}
        {activeTab === "orders" && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wide">
                  Đơn Hàng Thuê Bản Quyền (1 Tháng / 1 Năm / Toàn Năng)
                </h4>
                <p className="text-xs text-slate-500">
                  Khi khách bấm quét mã và xác nhận, tab được tự động kích hoạt ngay cho tài khoản Gmail tương ứng theo đúng gói đã chọn.
                </p>
              </div>
              <button
                onClick={fetchOrders}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
              >
                Làm mới
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <Receipt className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm font-medium">Chưa có đơn hàng nào được tạo.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 hover:border-amber-300 transition-all"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-black text-sm text-slate-900 px-2 py-0.5 bg-white rounded-lg border border-slate-200">
                          {o.id}
                        </span>
                        <span className="text-xs font-black text-slate-800">
                          {o.userEmail}
                        </span>
                        <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[9px] font-black rounded-full uppercase">
                          {o.moduleName} ({o.durationDays || 30} ngày)
                        </span>
                        {o.status === "completed" ? (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-black rounded-full uppercase flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Đã Kích Hoạt ({o.durationDays ? `${o.durationDays} Ngày` : "30 Ngày"})
                          </span>
                        ) : o.status === "pending_verification" ? (
                          <span className="px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black rounded-full uppercase flex items-center gap-1 animate-pulse">
                            <AlertCircle className="w-3 h-3" /> Khách Đã Báo CK - Cần Duyệt
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-black rounded-full uppercase flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Đang Chờ Khách CK
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-3 flex-wrap">
                        <span>Số tiền: <strong className="text-slate-800 font-serif font-black">{o.amount?.toLocaleString("vi-VN")} đ</strong></span>
                        <span>•</span>
                        <span>Thời hạn: <strong className="text-amber-900 font-bold">{o.durationDays || 30} ngày</strong></span>
                        <span>•</span>
                        <span>Cú pháp: <strong className="font-mono text-amber-900 bg-amber-50 px-1 rounded">{o.transferContent}</strong></span>
                      </div>
                    </div>

                    {o.status !== "completed" && (
                      <button
                        onClick={() => handleApproveOrder(o.id)}
                        className={`px-3.5 py-2 ${
                          o.status === "pending_verification"
                            ? "bg-emerald-600 hover:bg-emerald-700 ring-2 ring-emerald-400"
                            : "bg-slate-800 hover:bg-slate-900"
                        } text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all self-end sm:self-center`}
                      >
                        <Check className="w-4 h-4" />
                        <span>{o.status === "pending_verification" ? "Xác Nhận Đã Nhận Tiền & Mở Khóa" : "Kích Hoạt Ngay"}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Bank Settings */}
        {activeTab === "bank_settings" && (
          <div className="flex-1 overflow-y-auto p-6 bg-white space-y-5">
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
              <strong className="block font-black uppercase mb-1">Cấu Hình Tài Khoản Nhận Tiền & VietQR:</strong>
              Mã QR thanh toán của ứng dụng sẽ tự động sử dụng thông tin ngân hàng và mức giá bạn cài đặt bên dưới.
            </div>

            <div className="max-w-md mx-auto space-y-4">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Mã Ngân Hàng (VietQR Bank Code)
                </label>
                <select
                  value={bankConfig.bankId}
                  onChange={(e) => setBankConfig({ ...bankConfig, bankId: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:border-amber-500"
                >
                  <option value="MB">MB Bank (Ngân Hàng Quân Đội)</option>
                  <option value="VCB">Vietcombank (Ngoại Thương Việt Nam)</option>
                  <option value="TCB">Techcombank (Kỹ Thương Việt Nam)</option>
                  <option value="ICB">VietinBank (Công Thương Việt Nam)</option>
                  <option value="BIDV">BIDV (Đầu Tư & Phát Triển)</option>
                  <option value="ACB">ACB (Á Châu)</option>
                  <option value="VPB">VPBank (Việt Nam Thịnh Vượng)</option>
                  <option value="TPB">TPBank (Tiên Phong)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Tên Ngân Hàng Hiển Thị
                </label>
                <input
                  type="text"
                  value={bankConfig.bankName}
                  onChange={(e) => setBankConfig({ ...bankConfig, bankName: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Số Tài Khoản Ngân Hàng
                </label>
                <input
                  type="text"
                  value={bankConfig.accountNumber}
                  onChange={(e) => setBankConfig({ ...bankConfig, accountNumber: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-mono font-bold text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Tên Chủ Tài Khoản (Không Dấu)
                </label>
                <input
                  type="text"
                  value={bankConfig.accountHolder}
                  onChange={(e) => setBankConfig({ ...bankConfig, accountHolder: e.target.value.toUpperCase() })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-black uppercase text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Giá Thuê 1 Tab / 1 Tháng (VNĐ)
                </label>
                <input
                  type="number"
                  step="10000"
                  value={bankConfig.pricePerMonth}
                  onChange={(e) => setBankConfig({ ...bankConfig, pricePerMonth: Number(e.target.value) })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-serif font-black text-amber-900 outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Số Điện Thoại / Zalo Hỗ Trợ Khách Hàng (Tùy chọn)
                </label>
                <input
                  type="text"
                  placeholder="Ví dụ: 09xx.xxx.xxx"
                  value={bankConfig.hotlinePhone || ""}
                  onChange={(e) => setBankConfig({ ...bankConfig, hotlinePhone: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:border-amber-500"
                />
              </div>

              {bankSavedMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-1.5 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Đã lưu cấu hình ngân hàng & giá thành công!</span>
                </div>
              )}

              <button
                onClick={handleSaveBankConfig}
                disabled={isSavingBank}
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-700 hover:to-amber-900 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg shadow-amber-600/20 transition-all flex items-center justify-center gap-2"
              >
                {isSavingBank ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Lưu Cấu Hình Thanh Toán</span>
              </button>
            </div>
          </div>
        )}

        {/* Tab 1: Create and Manage Access Codes */}
        {activeTab === "codes" && (
          <div className="flex-1 overflow-hidden flex flex-col">
            {/* Create Code Form */}
            <div className="p-4 sm:p-5 bg-white border-b border-slate-200/80 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Mã kích hoạt</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      placeholder="VD: TUVI-30D-892"
                      value={newCode}
                      onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-slate-800 outline-none focus:border-amber-500"
                    />
                    <button
                      onClick={generateRandomCode}
                      className="p-2 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-xl transition-colors border border-amber-200"
                      title="Tạo mã ngẫu nhiên"
                    >
                      <Dices className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Gói phân hệ</label>
                  <select
                    value={packageType}
                    onChange={(e) => setPackageType(e.target.value as SubscriptionModule)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                  >
                    <option value="tu_vi">Tử Vi Đẩu Số AI</option>
                    <option value="tu_tru">Tứ Trụ Bát Tự AI</option>
                    <option value="thai_at">Thái Ất Thần Kinh AI</option>
                    <option value="all_access">Toàn Bộ Hệ Thống (All-Access)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Thời hạn</label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                  >
                    <option value={7}>7 Ngày</option>
                    <option value={30}>30 Ngày (1 Tháng)</option>
                    <option value={90}>90 Ngày (3 Tháng)</option>
                    <option value={365}>365 Ngày (1 Năm)</option>
                    <option value={36500}>Trọn Đời (Vĩnh Viễn)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Ghi chú người nhận</label>
                  <input
                    type="text"
                    placeholder="VD: Anh Nam, Chị Lan..."
                    value={newOwner}
                    onChange={(e) => setNewOwner(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleAddCode}
                  disabled={isSubmitting || !newCode.trim()}
                  className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-md disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Thêm Mã Kích Hoạt Mới</span>
                </button>
              </div>
            </div>

            {/* List codes */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
              {codes.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  Chưa có mã kích hoạt nào được tạo.
                </div>
              ) : (
                codes.map((c) => {
                  const pkg = c.packageType || "all_access";
                  const duration = c.durationDays || 30;
                  const isExhausted = c.max_uses ? c.uses >= c.max_uses : false;

                  return (
                    <div
                      key={c.id}
                      className="p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 hover:border-amber-300 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-xl ${c.active && !isExhausted ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>
                          <Key className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono font-black text-sm text-slate-800 tracking-wider">
                              {c.code}
                            </span>
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-900 text-[9px] font-black rounded-full uppercase">
                              {MODULE_NAMES[pkg] || pkg}
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[9px] font-black rounded-full">
                              {duration >= 36500 ? "Vĩnh viễn" : `${duration} ngày`}
                            </span>
                            {c.active && !isExhausted ? (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-black rounded-full uppercase">
                                Hoạt động
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-rose-100 text-rose-800 text-[9px] font-black rounded-full uppercase">
                                {isExhausted ? "Hết lượt" : "Đã khóa"}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-[10px] text-slate-400 font-bold">
                            <span>Ghi chú: {c.owner || "Khách hàng"}</span>
                            <span>•</span>
                            <span>Đã dùng: {c.uses}/{c.max_uses || 1} lượt</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          onClick={() => toggleStatus(c.id, c.active)}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-colors ${
                            c.active
                              ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                          }`}
                        >
                          {c.active ? "Khóa mã" : "Mở mã"}
                        </button>
                        <button
                          onClick={() => handleDelete(c.id)}
                          className="p-1.5 bg-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-colors"
                          title="Xóa mã"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Direct Grant to Email */}
        {activeTab === "direct_grant" && (
          <div className="p-6 overflow-y-auto space-y-5 bg-white flex-1">
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 leading-relaxed">
              <strong className="block font-black uppercase mb-1">Cấp quyền trực tiếp không cần mã:</strong>
              Khi khách hàng chuyển khoản và cung cấp Email Google của họ, bạn chỉ cần nhập Email vào đây và bấm "Cấp quyền ngay". Hệ thống sẽ kích hoạt bản quyền trực tiếp vào tài khoản của người đó.
            </div>

            <div className="space-y-4 max-w-md mx-auto">
              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Email Google của người dùng
                </label>
                <input
                  type="email"
                  placeholder="user@gmail.com"
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Gói Bản Quyền Cần Mở
                </label>
                <select
                  value={grantPackage}
                  onChange={(e) => setGrantPackage(e.target.value as SubscriptionModule)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                >
                  <option value="tu_vi">Luận Giải Tử Vi Đẩu Số AI</option>
                  <option value="tu_tru">Luận Giải Tứ Trụ Bát Tự AI</option>
                  <option value="thai_at">Luận Giải Thái Ất Thần Kinh AI</option>
                  <option value="all_access">Toàn Bộ Hệ Thống (All-Access)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1">
                  Thời Gian Cấp Quyền
                </label>
                <select
                  value={grantDays}
                  onChange={(e) => setGrantDays(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                >
                  <option value={7}>7 Ngày</option>
                  <option value={30}>30 Ngày (1 Tháng)</option>
                  <option value={90}>90 Ngày (3 Tháng)</option>
                  <option value={365}>365 Ngày (1 Năm)</option>
                  <option value={36500}>Trọn Đời (Vĩnh Viễn)</option>
                </select>
              </div>

              {grantStatus && (
                <div
                  className={`p-3 rounded-2xl text-xs font-bold ${
                    grantStatus.type === "success"
                      ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      : "bg-rose-50 text-rose-800 border border-rose-200"
                  }`}
                >
                  {grantStatus.message}
                </div>
              )}

              <button
                onClick={handleDirectGrant}
                disabled={isSubmitting || !grantEmail.trim()}
                className="w-full py-3.5 bg-gradient-to-r from-amber-600 to-amber-800 hover:from-amber-700 hover:to-amber-900 text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-lg shadow-amber-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Kích Hoạt Ngay Cho Tài Khoản Này</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-between items-center text-xs">
          <span className="text-slate-500 text-[11px]">
            Hệ thống phân quyền & thu phí AI Thái Ất • Tử Vi • Tứ Trụ
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl transition-all"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

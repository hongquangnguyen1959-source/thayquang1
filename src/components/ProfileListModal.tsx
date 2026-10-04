import React, { useRef, useState } from "react";
import { X, Trash2, Users, Calendar, Download, Upload, Cloud, HardDrive, Search } from "lucide-react";
import { exportDataToJsonFile, readJsonFile } from "../services/profileStorageService";

interface Profile {
  id: string;
  name: string;
  year: number | string;
  month: number | string;
  day: number | string;
  hour: number | string;
  gender: "male" | "female";
  isLunar: boolean;
  createdAt: number;
}

interface ProfileListModalProps {
  onClose: () => void;
  savedProfiles: Profile[];
  onLoadProfile: (profile: Profile) => void;
  onDeleteProfile: (id: string) => void;
  onImportProfiles?: (profiles: Profile[]) => void;
  isCloudSynced?: boolean;
}

export default function ProfileListModal({
  onClose,
  savedProfiles,
  onLoadProfile,
  onDeleteProfile,
  onImportProfiles,
  isCloudSynced = false,
}: ProfileListModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleExport = () => {
    if (savedProfiles.length === 0) {
      alert("Chưa có lá số nào để xuất file sao lưu.");
      return;
    }
    const dateStr = new Date().toISOString().slice(0, 10);
    exportDataToJsonFile(savedProfiles, `danh_sach_than_chu_bat_tu_${dateStr}.json`);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const items = await readJsonFile(file);
      const validProfiles: Profile[] = [];
      items.forEach((item: any) => {
        if (item && item.name && (item.year || item.day)) {
          validProfiles.push({
            id: item.id || Date.now().toString() + Math.random().toString(36).slice(2, 6),
            name: String(item.name).trim(),
            year: item.year || 2000,
            month: item.month || 1,
            day: item.day || 1,
            hour: item.hour !== undefined ? item.hour : 0,
            gender: item.gender === "female" || item.gender === "F" ? "female" : "male",
            isLunar: !!item.isLunar,
            createdAt: item.createdAt || Date.now(),
          });
        }
      });

      if (validProfiles.length === 0) {
        alert("Không tìm thấy dữ liệu lá số hợp lệ trong file này.");
        return;
      }

      if (onImportProfiles) {
        onImportProfiles(validProfiles);
      }
    } catch (err: any) {
      alert(err?.message || "Không thể đọc file sao lưu. Vui lòng kiểm tra lại file JSON.");
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const filteredProfiles = savedProfiles.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-md">
      <div className="bg-[#fcf8f1] rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] border border-amber-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex justify-between items-center shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-xl">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black uppercase tracking-wider font-sans">
                Danh Sách Thân Chủ (Tứ Trụ)
              </h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] text-blue-200/80 uppercase font-bold">
                  {savedProfiles.length} hồ sơ đã lưu
                </span>
                {isCloudSynced ? (
                  <span className="inline-flex items-center gap-1 text-[9px] bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded-full font-semibold">
                    <Cloud className="w-3 h-3" /> Đã đồng bộ Cloud
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[9px] bg-amber-500/30 text-amber-200 px-2 py-0.5 rounded-full font-semibold" title="Đăng nhập tài khoản Google để tự động lưu trên đám mây">
                    <HardDrive className="w-3 h-3" /> Lưu trên thiết bị này
                  </span>
                )}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white/10 rounded-full transition-colors cursor-pointer text-slate-300 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar: Backup / Restore / Search */}
        <div className="p-3 bg-white border-b border-slate-200/80 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExport}
                className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold rounded-xl border border-blue-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
                title="Tải về file JSON sao lưu toàn bộ danh sách thân chủ"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Xuất sao lưu (JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-xl border border-emerald-200 flex items-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-95"
                title="Khôi phục danh sách thân chủ từ file sao lưu JSON"
              >
                <Upload className="w-3.5 h-3.5 text-emerald-600" />
                <span>Nhập sao lưu (JSON)</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <span className="text-[10px] text-slate-400 italic">
              Sao lưu an toàn, không lo mất dữ liệu
            </span>
          </div>

          {savedProfiles.length > 3 && (
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm tên thân chủ..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500/20 font-sans"
              />
            </div>
          )}
        </div>

        {/* Profiles List */}
        <div className="flex-1 overflow-auto p-3 sm:p-4 bg-slate-50/70">
          {savedProfiles.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 sm:p-10 text-center border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-2">
              <Calendar className="w-10 h-10 text-slate-300 mb-1" />
              <p className="text-slate-600 font-bold text-sm">Chưa có lá số nào được lưu trên thiết bị/đường link này.</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Nếu bạn từng lưu trên đường link hoặc thiết bị khác, hãy mở link cũ bấm <b>"Xuất sao lưu (JSON)"</b>, sau đó quay lại đây bấm <b>"Nhập sao lưu (JSON)"</b> để khôi phục lại ngay lập tức!
              </p>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Nhập file sao lưu đã có</span>
              </button>
            </div>
          ) : filteredProfiles.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 text-center border border-slate-200 text-slate-400 text-xs font-medium">
              Không tìm thấy thân chủ phù hợp với từ khóa "{searchTerm}".
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5">
              {filteredProfiles.map((profile) => (
                <div
                  key={profile.id}
                  className="bg-white rounded-2xl p-3 sm:p-3.5 shadow-xs border border-slate-200/80 flex justify-between items-center gap-3 hover:shadow-md hover:border-blue-200 transition-all group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 text-sm truncate">
                        {profile.name}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-bold uppercase ${profile.gender === "female" ? "bg-rose-50 text-rose-600" : "bg-blue-50 text-blue-600"}`}>
                        {profile.gender === "female" ? "Nữ" : "Nam"}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
                      {profile.day}/{profile.month}/{profile.year} - {profile.hour}h {profile.isLunar ? "(ÂL)" : "(DL)"}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onLoadProfile(profile)}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 transition-all uppercase cursor-pointer shadow-xs active:scale-95"
                    >
                      Chọn
                    </button>
                    <button
                      onClick={() => onDeleteProfile(profile.id)}
                      className="p-1.5 bg-slate-100 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-xl transition-colors cursor-pointer"
                      title="Xóa lá số này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer info note */}
        <div className="px-4 py-2.5 bg-slate-100/90 border-t border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-between gap-2">
          <span>💡 <b>Mẹo:</b> Đăng nhập tài khoản Google để lá số tự động đồng bộ trên mọi thiết bị.</span>
        </div>
      </div>
    </div>
  );
}

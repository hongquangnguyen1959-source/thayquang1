import React from 'react';

interface TuViCellProps {
  label: string;
  isThan: boolean;
  zodiac: string;
  canChi: string;
  trangSinh: string;
  daiHan: number;
  tieuHanChi?: string;
  nguyetHan?: string;
  luuDaiHanAges?: number[];
  viewingAge?: number;
  chinhTinh: string[];
  phuTinh: string[];
  tuanTriet: string[];
  index: number;
  options?: {
    showPhuTinh: boolean;
    showThienHinh: boolean;
    showLuuTieuVan: boolean;
    showLuuNienKhac: boolean;
    showCungTieuVan: boolean;
    showLuuTuHoa: boolean;
    showLuuDaiVan: boolean;
    showCungDaiVan: boolean;
  };
  isCungDaiVan?: boolean;
  isCungTieuVan?: boolean;
  isLuuDaiVan?: boolean;
}

const STAR_BRIGHTNESS: Record<string, string[]> = {
  // Ordered by index 0 (Tí) to 11 (Hợi)
  "Tử Vi": ["B", "M", "M", "B", "M", "V", "M", "M", "M", "B", "M", "V"],
  "Thiên Cơ": ["M", "H", "Đ", "M", "Đ", "H", "M", "H", "Đ", "M", "Đ", "H"],
  "Thái Dương": ["H", "H", "V", "M", "V", "M", "M", "Đ", "Đ", "H", "H", "H"],
  "Vũ Khúc": ["V", "M", "V", "H", "M", "Đ", "V", "M", "V", "H", "M", "Đ"],
  "Thiên Đồng": ["V", "H", "Đ", "M", "H", "H", "H", "H", "Đ", "H", "H", "M"],
  "Liêm Trinh": ["V", "M", "V", "H", "M", "H", "M", "M", "V", "H", "M", "H"],
  "Thiên Phủ": ["M", "M", "M", "B", "M", "M", "M", "M", "M", "B", "M", "B"],
  "Thái Âm": ["M", "M", "H", "H", "H", "H", "H", "H", "Đ", "V", "M", "M"],
  "Tham Lang": ["H", "M", "Đ", "H", "M", "H", "H", "M", "Đ", "H", "M", "H"],
  "Cự Môn": ["V", "H", "V", "M", "H", "H", "V", "H", "M", "M", "H", "M"],
  "Thiên Tướng": ["V", "M", "M", "H", "M", "Đ", "V", "M", "M", "H", "M", "Đ"],
  "Thiên Lương": ["M", "M", "M", "M", "V", "H", "M", "M", "H", "Đ", "V", "H"],
  "Thất Sát": ["M", "M", "M", "H", "M", "H", "M", "M", "M", "H", "M", "H"],
  "Phá Quân": ["M", "M", "H", "H", "M", "H", "M", "M", "H", "H", "M", "H"],

  // Tứ cát/bại tinh, Lục sát tinh quan trọng có đắc hãm
  "Kình Dương": ["H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H"], 
  "Đà La": ["H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H"], 
  "Địa Không": ["H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ"], 
  "Địa Kiếp": ["H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ"], 
  "Hỏa Tinh": ["H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ"], 
  "Linh Tinh": ["H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ", "H", "H", "Đ"], 
  "Văn Xương": ["H", "M", "H", "H", "Đ", "V", "H", "M", "H", "H", "Đ", "V"],
  "Văn Khúc": ["H", "M", "H", "H", "Đ", "V", "H", "M", "H", "H", "Đ", "V"]
};

const getStarBrightness = (star: string, index: number): string => {
  const cleanStar = star.replace(/^Lưu\s+/, ''); // Handles "Lưu Kình Dương", "Lưu Đà La", "Lưu Thiên Mã", etc.
  const levels = STAR_BRIGHTNESS[cleanStar];
  if (!levels) return '';
  const val = levels[index % 12];
  return val ? `(${val})` : '';
};

export const TuViCell: React.FC<TuViCellProps> = ({ label, isThan, zodiac, canChi, trangSinh, daiHan, chinhTinh, phuTinh, tuanTriet, index, options, isCungDaiVan, isCungTieuVan, isLuuDaiVan }) => {
  const ttSet = Array.from(new Set(tuanTriet));
  const ttDisplay = ttSet.join(' - ');

  const visiblePhuTinh = phuTinh.filter(star => {
    if (!options) return true;
    
    // Tùy chọn độc lập
    if (!options.showThienHinh && star === 'Thiên Hình') return false;
    
    // Lưu ý: options.showLuuTieuVan là dành cho LƯU Lộc, LƯU Kình, LƯU Đà. Không được ẩn gốc.
    if (!options.showLuuTieuVan && ['Lưu Lộc Tồn', 'Lưu Kình Dương', 'Lưu Đà La'].includes(star)) return false;
    
    // Tứ Hóa Lưu Niên
    if (!options.showLuuTuHoa && star.startsWith('Lưu Hóa')) return false;

    // Lưu Niên Khác (Lưu Thái Tuế, Lưu Tang Môn, Lưu Bạch Hổ, Lưu Thiên Khốc, Lưu Thiên Hư, Lưu Thiên Mã)
    if (!options.showLuuNienKhac && ['Lưu Thái Tuế', 'Lưu Tang Môn', 'Lưu Bạch Hổ', 'Lưu Thiên Khốc', 'Lưu Thiên Hư', 'Lưu Thiên Mã'].includes(star)) {
      return false;
    }

    // Tùy chọn "Các phụ tinh"
    if (!options.showPhuTinh) {
      // Bên Tuvilotuyen, khi tắt 'Các phụ tinh', họ VẪN GIỮ CÁC CÁT TINH SÁT TINH (Trung Tinh) QUAN TRỌNG:
      const alwaysVisibleStars = [
        'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ',
        'Tả Phụ', 'Tả Phù', 'Hữu Bật',
        'Thiên Khôi', 'Thiên Việt',
        'Văn Xương', 'Văn Khúc',
        'Kình Dương', 'Đà La',
        'Hỏa Tinh', 'Linh Tinh',
        'Địa Không', 'Địa Kiếp',
        'Lộc Tồn', 'Thiên Mã',
        'Thiên Hình' // Thiên Hình có toggle riêng nên bypass ở đây
      ];
      if (!alwaysVisibleStars.includes(star) && !star.startsWith('Lưu ')) {
        return false;
      }
    }
    
    return true;
  });

  const getStarColor = (star: string) => {
    // Hỏa: Đỏ
    if (['Thái Dương', 'Liêm Trinh', 'Hỏa Tinh', 'Linh Tinh', 'Địa Không', 'Địa Kiếp', 'Thiên Khôi', 'Thiên Việt', 'Hoa Cái', 'Thiên Mã', 'Thiên Hình', 'Hồng Loan', 'Cô Thần', 'Quả Tú', 'Kiếp Sát', 'Quan Phù', 'Tử Phù', 'Bệnh Phù', 'Điếu Khách', 'Phục Binh'].includes(star)) return 'text-red-600';
    // Thủy: Đen
    if (['Thiên Đồng', 'Thái Âm', 'Cự Môn', 'Thiên Tướng', 'Phá Quân', 'Hóa Kỵ', 'Văn Khúc', 'Thiên Diêu', 'Thiên Hỷ', 'Thiên Y', 'Lưu Hà', 'Phá Toái', 'Thiên Khốc', 'Thiên Hư', 'Đại Hao', 'Tiểu Hao', 'Thiên Không', 'Thiên Sứ', 'Thanh Long'].includes(star)) return 'text-slate-900';
    // Thổ: Vàng (Amber)
    if (['Tử Vi', 'Thiên Phủ', 'Lộc Tồn', 'Hóa Lộc', 'Tả Phụ', 'Hữu Bật', 'Thiên Quan', 'Thiên Phúc', 'Đường Phù', 'Quốc Ấn', 'Thai Phụ', 'Phong Cáo', 'Tam Thai', 'Bát Tọa', 'Ân Quang', 'Thiên Quý', 'Thiên Tài', 'Thiên Thọ', 'Thiên Thương'].includes(star)) return 'text-amber-600';
    // Kim: Xám (Slate)
    if (['Vũ Khúc', 'Thất Sát', 'Kình Dương', 'Đà La', 'Văn Xương', 'Bạch Hổ', 'Tướng Quân', 'Phượng Các', 'Giải Thần', 'Đẩu Quân', 'Lực Sĩ'].includes(star)) return 'text-slate-500';
    // Mộc: Xanh lá (Green)
    if (['Thiên Cơ', 'Thiên Lương', 'Tham Lang', 'Hóa Khoa', 'Hóa Quyền', 'Đào Hoa', 'Tang Môn', 'Hỷ Thần', 'Thiên La', 'Địa Võng', 'Trực Phù', 'Tuế Phá', 'Thiếu Dương', 'Thiếu Âm', 'Long Đức', 'Phúc Đức', 'Thái Tuế'].includes(star)) return 'text-green-600';

    return 'text-slate-700';
  };

  const goodStarsFull = ['Lộc Tồn', 'Thiên Khôi', 'Thiên Việt', 'Tả Phụ', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Ân Quang', 'Thiên Quý', 'Long Trì', 'Phượng Các', 'Thiên Quan', 'Thiên Phúc', 'Đường Phù', 'Quốc Ấn', 'Thai Phụ', 'Phong Cáo', 'Tam Thai', 'Bát Tọa', 'Hồng Loan', 'Thiên Hỷ', 'Đào Hoa', 'Hoa Cái', 'Thiên Mã', 'Giải Thần', 'Thanh Long', 'Thiếu Dương', 'Thiếu Âm', 'Long Đức', 'Phúc Đức', 'Hỷ Thần', 'Thiên Trù', 'Thiên Tài', 'Thiên Thọ', 'Bác Sĩ', 'Tấu Thư'];
  
  const goodPhuTinh = visiblePhuTinh.filter(s => goodStarsFull.includes(s));
  const badPhuTinh = visiblePhuTinh.filter(s => !goodStarsFull.includes(s));

  return (
    <div className="w-full h-full bg-[#fdfdf7] relative p-1.5 sm:p-2 flex flex-col justify-between group hover:bg-amber-50 transition-colors font-serif overflow-hidden border border-amber-100/20">
      <div className="flex flex-col gap-0.5">
        {/* Top Corners */}
        <div className="flex items-center gap-1 z-10 w-full justify-between">
          <span className="text-[13.5px] md:text-[15px] font-bold text-slate-800 tracking-wider flex-shrink-0">
            {canChi || zodiac}
          </span>
          {daiHan > 0 && options?.showLuuDaiVan !== false && (
            <span className="text-[11.5px] md:text-[12.5px] font-black text-rose-800 bg-rose-50 px-1 py-0.5 rounded flex-shrink-0 border border-rose-100">
              {daiHan}
            </span>
          )}
        </div>

        {/* Tuần Triệt Row */}
        <div className="w-full flex justify-center items-center mt-0 z-10">
          {ttDisplay && (
            <span className="text-[12px] md:text-[14px] font-black text-white bg-slate-800 px-1.5 py-[1px] rounded-sm uppercase tracking-widest shadow-md">
              {ttDisplay}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col flex-1 justify-start pt-0.5 pb-0.5 overflow-hidden">
        {/* Major Stars (Chính tinh) */}
        <div className="flex flex-col items-center gap-0 mb-1 z-10">
          {chinhTinh.map((star, idx) => {
            const brightness = getStarBrightness(star, index);
            return (
              <span key={idx} className={`text-[15.5px] md:text-[17.5px] font-black uppercase tracking-wide text-center leading-[1.15] drop-shadow-md ${getStarColor(star)}`}>
                {star}
                {brightness && (
                  <span className="text-[13px] md:text-[14px] font-bold normal-case ml-0.5 opacity-90">
                    {brightness}
                  </span>
                )}
              </span>
            );
          })}
        </div>

        {/* Minor Stars (Phụ tinh) - 2 Columns */}
        <div className="grid grid-cols-2 gap-x-1 gap-y-0 text-[13px] md:text-[14px] z-10 w-full overflow-hidden content-start">
          <div className="flex flex-col items-start gap-y-[1px] content-start min-w-0">
            {goodPhuTinh.map((star, idx) => {
              const brightness = getStarBrightness(star, index);
              return (
                <span key={idx} className={`leading-[1.12] truncate w-full font-semibold ${getStarColor(star)}`} title={brightness ? `${star} ${brightness}` : star}>
                  {star}
                  {brightness && (
                    <span className="text-[11.5px] font-bold normal-case ml-0.5 opacity-80">
                      {brightness}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
          <div className="flex flex-col items-start gap-y-[1px] content-start min-w-0">
            {badPhuTinh.map((star, idx) => {
              const brightness = getStarBrightness(star, index);
              return (
                <span key={idx} className={`leading-[1.12] truncate w-full font-semibold ${getStarColor(star)}`} title={brightness ? `${star} ${brightness}` : star}>
                  {star}
                  {brightness && (
                    <span className="text-[11.5px] font-bold normal-case ml-0.5 opacity-80">
                      {brightness}
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      
      {/* Footer Area with inline Label */}
      <div className="mt-auto flex flex-col pt-0.5 z-20 w-full bg-white/98 shadow-[-2px_-4px_8px_rgba(0,0,0,0.02)] rounded-t-lg">
        <div className="text-[13px] md:text-[14px] font-black uppercase tracking-[0.05em] text-center truncate mb-0 text-black">
          {label}
        </div>
        
        <div className="flex items-center justify-between w-full relative z-10">
          <div className="flex items-center min-w-[20px]">
            {isThan && (
              <span className="text-[9.5px] md:text-[10.5px] font-black text-blue-700 bg-blue-50 border border-blue-200 px-1 py-[0.5px] rounded shadow-none leading-none">
                THÂN
              </span>
            )}
          </div>
          
          {trangSinh && (
              <span className="text-[11.5px] md:text-[12.5px] font-black text-slate-700 tracking-wider">
                {trangSinh}
              </span>
          )}

          <div className="text-[10px] md:text-[11px] text-slate-400 font-bold uppercase min-w-[20px] text-right">
            {zodiac}
          </div>
        </div>
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] text-[55px] md:text-[65px] font-black text-slate-100 opacity-20 select-none uppercase z-0 pointer-events-none">
        {zodiac}
      </div>

      {options?.showCungDaiVan && isCungDaiVan && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[150%] text-[13px] font-black text-rose-500/80 uppercase z-0 pointer-events-none whitespace-nowrap rotate-[-15deg]">
          ĐẠI VẬN
        </div>
      )}
      {options?.showCungTieuVan && isCungTieuVan && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[100%] text-[12px] font-black text-amber-500/80 uppercase z-0 pointer-events-none whitespace-nowrap rotate-[15deg]">
          TIỂU VẬN
        </div>
      )}
      {options?.showLuuDaiVan && isLuuDaiVan && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-0 text-[12px] font-black text-blue-500/80 uppercase z-0 pointer-events-none whitespace-nowrap">
          LƯU ĐẠI VẬN
        </div>
      )}
    </div>
  );
};

export default TuViCell;
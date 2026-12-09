import { useMemo, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { getYearCanChi } from '../data/canChi';
import { formatViDate, getFullDayInfo, parseIsoDate } from '../data/lunarCalendar';
import { evaluateHoursForDay } from '../engine/scoring';

interface HourSelectorViewProps {
  selectedIso: string;
  onChangeSelectedIso: (iso: string) => void;
  birthYear: number | null;
  onChangeBirthYear: (year: number | null) => void;
}

const NINE_TIER_GUIDE = [
  { tier: 'Hạng Nhất', rule: '3 cách tốt', verdict: 'Rất nên dùng' },
  { tier: 'Hạng Nhì', rule: '2 cách tốt', verdict: 'Nên dùng' },
  { tier: 'Hạng Ba', rule: '1 cách tốt (không xấu)', verdict: 'Khá nên dùng' },
  { tier: 'Hạng Tư', rule: '2 cách tốt, 1 cách xấu', verdict: 'Khá nên dùng' },
  { tier: 'Hạng Năm', rule: '1 cách tốt, 1 cách xấu', verdict: 'Tạm dùng' },
  { tier: 'Hạng Sáu', rule: '1 cách xấu (không tốt)', verdict: 'Chẳng nên dùng' },
  { tier: 'Hạng Bảy', rule: '2 cách xấu, 1 cách tốt', verdict: 'Chẳng nên dùng' },
  { tier: 'Hạng Tám', rule: '2 cách xấu', verdict: 'Quyết không nên dùng' },
  { tier: 'Hạng Chín', rule: '3 cách xấu', verdict: 'Tuyệt đối chẳng nên dùng' },
];

export function HourSelectorView({
  selectedIso,
  onChangeSelectedIso,
  birthYear,
  onChangeBirthYear,
}: HourSelectorViewProps) {
  const [onlyHoangDao, setOnlyHoangDao] = useState(true);

  const effectiveYear = birthYear ?? 1960;
  const userAge = useMemo(() => getYearCanChi(effectiveYear), [effectiveYear]);

  const dayInfo = useMemo(() => {
    const { year, month, day } = parseIsoDate(selectedIso);
    return getFullDayInfo(year, month, day);
  }, [selectedIso]);

  const hours = useMemo(() => {
    const all = evaluateHoursForDay(dayInfo.dayCanChi, effectiveYear);
    if (onlyHoangDao) {
      return all.filter((h) => h.hour.isHoangDao).sort((a, b) => a.rank.tier - b.rank.tier);
    }
    return all;
  }, [dayInfo.dayCanChi, effectiveYear, onlyHoangDao]);

  const bestDaytimeHour = useMemo(() => {
    const hd = evaluateHoursForDay(dayInfo.dayCanChi, effectiveYear)
      .filter((h) => h.hour.isHoangDao)
      .sort((a, b) => a.rank.tier - b.rank.tier);
    return hd.find((h) => h.convenience !== 'dem_khuya') ?? hd[0];
  }, [dayInfo.dayCanChi, effectiveYear]);

  // 1983-03-17 is Giáp Thìn; let's find an exact Giáp Tý day: 1983-03-07 is Giáp Ngọ (idx 30), +30 days = 1983-04-06 is Giáp Tý (idx 0)!
  const loadCanhTyExample = () => {
    onChangeBirthYear(1960); // Canh Tý (Thổ)
    onChangeSelectedIso('1983-04-06'); // Ngày Giáp Tý
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D8] pb-6">
        <div className="max-w-2xl">
          <p className="text-xs text-[#78716C]">Chương 1 · Mục 7 — Chọn Giờ Tốt Khởi Sự</p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1.5">
            Xếp hạng 6 giờ Hoàng Đạo theo tuổi
          </h1>
          <p className="text-sm text-[#57534E] mt-2 leading-relaxed">
            So đối từng giờ Hoàng Đạo trong ngày theo Thiên Can, Địa Chi và Nạp Âm Ngũ Hành với tuổi
            gia chủ để phân định từ Hạng Nhất đến Hạng Chín.
          </p>
        </div>

        <button
          type="button"
          onClick={loadCanhTyExample}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-[#1C1917] bg-white border border-[#D6CFC3] rounded-md hover:bg-[#F2EEE7] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BookOpen className="w-3.5 h-3.5 text-[#9F2B2B]" aria-hidden="true" />
          Thử ví dụ Chương 1 (Canh Tý · Ngày Giáp Tý)
        </button>
      </section>

      {/* Controls */}
      <section className="bg-white border border-[#E6E1D8] rounded-lg p-5 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
          <div className="md:col-span-4">
            <label htmlFor="hour-date" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Chọn ngày khởi sự
            </label>
            <input
              id="hour-date"
              type="date"
              value={selectedIso}
              onChange={(e) => e.target.value && onChangeSelectedIso(e.target.value)}
              className="w-full h-11 px-3 text-sm font-mono tabular-nums bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
            />
            <p className="text-xs text-[#57534E] mt-1.5">
              Ngày <span className="font-semibold text-[#1C1917]">{dayInfo.dayCanChi.full}</span> (
              {dayInfo.dayCanChi.napAm.name}) · ÂL {dayInfo.lunar.day}/{dayInfo.lunar.month}
            </p>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="hour-birth-year" className="block text-xs font-semibold text-[#44403C] mb-1.5">
              Năm sinh người xem
            </label>
            <input
              id="hour-birth-year"
              type="number"
              min={1920}
              max={2040}
              value={birthYear ?? ''}
              placeholder="1960 (Canh Tý)"
              onChange={(e) => {
                const raw = e.target.value.trim();
                if (!raw) onChangeBirthYear(null);
                else {
                  const n = Number(raw);
                  if (!Number.isNaN(n)) onChangeBirthYear(n);
                }
              }}
              className="w-full h-11 px-3 text-sm font-mono tabular-nums bg-[#FAF8F4] border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
            />
            <p className="text-xs text-[#57534E] mt-1.5">
              Tuổi <span className="font-semibold text-[#1C1917]">{userAge.full}</span> ·{' '}
              {userAge.napAm.name} ({userAge.napAm.hanh})
            </p>
          </div>

          <div className="md:col-span-4 flex flex-col justify-end">
            <div className="flex items-center p-1 bg-[#F2EEE7] rounded-md">
              <button
                type="button"
                onClick={() => setOnlyHoangDao(true)}
                className={`flex-1 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  onlyHoangDao
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                6 Giờ Hoàng Đạo (xếp hạng)
              </button>
              <button
                type="button"
                onClick={() => setOnlyHoangDao(false)}
                className={`flex-1 py-2 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                  !onlyHoangDao
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                Đủ 12 giờ trong ngày
              </button>
            </div>
            {bestDaytimeHour && (
              <p className="text-xs text-[#1F5E45] mt-2">
                Gợi ý thuận tiện ban ngày: <span className="font-semibold">Giờ {bestDaytimeHour.hour.canChi.full}</span> (
                {bestDaytimeHour.timeRange} · {bestDaytimeHour.rank.tierName})
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Main Split: Hours Table + 9-Tier Reference Scale */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-[#E6E1D8] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#ECE7DF]">
            <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
              Chi tiết giờ ngày {dayInfo.dayCanChi.full} ({formatViDate(selectedIso)})
            </h2>
            <p className="text-xs text-[#78716C] mt-0.5">
              So đối với tuổi {userAge.full} ({userAge.napAm.hanh})
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF8F4] border-b border-[#ECE7DF] text-xs font-medium text-[#57534E]">
                  <th className="py-3 pl-5 pr-3 whitespace-nowrap">Giờ &amp; Khung giờ</th>
                  <th className="py-3 px-3 whitespace-nowrap">Loại giờ</th>
                  <th className="py-3 px-3">So đối Can · Chi · Nạp Âm</th>
                  <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Xếp hạng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE7] text-sm">
                {hours.map((item) => {
                  const toneClass =
                    item.rank.tone === 'best'
                      ? 'text-[#1F5E45]'
                      : item.rank.tone === 'good'
                      ? 'text-[#2F6B4F]'
                      : item.rank.tone === 'fair'
                      ? 'text-[#9A5B13]'
                      : 'text-[#B91C1C]';

                  return (
                    <tr
                      key={item.hour.chi}
                      className={item.hour.isHoangDao ? 'bg-white' : 'bg-[#FAF8F4]/70'}
                    >
                      <td className="py-3.5 pl-5 pr-3 align-top whitespace-nowrap">
                        <div className="font-semibold text-[#1C1917]">
                          Giờ {item.hour.canChi.full}
                        </div>
                        <div className="font-mono tabular-nums text-xs text-[#57534E] mt-0.5">
                          {item.timeRange}
                        </div>
                        <div className="text-[11px] text-[#78716C] mt-0.5">
                          {item.hour.canChi.napAm.name} ({item.hour.canChi.napAm.hanh})
                          {item.convenience === 'dem_khuya' ? ' · Khuya' : ''}
                        </div>
                      </td>

                      <td className="py-3.5 px-3 align-top whitespace-nowrap">
                        {item.hour.isHoangDao ? (
                          <div>
                            <span className="text-xs font-semibold text-[#1F5E45]">Hoàng Đạo</span>
                            <p className="text-xs text-[#78716C] mt-0.5">
                              {item.hour.hoangDaoName}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-[#78716C]">Hắc Đạo</span>
                        )}
                      </td>

                      <td className="py-3.5 px-3 align-top text-xs space-y-1">
                        <p
                          className={
                            item.comparison.canRelation.score > 0
                              ? 'text-[#1F5E45]'
                              : item.comparison.canRelation.score < 0
                              ? 'text-[#B91C1C]'
                              : 'text-[#78716C]'
                          }
                        >
                          Can: {item.comparison.canRelation.label} ({item.comparison.canRelation.detail})
                        </p>
                        <p
                          className={
                            item.comparison.chiRelation.score > 0
                              ? 'text-[#1F5E45]'
                              : item.comparison.chiRelation.score < 0
                              ? 'text-[#B91C1C]'
                              : 'text-[#78716C]'
                          }
                        >
                          Chi: {item.comparison.chiRelation.label} ({item.comparison.chiRelation.detail})
                        </p>
                        <p
                          className={
                            item.comparison.napAmRelation.score > 0
                              ? 'text-[#1F5E45]'
                              : item.comparison.napAmRelation.score < 0
                              ? 'text-[#B91C1C]'
                              : 'text-[#78716C]'
                          }
                        >
                          Nạp âm: {item.comparison.napAmRelation.label} ({item.comparison.napAmRelation.detail})
                        </p>
                      </td>

                      <td className="py-3.5 pl-3 pr-5 align-top text-right whitespace-nowrap">
                        <div className={`font-semibold text-sm ${toneClass}`}>
                          {item.rank.tierName}
                        </div>
                        <div className="text-xs text-[#57534E] mt-0.5">{item.rank.verdict}</div>
                        <div className="text-[11px] font-mono tabular-nums text-[#78716C] mt-0.5">
                          {item.comparison.goodCount} tốt · {item.comparison.badCount} xấu
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 9-Tier Ranking Scale from Chương 1 */}
        <aside className="lg:col-span-4 bg-white border border-[#E6E1D8] rounded-lg p-5 sm:p-6">
          <h3 className="font-serif text-lg font-semibold text-[#1C1917]">
            Thang 9 hạng giờ (Chương 1)
          </h3>
          <p className="text-xs text-[#78716C] mt-1 mb-4 leading-relaxed">
            Sắp hạng 6 giờ Hoàng Đạo từ tốt đến xấu dựa theo số cách tốt – cách xấu khi so Can, Chi
            và Nạp Âm với tuổi. Nếu giờ Hạng Nhất rơi vào đêm khuya bất tiện, chọn giờ Hạng Nhì ban
            ngày dễ dùng hơn.
          </p>
          <ol className="divide-y divide-[#F2EEE7] text-xs">
            {NINE_TIER_GUIDE.map((g, idx) => (
              <li key={g.tier} className="py-2.5 flex items-baseline justify-between gap-3">
                <div>
                  <span className="font-mono tabular-nums text-[#78716C] mr-2">
                    0{idx + 1}.
                  </span>
                  <span className="font-semibold text-[#1C1917]">{g.tier}</span>
                  <span className="text-[#57534E] ml-1.5">({g.rule})</span>
                </div>
                <span className="text-[#57534E] text-right shrink-0">{g.verdict}</span>
              </li>
            ))}
          </ol>
        </aside>
      </section>
    </div>
  );
}

import { useMemo } from 'react';
import { Clock, AlertTriangle, Compass } from 'lucide-react';
import { formatViDate } from '../data/lunarCalendar';
import { EvaluatedDay, evaluateHoursForDay } from '../engine/scoring';

interface DayDetailPanelProps {
  evaluated: EvaluatedDay;
  birthYear: number | null;
  onOpenHoursTab?: (isoDate: string) => void;
}

function formatDelta(delta: number): string {
  if (delta > 0) return `+${delta}`;
  if (delta < 0) return `${delta}`;
  return '0';
}

function deltaToneClass(delta: number): string {
  if (delta > 0) return 'text-[#1F5E45]';
  if (delta < 0) return 'text-[#B91C1C]';
  return 'text-[#78716C]';
}

function verdictColorClass(verdict: EvaluatedDay['verdict']): string {
  switch (verdict) {
    case 'Thượng Cát':
      return 'text-[#1F5E45]';
    case 'Tốt':
      return 'text-[#1F5E45]';
    case 'Khá':
      return 'text-[#9A5B13]';
    case 'Đại Kỵ':
    case 'Không Nên':
      return 'text-[#B91C1C]';
    default:
      return 'text-[#57534E]';
  }
}

export function DayDetailPanel({
  evaluated,
  birthYear,
  onOpenHoursTab,
}: DayDetailPanelProps) {
  const { day, task } = evaluated;

  const evaluatedHoangDaoHours = useMemo(() => {
    if (birthYear === null) return [];
    return evaluateHoursForDay(day.dayCanChi, birthYear)
      .filter((h) => h.hour.isHoangDao)
      .sort((a, b) => a.rank.tier - b.rank.tier);
  }, [day.dayCanChi, birthYear]);

  const rawHoangDaoHours = useMemo(() => {
    if (birthYear !== null) return [];
    return evaluateHoursForDay(day.dayCanChi, 1984).filter((h) => h.hour.isHoangDao);
  }, [day.dayCanChi, birthYear]);

  return (
    <aside className="bg-white border border-[#E6E1D8] rounded-lg p-6 flex flex-col gap-6">
      {/* Header Summary */}
      <div className="border-b border-[#ECE7DF] pb-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-xs text-[#78716C]">
              {day.weekday} · Dương lịch {formatViDate(day.isoDate)}
            </p>
            <h3 className="font-serif text-2xl font-semibold text-[#1C1917] mt-1">
              Ngày {day.dayCanChi.full}
            </h3>
            <p className="text-sm text-[#57534E] mt-1">
              Âm lịch {day.lunar.day}/{day.lunar.month}
              {day.lunar.leap ? ' (nhuận)' : ''} năm {day.yearCanChi.full} · Tháng{' '}
              {day.monthCanChi.full}
            </p>
          </div>

          <div className="text-right shrink-0">
            <div className="font-mono tabular-nums text-3xl font-semibold text-[#1C1917]">
              {evaluated.finalScore}
              <span className="text-sm font-sans font-normal text-[#78716C] ml-1">điểm</span>
            </div>
            <p className={`text-sm font-semibold mt-0.5 ${verdictColorClass(evaluated.verdict)}`}>
              {evaluated.verdict}
            </p>
          </div>
        </div>

        <div className="mt-3 text-xs text-[#57534E] flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>Nạp âm: {day.dayCanChi.napAm.name} ({day.dayCanChi.napAm.hanh})</span>
          <span aria-hidden="true">·</span>
          <span>Tiết {day.tietKhi.name} (Mùa {day.tietKhi.season})</span>
          {day.tietKhi.isGiaoTiet && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#9A5B13] font-medium">Ngày giao tiết (Trực trùng)</span>
            </>
          )}
        </div>

        {evaluated.isForbidden && (
          <div className="mt-4 p-3.5 bg-[#FEF2F2] border border-[#FECACA] rounded-md text-sm text-[#991B1B]">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold">Cảnh báo Đại Kỵ</p>
                <ul className="mt-1 space-y-0.5 text-xs">
                  {evaluated.forbiddenReasons.map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Step-by-step Chương 1 Arithmetic Breakdown */}
      <div>
        <div className="flex items-baseline justify-between mb-3">
          <h4 className="font-serif text-base font-semibold text-[#1C1917]">
            Phiếu chấm điểm chi tiết
          </h4>
          <span className="text-xs font-mono tabular-nums text-[#78716C]">
            Tạm chọn: {evaluated.tempScore} đ
            {evaluated.ageComparison ? ` → Sau tuổi: ${evaluated.finalScore} đ` : ''}
          </span>
        </div>

        <dl className="divide-y divide-[#F2EEE7] text-sm">
          {/* Base day row */}
          <div className="py-2.5 flex items-start justify-between gap-4">
            <div>
              <dt className="font-medium text-[#1C1917]">1. Ngày tốt căn bản</dt>
              <dd className="text-xs text-[#57534E] mt-0.5">
                {evaluated.isBaseDay
                  ? evaluated.baseMatchReason
                  : `Không nằm trong danh sách ngày tốt căn bản của ${task.shortName}`}
              </dd>
            </div>
            <span
              className={`font-mono tabular-nums font-semibold shrink-0 ${deltaToneClass(
                evaluated.baseScore
              )}`}
            >
              {formatDelta(evaluated.baseScore)}
            </span>
          </div>

          {/* Special priority bonus if any */}
          {evaluated.breakdown
            .filter((b) => b.category === 'special')
            .map((b, i) => (
              <div key={i} className="py-2.5 flex items-start justify-between gap-4">
                <div>
                  <dt className="font-medium text-[#1C1917]">{b.label}</dt>
                  <dd className="text-xs text-[#57534E] mt-0.5">{b.detail}</dd>
                </div>
                <span
                  className={`font-mono tabular-nums font-semibold shrink-0 ${deltaToneClass(
                    b.delta
                  )}`}
                >
                  {formatDelta(b.delta)}
                </span>
              </div>
            ))}

          {/* Nhị Thập Bát Tú */}
          <div className="py-2.5 flex items-start justify-between gap-4">
            <div>
              <dt className="font-medium text-[#1C1917]">
                2. Sao {evaluated.mansion.name} ({evaluated.mansion.fullName})
              </dt>
              <dd className="text-xs text-[#57534E] mt-0.5">{evaluated.mansionNote}</dd>
            </div>
            <span
              className={`font-mono tabular-nums font-semibold shrink-0 ${deltaToneClass(
                evaluated.mansionScore
              )}`}
            >
              {formatDelta(evaluated.mansionScore)}
            </span>
          </div>

          {/* 12 Trực */}
          <div className="py-2.5 flex items-start justify-between gap-4">
            <div>
              <dt className="font-medium text-[#1C1917]">3. Trực {day.truc}</dt>
              <dd className="text-xs text-[#57534E] mt-0.5">
                {evaluated.trucStatus === 'hap'
                  ? `Trực hạp với ${task.shortName} (+1)`
                  : evaluated.trucStatus === 'ky'
                  ? `Trực kỵ với ${task.shortName} (-1)`
                  : 'Không thuộc nhóm Trực hạp hay Trực kỵ của vụ này (0)'}
              </dd>
            </div>
            <span
              className={`font-mono tabular-nums font-semibold shrink-0 ${deltaToneClass(
                evaluated.trucScore
              )}`}
            >
              {formatDelta(evaluated.trucScore)}
            </span>
          </div>

          {/* Thần Sát */}
          <div className="py-2.5 flex items-start justify-between gap-4">
            <div>
              <dt className="font-medium text-[#1C1917]">4. Thần Sát theo tiết {day.tietKhi.name}</dt>
              <dd className="text-xs text-[#57534E] mt-1 space-y-1">
                {evaluated.matchedGoodSpirits.length > 0 && (
                  <p className="text-[#1F5E45]">
                    Kiết Thần hạp (+{evaluated.matchedGoodSpirits.length}):{' '}
                    {evaluated.matchedGoodSpirits.join(', ')}
                  </p>
                )}
                {evaluated.matchedBadSpirits.length > 0 && (
                  <p className="text-[#B91C1C]">
                    Hung Sát kỵ (-{evaluated.matchedBadSpirits.length}):{' '}
                    {evaluated.matchedBadSpirits.join(', ')}
                  </p>
                )}
                {evaluated.matchedGoodSpirits.length === 0 &&
                  evaluated.matchedBadSpirits.length === 0 && (
                    <p>Không gặp Kiết Thần hay Hung Sát liên quan đến vụ này.</p>
                  )}
              </dd>
            </div>
            <span
              className={`font-mono tabular-nums font-semibold shrink-0 ${deltaToneClass(
                evaluated.spiritsScore
              )}`}
            >
              {formatDelta(evaluated.spiritsScore)}
            </span>
          </div>

          {/* Age Comparison */}
          <div className="py-2.5 flex items-start justify-between gap-4">
            <div>
              <dt className="font-medium text-[#1C1917]">
                5. So đối tuổi gia chủ
                {evaluated.ageComparison
                  ? ` (${evaluated.ageComparison.userCanChi.full} · ${evaluated.ageComparison.userCanChi.napAm.hanh})`
                  : ''}
              </dt>
              {evaluated.ageComparison ? (
                <dd className="text-xs text-[#57534E] mt-1 space-y-0.5">
                  <p className={deltaToneClass(evaluated.ageComparison.canRelation.score)}>
                    • {evaluated.ageComparison.canRelation.label}:{' '}
                    {evaluated.ageComparison.canRelation.detail} (
                    {formatDelta(evaluated.ageComparison.canRelation.score)})
                  </p>
                  <p className={deltaToneClass(evaluated.ageComparison.chiRelation.score)}>
                    • {evaluated.ageComparison.chiRelation.label}:{' '}
                    {evaluated.ageComparison.chiRelation.detail} (
                    {formatDelta(evaluated.ageComparison.chiRelation.score)})
                  </p>
                  <p className={deltaToneClass(evaluated.ageComparison.napAmRelation.score)}>
                    • {evaluated.ageComparison.napAmRelation.label}:{' '}
                    {evaluated.ageComparison.napAmRelation.detail} (
                    {formatDelta(evaluated.ageComparison.napAmRelation.score)})
                  </p>
                </dd>
              ) : (
                <dd className="text-xs text-[#78716C] mt-0.5">
                  Nhập năm sinh gia chủ ở thanh trên để xét Can, Chi và Nạp Âm.
                </dd>
              )}
            </div>
            <span
              className={`font-mono tabular-nums font-semibold shrink-0 ${deltaToneClass(
                evaluated.ageComparison?.netDelta ?? 0
              )}`}
            >
              {formatDelta(evaluated.ageComparison?.netDelta ?? 0)}
            </span>
          </div>
        </dl>
      </div>

      {/* Vụ 20 Giá Thú An Sàng Dụng Thần block */}
      {evaluated.giaThuAnSang && (
        <div className="border-t border-[#ECE7DF] pt-5">
          <div className="flex items-center gap-2 mb-2.5">
            <Compass className="w-4 h-4 text-[#9F2B2B]" aria-hidden="true" />
            <h4 className="font-serif text-base font-semibold text-[#1C1917]">
              Luận Dụng Thần — Giá Thú An Sàng
            </h4>
          </div>
          <p className="text-xs text-[#57534E] mb-3">
            Lấy tuổi chồng ({evaluated.giaThuAnSang.husbandCanChi.full}) làm chủ, phối hợp Phu – Tử
            tinh tuổi vợ ({evaluated.giaThuAnSang.wifeCanChi.full}).
          </p>
          <div className="text-xs space-y-1.5 text-[#44403C]">
            <p>
              <span className="font-medium text-[#1C1917]">Nguyên Thần Nam (Trường Sinh):</span>{' '}
              Ngày {day.dayCanChi.chi} ứng cung{' '}
              <span className="font-semibold">{evaluated.giaThuAnSang.dayStageForHusband}</span>
              {evaluated.giaThuAnSang.isNguyenThanSinhVuong ? ' — Sinh vượng (Hạp)' : ''}
            </p>
            <p>
              <span className="font-medium text-[#1C1917]">Quan Tinh Nam:</span>{' '}
              {evaluated.giaThuAnSang.husbandQuanSummary}
              {evaluated.giaThuAnSang.isQuanTinh ? ' — Ngày đắc Quan Tinh' : ''}
            </p>
            <p>
              <span className="font-medium text-[#1C1917]">Ấn Thụ Nam:</span>{' '}
              {evaluated.giaThuAnSang.husbandAnSummary}
              {evaluated.giaThuAnSang.isAnThu ? ' — Ngày có Ấn Thụ sinh phù' : ''}
            </p>
            <p>
              <span className="font-medium text-[#1C1917]">Phu Tinh Nữ:</span>{' '}
              {evaluated.giaThuAnSang.wifePhuSummary}
              {evaluated.giaThuAnSang.isPhuTinh ? ' — Ngày hợp Phu Tinh' : ''}
            </p>
            <p>
              <span className="font-medium text-[#1C1917]">Tử Tinh Nữ:</span>{' '}
              {evaluated.giaThuAnSang.wifeTuSummary}
              {evaluated.giaThuAnSang.isTuTinh ? ' — Ngày hợp Tử Tinh' : ''}
            </p>
          </div>
          {evaluated.giaThuAnSang.highlights.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-[#F2EEE7] text-xs text-[#1F5E45] space-y-1">
              {evaluated.giaThuAnSang.highlights.map((h, i) => (
                <p key={i}>• {h}</p>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 6 Giờ Hoàng Đạo xếp hạng theo tuổi */}
      <div className="border-t border-[#ECE7DF] pt-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#9F2B2B]" aria-hidden="true" />
            <h4 className="font-serif text-base font-semibold text-[#1C1917]">
              6 Giờ Hoàng Đạo trong ngày
            </h4>
          </div>
          {onOpenHoursTab && (
            <button
              type="button"
              onClick={() => onOpenHoursTab(day.isoDate)}
              className="text-xs font-medium text-[#9F2B2B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Xem đủ 12 giờ
            </button>
          )}
        </div>

        {birthYear !== null ? (
          <div className="divide-y divide-[#F2EEE7]">
            {evaluatedHoangDaoHours.map((item) => {
              const toneClass =
                item.rank.tone === 'best'
                  ? 'text-[#1F5E45]'
                  : item.rank.tone === 'good'
                  ? 'text-[#2F6B4F]'
                  : item.rank.tone === 'fair'
                  ? 'text-[#9A5B13]'
                  : 'text-[#B91C1C]';

              return (
                <div
                  key={item.hour.chi}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-[#1C1917]">
                        Giờ {item.hour.canChi.full}
                      </span>
                      <span className="font-mono tabular-nums text-xs text-[#57534E]">
                        {item.timeRange}
                      </span>
                    </div>
                    <p className="text-xs text-[#78716C] mt-0.5">
                      {item.hour.hoangDaoName} · {item.hour.canChi.napAm.hanh} ·{' '}
                      {item.comparison.goodCount} tốt, {item.comparison.badCount} xấu
                      {item.convenience === 'dem_khuya' ? ' · Giờ khuya' : ''}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-xs font-semibold block ${toneClass}`}>
                      {item.rank.tierName}
                    </span>
                    <span className="text-[11px] text-[#78716C]">{item.rank.verdict}</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="divide-y divide-[#F2EEE7]">
            {rawHoangDaoHours.map((item) => (
              <div
                key={item.hour.chi}
                className="py-2 flex items-center justify-between text-sm"
              >
                <span className="font-medium text-[#1C1917]">
                  Giờ {item.hour.canChi.full} ({item.hour.hoangDaoName})
                </span>
                <span className="font-mono tabular-nums text-xs text-[#57534E]">
                  {item.timeRange}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}

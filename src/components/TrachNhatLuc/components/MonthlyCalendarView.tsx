import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatIsoDate,
  getFullDayInfo,
  jdFromDate,
  parseIsoDate,
} from '../data/lunarCalendar';
import { DETAILED_TASKS, TaskDefinition } from '../data/tasks';
import { evaluateDayForTask, EvaluatedDay } from '../engine/scoring';
import { DayDetailPanel } from './DayDetailPanel';

interface MonthlyCalendarViewProps {
  selectedTask: TaskDefinition;
  onSelectTaskId: (id: number) => void;
  birthYear: number | null;
  giaThuMode: boolean;
  wifeBirthYear: number | null;
  initialIso: string;
  onOpenHoursTab: (isoDate: string) => void;
}

const WEEKDAY_HEADERS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function MonthlyCalendarView({
  selectedTask,
  onSelectTaskId,
  birthYear,
  giaThuMode,
  wifeBirthYear,
  initialIso,
  onOpenHoursTab,
}: MonthlyCalendarViewProps) {
  const init = parseIsoDate(initialIso);
  const [viewYear, setViewYear] = useState(init.year);
  const [viewMonth, setViewMonth] = useState(init.month);
  const [selectedDateIso, setSelectedDateIso] = useState(initialIso);

  const monthDays = useMemo(() => {
    const count = daysInMonth(viewYear, viewMonth);
    const list: EvaluatedDay[] = [];
    for (let d = 1; d <= count; d++) {
      const fullDay = getFullDayInfo(viewYear, viewMonth, d);
      list.push(
        evaluateDayForTask(fullDay, selectedTask, {
          birthYear,
          giaThuMode,
          wifeBirthYear,
        })
      );
    }
    return list;
  }, [viewYear, viewMonth, selectedTask, birthYear, giaThuMode, wifeBirthYear]);

  const leadingEmptyCells = useMemo(() => {
    const firstJdn = jdFromDate(1, viewMonth, viewYear);
    return ((firstJdn % 7) + 7) % 7; // 0 = Mon .. 6 = Sun
  }, [viewYear, viewMonth]);

  const selectedEvaluated = useMemo(() => {
    const inMonth = monthDays.find((d) => d.day.isoDate === selectedDateIso);
    if (inMonth) return inMonth;
    return monthDays[0];
  }, [monthDays, selectedDateIso]);

  const goPrevMonth = () => {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E6E1D8] pb-5">
        <div>
          <p className="text-xs text-[#78716C]">Lịch Vạn Niên Âm Dương &amp; Tiết Khí</p>
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917] mt-1">
            Lịch chấm điểm theo tháng
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Chọn vụ việc hiển thị trên lịch"
            value={selectedTask.id}
            onChange={(e) => onSelectTaskId(Number(e.target.value))}
            className="h-10 px-3 text-sm bg-white border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
          >
            {DETAILED_TASKS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <div className="flex items-center bg-white border border-[#D6CFC3] rounded-md">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Tháng trước"
              className="p-2.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 text-sm font-mono tabular-nums font-medium text-[#1C1917] whitespace-nowrap">
              Tháng {String(viewMonth).padStart(2, '0')} / {viewYear}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Tháng sau"
              className="p-2.5 text-[#57534E] hover:text-[#1C1917] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Legend (Clean text only, no pills) */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#57534E]">
        <span className="text-[#1F5E45] font-medium">Thượng Cát / Tốt (≥ 7đ ngày căn bản)</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#9A5B13] font-medium">Khá (5–6đ ngày căn bản)</span>
        <span aria-hidden="true">·</span>
        <span className="text-[#B91C1C] font-medium">Đại Kỵ</span>
        <span aria-hidden="true">·</span>
        <span>Màu xám nhạt: ngày không thuộc danh sách căn bản của vụ</span>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white border border-[#E6E1D8] rounded-lg overflow-hidden">
          <div className="grid grid-cols-7 bg-[#FAF8F4] border-b border-[#ECE7DF]">
            {WEEKDAY_HEADERS.map((wd) => (
              <div
                key={wd}
                className="py-2.5 text-center text-xs font-semibold text-[#57534E]"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-[#F2EEE7]">
            {Array.from({ length: leadingEmptyCells }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[96px] bg-[#FAF8F4]/50" />
            ))}

            {monthDays.map((item) => {
              const isSelected = selectedEvaluated.day.isoDate === item.day.isoDate;
              const isGoodBase = item.isBaseDay && !item.isForbidden && item.finalScore >= 7;
              const isMidBase = item.isBaseDay && !item.isForbidden && item.finalScore < 7;

              return (
                <button
                  key={item.day.isoDate}
                  type="button"
                  onClick={() => setSelectedDateIso(item.day.isoDate)}
                  className={`min-h-[96px] p-2 text-left flex flex-col justify-between transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#9F2B2B] ${
                    isSelected
                      ? 'bg-[#9F2B2B]/[0.08] ring-1 ring-inset ring-[#9F2B2B]'
                      : item.isForbidden
                      ? 'bg-[#FEF2F2]/70 hover:bg-[#FEF2F2]'
                      : isGoodBase
                      ? 'bg-[#1F5E45]/[0.05] hover:bg-[#1F5E45]/[0.09]'
                      : 'bg-white hover:bg-[#FAF8F4]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <span className="font-mono tabular-nums text-base font-semibold text-[#1C1917]">
                      {item.day.solarDay}
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-[#78716C]">
                      {item.day.lunar.day === 1
                        ? `${item.day.lunar.day}/${item.day.lunar.month}`
                        : item.day.lunar.day}
                    </span>
                  </div>

                  <div className="space-y-0.5 mt-1">
                    <p className="text-[11px] text-[#44403C] truncate">
                      {item.day.dayCanChi.full}
                    </p>
                    {item.day.tietKhi.isGiaoTiet && (
                      <p className="text-[10px] font-medium text-[#9A5B13] truncate">
                        {item.day.tietKhi.name}
                      </p>
                    )}
                    {item.isForbidden ? (
                      <p className="text-[11px] font-semibold text-[#B91C1C]">Đại Kỵ</p>
                    ) : item.isBaseDay ? (
                      <p
                        className={`font-mono tabular-nums text-xs font-semibold ${
                          isGoodBase
                            ? 'text-[#1F5E45]'
                            : isMidBase
                            ? 'text-[#9A5B13]'
                            : 'text-[#57534E]'
                        }`}
                      >
                        {item.finalScore}đ · {item.verdict}
                      </p>
                    ) : (
                      <p className="text-[10px] text-[#A8A29E] truncate">
                        Trực {item.day.truc}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
          <DayDetailPanel
            evaluated={selectedEvaluated}
            birthYear={birthYear}
            onOpenHoursTab={onOpenHoursTab}
          />
        </div>
      </section>
    </div>
  );
}

// Helper export for jumping directly to a date
export function getIsoForYearMonth(year: number, month: number, day = 1): string {
  return formatIsoDate(year, month, day);
}

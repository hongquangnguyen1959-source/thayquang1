import { useEffect, useMemo, useState } from 'react';
import { addDaysToIso, formatIsoDate } from './data/lunarCalendar';
import { getTaskById } from './data/tasks';
import { evaluateDateRange } from './engine/scoring';
import { AppTab, Header } from './components/Header';
import { DateFinderView, SearchParams } from './components/DateFinderView';
import { MonthlyCalendarView } from './components/MonthlyCalendarView';
import { HourSelectorView } from './components/HourSelectorView';
import { ReferenceHandbookView } from './components/ReferenceHandbookView';

function getTodayIso(): string {
  const now = new Date();
  return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

interface TrachNhatLucSectionProps {
  sharedBirthYear?: string;
}

export function TrachNhatLucSection({ sharedBirthYear }: TrachNhatLucSectionProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const [activeTab, setActiveTab] = useState<AppTab>('finder');

  const parsedInitialYear = useMemo(() => {
    const parsed = parseInt(sharedBirthYear || '', 10);
    if (!Number.isNaN(parsed) && parsed >= 1900 && parsed <= 2100) {
      return parsed;
    }
    return 1988;
  }, [sharedBirthYear]);

  // Committed selection state across Finder, Calendar, and Hour views
  const [taskId, setTaskId] = useState<number>(5); // Default: Vụ 5 Động Đất Ban Nền
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(() => addDaysToIso(todayIso, 29));
  const [birthYear, setBirthYear] = useState<number | null>(parsedInitialYear);
  const [giaThuMode, setGiaThuMode] = useState<boolean>(false);
  const [wifeBirthYear, setWifeBirthYear] = useState<number | null>(1990);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [syncVersion, setSyncVersion] = useState<number>(0);

  useEffect(() => {
    const parsed = parseInt(sharedBirthYear || '', 10);
    if (!Number.isNaN(parsed) && parsed >= 1900 && parsed <= 2100) {
      setBirthYear(parsed);
      setSyncVersion((v) => v + 1);
    }
  }, [sharedBirthYear]);

  const selectedTask = useMemo(() => getTaskById(taskId), [taskId]);

  const evaluatedDays = useMemo(() => {
    if (!hasSearched) return [];
    return evaluateDateRange(startDate, endDate, selectedTask, {
      birthYear,
      giaThuMode,
      wifeBirthYear,
    });
  }, [hasSearched, startDate, endDate, selectedTask, birthYear, giaThuMode, wifeBirthYear]);

  const handleRunSearch = (params: SearchParams) => {
    const validEnd = params.endDate < params.startDate
      ? addDaysToIso(params.startDate, 29)
      : params.endDate;

    setTaskId(params.taskId);
    setStartDate(params.startDate);
    setEndDate(validEnd);
    setBirthYear(params.birthYear);
    setGiaThuMode(params.giaThuMode);
    setWifeBirthYear(params.wifeBirthYear);
    setSelectedIso(null);
    setHasSearched(true);
  };

  const handleJumpToday = () => {
    setStartDate(todayIso);
    setEndDate(addDaysToIso(todayIso, 29));
    setSelectedIso(todayIso);
    setHasSearched(true);
    setSyncVersion((v) => v + 1);
    setActiveTab('finder');
  };

  const handleOpenHoursTab = (isoDate: string) => {
    setSelectedIso(isoDate);
    setActiveTab('hours');
  };

  const handleSelectTaskFromHandbook = (id: number) => {
    setTaskId(id);
    setSelectedIso(null);
    setHasSearched(true);
    setSyncVersion((v) => v + 1);
    setActiveTab('finder');
  };

  return (
    <div className="flex flex-col bg-[#FAF8F4] text-[#1C1917] min-h-full">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onJumpToday={handleJumpToday}
      />

      <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8">
        {activeTab === 'finder' && (
          <DateFinderView
            selectedTask={selectedTask}
            startDate={startDate}
            endDate={endDate}
            birthYear={birthYear}
            giaThuMode={giaThuMode}
            wifeBirthYear={wifeBirthYear}
            hasSearched={hasSearched}
            syncVersion={syncVersion}
            onRunSearch={handleRunSearch}
            evaluatedDays={evaluatedDays}
            selectedIso={selectedIso}
            onSelectIso={setSelectedIso}
            onOpenHoursTab={handleOpenHoursTab}
            todayIso={todayIso}
          />
        )}

        {activeTab === 'calendar' && (
          <MonthlyCalendarView
            selectedTask={selectedTask}
            onSelectTaskId={(id) => {
              setTaskId(id);
              setSyncVersion((v) => v + 1);
            }}
            birthYear={birthYear}
            giaThuMode={giaThuMode}
            wifeBirthYear={wifeBirthYear}
            initialIso={selectedIso ?? startDate}
            onOpenHoursTab={handleOpenHoursTab}
          />
        )}

        {activeTab === 'hours' && (
          <HourSelectorView
            selectedIso={selectedIso ?? todayIso}
            onChangeSelectedIso={setSelectedIso}
            birthYear={birthYear}
            onChangeBirthYear={(year) => {
              setBirthYear(year);
              setSyncVersion((v) => v + 1);
            }}
          />
        )}

        {activeTab === 'handbook' && (
          <ReferenceHandbookView onSelectTaskAndJump={handleSelectTaskFromHandbook} />
        )}
      </main>

      <footer className="border-t border-[#E6E1D8] bg-[#FAF8F4]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#78716C]">
          <p>Trạch Nhật Lục — Hệ thống chấm điểm ngày giờ tốt căn bản theo Lịch Âm Dương Việt Nam (UTC+7).</p>
          <p>Dựa trên tiêu chí Chương 1 &amp; Chương 2 · 83 vụ việc · Nhị Thập Bát Tú · Thập Nhị Trực · Thần Sát.</p>
        </div>
      </footer>
    </div>
  );
}

export default TrachNhatLucSection;

export type AppTab = 'finder' | 'calendar' | 'hours' | 'handbook';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onJumpToday: () => void;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'finder', label: 'Tìm ngày tốt' },
  { id: 'calendar', label: 'Lịch tháng' },
  { id: 'hours', label: 'Giờ hoàng đạo' },
  { id: 'handbook', label: 'Cẩm nang 83 vụ' },
];

export function Header({ activeTab, onSelectTab, onJumpToday }: HeaderProps) {
  return (
    <header className="relative z-20 bg-[#FAF8F4]/95 backdrop-blur-sm border-b border-[#E6E1D8]">
      <div className="max-w-[1320px] mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('finder')}
          className="font-serif text-xl font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9F2B2B]"
        >
          Trạch Nhật Lục
        </button>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#9F2B2B] border-[#9F2B2B]'
                    : 'text-[#57534E] border-transparent hover:text-[#1C1917] hover:border-[#D6CFC3]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onJumpToday}
            className="px-4 py-2 text-sm font-medium text-white bg-[#9F2B2B] rounded-md hover:bg-[#822121] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9F2B2B]"
          >
            Xem hôm nay
          </button>
        </div>
      </div>

      {/* Mobile navigation strip */}
      <nav
        aria-label="Điều hướng di động"
        className="md:hidden flex items-center gap-5 overflow-x-auto px-4 pb-2.5 text-sm font-medium border-t border-[#ECE7DF] pt-2"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`whitespace-nowrap shrink-0 pb-1 border-b-2 transition-colors ${
                active
                  ? 'text-[#9F2B2B] border-[#9F2B2B]'
                  : 'text-[#57534E] border-transparent'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

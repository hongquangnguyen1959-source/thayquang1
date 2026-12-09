import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { TWENTY_EIGHT_MANSIONS } from '../data/starsAndSpirits';
import { DETAILED_TASKS, FULL_83_CATALOG } from '../data/tasks';

interface ReferenceHandbookViewProps {
  onSelectTaskAndJump: (taskId: number) => void;
}

type HandbookSection = 'detailed_20' | 'catalog_83' | 'stars_28' | 'rules';

export function ReferenceHandbookView({ onSelectTaskAndJump }: ReferenceHandbookViewProps) {
  const [section, setSection] = useState<HandbookSection>('detailed_20');
  const [query, setQuery] = useState('');

  const filtered20 = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DETAILED_TASKS;
    return DETAILED_TASKS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.group.toLowerCase().includes(q)
    );
  }, [query]);

  const filtered83 = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FULL_83_CATALOG;
    return FULL_83_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        String(item.index).includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-8">
      <section className="border-b border-[#E6E1D8] pb-6">
        <p className="text-xs text-[#78716C]">Tài liệu tra cứu gốc · Chương 1 &amp; Chương 2</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] mt-1.5">
          Cẩm nang chọn ngày &amp; Mục lục 83 vụ
        </h1>
        <p className="text-sm text-[#57534E] mt-2 max-w-2xl leading-relaxed">
          Tra cứu toàn văn các tiêu chí ngày tốt căn bản, trực hạp – kỵ, thần sát của 20 vụ chi tiết
          trong Chương 2, mục lục đầy đủ 83 vụ việc, 28 sao Nhị Thập Bát Tú và phương pháp tính điểm.
        </p>

        {/* Sub-navigation tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center p-1 bg-[#F2EEE7] rounded-md gap-1">
            {(
              [
                ['detailed_20', '20 Vụ chi tiết'],
                ['catalog_83', 'Mục lục 83 vụ'],
                ['stars_28', '28 Sao Nhị Thập Bát Tú'],
                ['rules', 'Quy tắc chấm điểm'],
              ] as [HandbookSection, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  section === id
                    ? 'bg-white text-[#1C1917] shadow-xs'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {(section === 'detailed_20' || section === 'catalog_83') && (
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên vụ việc..."
                className="w-full h-10 pl-9 pr-3 text-sm bg-white border border-[#D6CFC3] rounded-md text-[#1C1917] focus:outline-none focus:border-[#9F2B2B]"
              />
            </div>
          )}
        </div>
      </section>

      {/* 1. Detailed 20 Tasks */}
      {section === 'detailed_20' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered20.map((task) => (
            <article
              key={task.id}
              className="bg-white border border-[#E6E1D8] rounded-lg p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#78716C]">{task.group}</p>
                    <h2 className="font-serif text-lg font-semibold text-[#1C1917] mt-0.5">
                      {task.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectTaskAndJump(task.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#9F2B2B] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Tra ngày
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-xs text-[#57534E] mt-2 leading-relaxed">{task.description}</p>

                <dl className="mt-4 pt-3 border-t border-[#F2EEE7] space-y-2 text-xs">
                  {task.baseDays.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#1C1917]">
                        Ngày tốt căn bản ({task.baseDays.length} ngày):
                      </dt>
                      <dd className="text-[#57534E] mt-0.5 leading-relaxed">
                        {task.baseDays.join(', ')}
                      </dd>
                    </div>
                  )}

                  {task.goodTrucs.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#1F5E45] inline">Trực hạp: </dt>
                      <dd className="text-[#44403C] inline">{task.goodTrucs.join(', ')}</dd>
                    </div>
                  )}

                  {task.badTrucs.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#B91C1C] inline">Trực kỵ: </dt>
                      <dd className="text-[#44403C] inline">{task.badTrucs.join(', ')}</dd>
                    </div>
                  )}

                  {task.goodSpirits.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#1F5E45] inline">Kiết Thần: </dt>
                      <dd className="text-[#44403C] inline">{task.goodSpirits.join(', ')}</dd>
                    </div>
                  )}

                  {task.badSpirits.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#B91C1C] inline">Hung Sát kỵ: </dt>
                      <dd className="text-[#44403C] inline">{task.badSpirits.join(', ')}</dd>
                    </div>
                  )}

                  {task.forbiddenDays && task.forbiddenDays.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#B91C1C] inline">Đại Kỵ ngày: </dt>
                      <dd className="text-[#B91C1C] inline">{task.forbiddenDays.join(', ')}</dd>
                    </div>
                  )}

                  {task.forbiddenMansions && task.forbiddenMansions.length > 0 && (
                    <div>
                      <dt className="font-semibold text-[#B91C1C] inline">Đại Kỵ Tinh Tú: </dt>
                      <dd className="text-[#B91C1C] inline">{task.forbiddenMansions.join(', ')}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* 2. Full 83-Item Catalog */}
      {section === 'catalog_83' && (
        <div className="bg-white border border-[#E6E1D8] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#ECE7DF] flex items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
                Mục lục đầy đủ 83 vụ việc (Chương 2)
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                Vụ 1–20 có đầy đủ danh sách ngày tốt căn bản &amp; thần sát trong tài liệu đính kèm;
                các vụ khác có thể tra cứu chung bằng Vụ 1 Đại Minh Nhật.
              </p>
            </div>
            <span className="font-mono tabular-nums text-xs text-[#78716C] whitespace-nowrap">
              {filtered83.length} / 83 vụ
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF8F4] border-b border-[#ECE7DF] text-xs font-medium text-[#57534E]">
                  <th className="py-2.5 pl-5 pr-3 w-16">Số</th>
                  <th className="py-2.5 px-3">Tên vụ việc</th>
                  <th className="py-2.5 px-3">Nhóm việc</th>
                  <th className="py-2.5 pl-3 pr-5 text-right">Tra cứu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE7]">
                {filtered83.map((item) => (
                  <tr key={item.index} className="hover:bg-[#FAF8F4]">
                    <td className="py-2.5 pl-5 pr-3 font-mono tabular-nums text-xs text-[#78716C]">
                      {String(item.index).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-[#1C1917]">
                      {item.name}
                      {item.note && (
                        <span className="text-xs font-normal text-[#78716C] ml-2">
                          ({item.note})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-xs text-[#57534E]">{item.category}</td>
                    <td className="py-2.5 pl-3 pr-5 text-right whitespace-nowrap">
                      {item.detailedTaskId ? (
                        <button
                          type="button"
                          onClick={() => onSelectTaskAndJump(item.detailedTaskId!)}
                          className="text-xs font-medium text-[#9F2B2B] hover:underline cursor-pointer"
                        >
                          Xem ngày chi tiết
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectTaskAndJump(1)}
                          className="text-xs text-[#78716C] hover:text-[#1C1917] cursor-pointer"
                        >
                          Dùng Đại Minh Nhật
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. 28 Mansions Reference Table */}
      {section === 'stars_28' && (
        <div className="bg-white border border-[#E6E1D8] rounded-lg overflow-hidden">
          <div className="px-5 py-4 border-b border-[#ECE7DF]">
            <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
              Hệ Nhị Thập Bát Tú (28 Vì Sao)
            </h2>
            <p className="text-xs text-[#78716C] mt-0.5">
              Kiết Tú: +1 cơ bản (+1 thêm nếu hợp vụ) · Bình Tú: 0 cơ bản (±1 nếu hợp/kỵ vụ) · Hung
              Tú: -1 cơ bản (-1 thêm nếu kỵ vụ). Lưu ý ngoại lệ Sao Đê ở ngày Thìn là Đăng Viên.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#FAF8F4] border-b border-[#ECE7DF] text-xs font-medium text-[#57534E]">
                  <th className="py-2.5 pl-5 pr-3 w-12">#</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Tên sao</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Phân loại</th>
                  <th className="py-2.5 px-3">Việc nên làm</th>
                  <th className="py-2.5 pl-3 pr-5">Việc cần kỵ &amp; Ngoại lệ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EEE7] text-xs">
                {TWENTY_EIGHT_MANSIONS.map((s) => (
                  <tr key={s.name} className="hover:bg-[#FAF8F4]">
                    <td className="py-2.5 pl-5 pr-3 font-mono tabular-nums text-[#78716C]">
                      {String(s.index + 1).padStart(2, '0')}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-[#1C1917] whitespace-nowrap">
                      {s.name} <span className="font-normal text-[#78716C]">({s.fullName})</span>
                    </td>
                    <td
                      className={`py-2.5 px-3 font-semibold whitespace-nowrap ${
                        s.category === 'kiet'
                          ? 'text-[#1F5E45]'
                          : s.category === 'hung'
                          ? 'text-[#B91C1C]'
                          : 'text-[#9A5B13]'
                      }`}
                    >
                      {s.category === 'kiet'
                        ? 'Kiết Tú (+1)'
                        : s.category === 'hung'
                        ? 'Hung Tú (-1)'
                        : 'Bình Tú (0)'}
                    </td>
                    <td className="py-2.5 px-3 text-[#44403C]">{s.nenText}</td>
                    <td className="py-2.5 pl-3 pr-5 text-[#57534E]">
                      {s.kyText}
                      {s.specialNote && (
                        <p className="text-[#9A5B13] font-medium mt-0.5">{s.specialNote}</p>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. Scoring Rules from Chương 1 */}
      {section === 'rules' && (
        <div className="bg-white border border-[#E6E1D8] rounded-lg p-6 sm:p-8 max-w-3xl space-y-6 text-sm text-[#44403C] leading-relaxed">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              01. Định điểm ngày tốt căn bản (5 điểm)
            </h2>
            <p className="mt-1.5">
              Tra đúng vụ việc định làm trong Chương 2 để tìm danh sách ngày tốt căn bản của vụ ấy.
              Trong khoảng thời gian dự định làm việc, bất kỳ ngày nào có tên trong danh sách căn
              bản đều được tính gốc là <span className="font-semibold text-[#1C1917]">5 điểm</span>.
            </p>
          </div>

          <div className="border-t border-[#F2EEE7] pt-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              02. Gia giảm theo Sao (Nhị Thập Bát Tú) — Trực — Thần Sát
            </h2>
            <ul className="mt-2 space-y-2 list-disc pl-5">
              <li>
                <span className="font-semibold text-[#1C1917]">Nhị Thập Bát Tú:</span> Gặp Kiết Tú
                cộng 1 điểm (nếu sao có ghi nên làm vụ ấy cộng thêm 1 điểm = +2). Gặp Hung Tú trừ 1
                điểm (nếu sao có ghi kỵ vụ ấy trừ thêm 1 điểm = -2). Gặp Bình Tú không cộng trừ điểm
                đầu, chỉ +1 nếu hạp vụ hoặc -1 nếu kỵ vụ. Ngoại lệ: Sao Đê gặp ngày Thìn là Đăng
                Viên hóa thành cực kỳ tốt.
              </li>
              <li>
                <span className="font-semibold text-[#1C1917]">Thập Nhị Trực:</span> Xoay vần theo
                tiết khí (ngày giao tiết trực trùng với ngày trước). Gặp Trực hạp vụ +1 điểm, Trực
                kỵ vụ -1 điểm, không đề cập giữ nguyên 0 điểm.
              </li>
              <li>
                <span className="font-semibold text-[#1C1917]">Thần Sát theo tiết khí:</span> Xét
                các Kiết Thần và Hung Sát được nêu trong vụ việc. Mỗi Kiết Thần hạp gặp trong ngày
                cộng +1 điểm, mỗi Hung Sát kỵ trừ -1 điểm.
              </li>
            </ul>
          </div>

          <div className="border-t border-[#F2EEE7] pt-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              03. So đối tuổi gia chủ để ra kết quả sau cùng
            </h2>
            <p className="mt-1.5">
              Điểm ở bước trên chỉ mới là <span className="font-semibold text-[#1C1917]">tạm chọn</span>.
              Đem các ngày cao điểm so đối với Can Chi và Nạp Âm năm sinh của người làm trên 3 phương
              diện: Thiên Can (Ngũ Hợp +1 / Tương Phá -1), Địa Chi (Lục Hợp, Tam Hợp +1 / Lục Xung,
              Tam Hình, Lục Phá, Lục Hại -1), và Nạp Âm Ngũ Hành (Tương Sinh, Tỷ Hòa +1 / Tương Khắc
              -1).
            </p>
          </div>

          <div className="border-t border-[#F2EEE7] pt-5">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
              04. Chọn giờ Hoàng Đạo khởi sự (Hạng Nhất → Hạng Chín)
            </h2>
            <p className="mt-1.5">
              Sau khi có ngày lành cao điểm nhất, lấy 6 giờ Hoàng Đạo trong ngày đó so đối Can, Chi,
              Nạp Âm với tuổi để xếp hạng từ Hạng Nhất (3 cách tốt) đến Hạng Chín (3 cách xấu), ưu
              tiên chọn giờ hạng cao và thuận tiện sinh hoạt ban ngày.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Sparkles, ArrowRight, X } from "lucide-react";

type LineState = { isYang: boolean; isChanging: boolean };

const ELEMENT_NAMES = { KIM: 'Kim', MOC: 'Mộc', THUY: 'Thủy', HOA: 'Hỏa', THO: 'Thổ' };

const BRANCH_ELEMENTS: Record<string, string> = {
  "Tý": ELEMENT_NAMES.THUY, "Hợi": ELEMENT_NAMES.THUY,
  "Dần": ELEMENT_NAMES.MOC, "Mão": ELEMENT_NAMES.MOC,
  "Tỵ": ELEMENT_NAMES.HOA, "Ngọ": ELEMENT_NAMES.HOA,
  "Thân": ELEMENT_NAMES.KIM, "Dậu": ELEMENT_NAMES.KIM,
  "Thìn": ELEMENT_NAMES.THO, "Tuất": ELEMENT_NAMES.THO, "Sửu": ELEMENT_NAMES.THO, "Mùi": ELEMENT_NAMES.THO
};

const PALACE_ELEMENT = [
  ELEMENT_NAMES.THO, ELEMENT_NAMES.MOC, ELEMENT_NAMES.THUY, ELEMENT_NAMES.KIM,
  ELEMENT_NAMES.THO, ELEMENT_NAMES.HOA, ELEMENT_NAMES.MOC, ELEMENT_NAMES.KIM
];
const PALACE_NAMES = ["Khôn", "Chấn", "Khảm", "Đoài", "Cấn", "Ly", "Tốn", "Càn"];

const TIEN_THIEN = ["Càn", "Đoài", "Ly", "Chấn", "Tốn", "Khảm", "Cấn", "Khôn"];
const LIEN_SON_BAT_SAN = ["PV", "SK", "NQ", "PĐ", "LS", "HH", "TY", "TM"];
const TRI_VAL_TO_NAME: Record<number, string> = {
  7: "Càn", 3: "Đoài", 5: "Ly", 1: "Chấn", 6: "Tốn", 2: "Khảm", 4: "Cấn", 0: "Khôn"
};
const XOR_TO_BAT_SAN: Record<number, string> = {
  0: "PV", 4: "SK", 2: "TM", 6: "NQ", 1: "HH", 5: "LS", 3: "TY", 7: "PĐ"
};
const BAT_SAN_TO_XOR: Record<string, number> = {
  "PV": 0, "SK": 4, "TM": 2, "NQ": 6, "HH": 1, "LS": 5, "TY": 3, "PĐ": 7
};

const CHE_HOA_MAP: Record<string, string> = {
  "NQ": "SK",
  "TM": "TY",
  "LS": "PĐ",
  "HH": "PV"
};

function getAmBinVal(topTri: number, botTri: number) {
   let val = 0;
   if ((botTri & 1) === 0) val += 32; // Hào 1 âm
   if ((botTri & 2) === 0) val += 16; // Hào 2 âm
   if ((botTri & 4) === 0) val += 8;  // Hào 3 âm
   if ((topTri & 1) === 0) val += 4;  // Hào 4 âm
   if ((topTri & 2) === 0) val += 2;  // Hào 5 âm
   if ((topTri & 4) === 0) val += 1;  // Hào 6 âm
   return val;
}

function MiniHexagram({ topTri, botTri, label, title, onRemove, showAmBinVal }: { topTri: number, botTri: number, label?: string, title?: string, onRemove?: () => void, showAmBinVal?: boolean }) {
   const renderTri = (tri: number) => {
       const l1 = (tri & 1) > 0;
       const l2 = (tri & 2) > 0;
       const l3 = (tri & 4) > 0;
       return [l3, l2, l1].map((isY, idx) => (
           <div key={idx} className="w-6 flex flex-col gap-[3px]">
               {isY ? (
                   <div className="w-full h-1.5 bg-slate-700 rounded-[1px]"></div>
               ) : (
                   <div className="w-full h-1.5 flex justify-between">
                       <div className="w-[45%] h-full bg-slate-700 rounded-[1px]"></div>
                       <div className="w-[45%] h-full bg-slate-700 rounded-[1px]"></div>
                   </div>
               )}
           </div>
       ));
   };

   // Tính số thập phân từ nhị phân thủy của quẻ âm
   const amBinVal = getAmBinVal(topTri, botTri);

   return (
       <div className={`flex flex-col items-center p-0.5 bg-amber-50/50 border border-amber-200/60 shadow-sm w-[46px] relative group shrink-0 ${showAmBinVal ? 'rounded-t-lg rounded-b-[3px]' : 'rounded-lg'}`}>
           {onRemove && (
               <button 
                   onClick={onRemove}
                   className="absolute -top-1.5 -right-1.5 bg-white border border-rose-200 text-rose-500 rounded-full w-4 h-4 flex items-center justify-center shadow-sm hover:bg-rose-50 transition-colors z-10"
               >
                   <X className="w-2.5 h-2.5" />
               </button>
           )}
           
           <div className="h-4 flex items-center justify-center w-full mb-1">
               {title && (
                   <div className="text-[10px] font-black text-amber-900 truncate max-w-full text-center">
                       {title}
                   </div>
               )}
           </div>

           <div className="flex flex-col gap-0.5 items-center pb-1">
              <div className="flex flex-col gap-0.5">{renderTri(topTri)}</div>
              <div className="flex flex-col gap-0.5 mt-0.5">{renderTri(botTri)}</div>
           </div>
           
           {label ? (
            <div className={`mt-1 bg-amber-100 text-amber-700 px-0.5 py-0.5 text-[9px] font-bold text-center leading-tight min-h-[26px] flex items-center justify-center break-words w-full ${showAmBinVal ? 'rounded-t-[3px]' : 'rounded-[3px]'}`}>
                {label}
            </div>
           ) : (
            <div className={`mt-1 h-[26px] w-full ${showAmBinVal ? 'rounded-t-[3px]' : 'rounded-[3px]'}`}></div>
           )}
           
           {showAmBinVal && (
               <div className={`bg-amber-700 text-amber-50 px-0.5 py-0.5 text-[10px] font-black text-center leading-tight w-full rounded-b-[3px]`}>
                   {amBinVal}
               </div>
           )}
       </div>
   );
}

const NAP_GIAP_BOT = [
  ["Mùi", "Tỵ", "Mão"], ["Ngọ", "Thân", "Tuất"], ["Dần", "Thìn", "Ngọ"], ["Tỵ", "Mão", "Sửu"],
  ["Thìn", "Ngọ", "Thân"], ["Mão", "Sửu", "Hợi"], ["Sửu", "Hợi", "Dậu"], ["Tý", "Dần", "Thìn"],
];
const NAP_GIAP_TOP = [
  ["Sửu", "Hợi", "Dậu"], ["Tý", "Dần", "Thìn"], ["Thân", "Tuất", "Tý"], ["Hợi", "Dậu", "Mùi"],
  ["Tuất", "Tý", "Dần"], ["Dậu", "Mùi", "Tỵ"], ["Mùi", "Tỵ", "Mão"], ["Ngọ", "Thân", "Tuất"],
];

function getLucThan(palaceElement: string, branchElement: string): string {
  if (palaceElement === branchElement) return "HĐ";
  const sinh: Record<string, string> = { 'Kim': 'Thủy', 'Thủy': 'Mộc', 'Mộc': 'Hỏa', 'Hỏa': 'Thổ', 'Thổ': 'Kim' };
  const khac: Record<string, string> = { 'Kim': 'Mộc', 'Mộc': 'Thổ', 'Thổ': 'Thủy', 'Thủy': 'Hỏa', 'Hỏa': 'Kim' };
  if (sinh[branchElement] === palaceElement) return "PM";
  if (sinh[palaceElement] === branchElement) return "Tử";
  if (khac[branchElement] === palaceElement) return "QQ";
  if (khac[palaceElement] === branchElement) return "Tài";
  return "?";
}

function getTrigramDetails(lines: LineState[]) {
  const botTri = (lines[2].isYang ? 4 : 0) | (lines[1].isYang ? 2 : 0) | (lines[0].isYang ? 1 : 0);
  const topTri = (lines[5].isYang ? 4 : 0) | (lines[4].isYang ? 2 : 0) | (lines[3].isYang ? 1 : 0);
  const xor = topTri ^ botTri;
  let palaceTri = botTri;
  let theIndex = 0;
  
  switch(xor) {
    case 0: theIndex = 5; palaceTri = topTri; break;
    case 1: theIndex = 0; palaceTri = topTri; break;
    case 3: theIndex = 1; palaceTri = topTri; break;
    case 7: theIndex = 2; palaceTri = topTri; break;
    case 6: theIndex = 3; palaceTri = topTri ^ 1; break;
    case 4: theIndex = 4; palaceTri = topTri ^ 3; break;
    case 5: theIndex = 3; palaceTri = topTri ^ 2; break;
    case 2: theIndex = 2; palaceTri = botTri; break;
  }
  const ungIndex = (theIndex + 3) % 6;
  return { botTri, topTri, palaceTri, theIndex, ungIndex };
}

function LucThanBlock({ onRemove, onSumChange }: { onRemove?: () => void, onSumChange?: (sum: number) => void }) {
  const [lines, setLines] = useState<LineState[]>([
    { isYang: true, isChanging: false },
    { isYang: true, isChanging: false },
    { isYang: true, isChanging: false },
    { isYang: true, isChanging: false },
    { isYang: true, isChanging: false },
    { isYang: true, isChanging: false },
  ]);

  const toggleYang = (idx: number) => setLines(prev => prev.map((l, i) => i === idx ? { ...l, isYang: !l.isYang } : l));
  const toggleChanging = (idx: number) => setLines(prev => prev.map((l, i) => i === idx ? { ...l, isChanging: !l.isChanging } : l));

  const [savedHexagrams, setSavedHexagrams] = useState<{id: string, topTri: number, botTri: number, label: string, title: string}[]>([]);
  const [globalRemedyMode, setGlobalRemedyMode] = useState<'tbs' | 'mt' | null>(null);

  const activeChangingLinesStr = lines.map((l, i) => l.isChanging ? i + 1 : -1).filter(i => i !== -1).join("");

  const savedHexWithRemedy = useMemo(() => {
     return savedHexagrams.map((sh) => {
         const badLabel = sh.label.split(' - ')[1] || sh.label;
         const remedy = CHE_HOA_MAP[badLabel];
         let rems: {t: number, b: number, lbl: string}[] = [];
         
         if (globalRemedyMode && remedy) {
             const xor = BAT_SAN_TO_XOR[remedy];
             if (globalRemedyMode === 'tbs') {
                 const TAM_BAT_SAN_CURE: Record<string, string> = {
                     "Càn/Ly": "Cấn/Chấn", "Càn/Chấn": "Cấn/Khảm", "Càn/Tốn": "Ly/Khảm", "Càn/Khảm": "Cấn/Càn",
                     "Đoài/Ly": "Đoài/Khôn", "Đoài/Chấn": "Khảm/Chấn", "Đoài/Tốn": "Khôn/Ly", "Đoài/Khảm": "Ly/Chấn",
                     "Cấn/Ly": "Ly/Tốn", "Cấn/Chấn": "Ly/Đoài", "Cấn/Tốn": "Ly/Khảm", "Cấn/Khảm": "Tốn/Càn",
                     "Khôn/Ly": "Càn/Chấn", "Khôn/Chấn": "Càn/Khảm", "Khôn/Tốn": "Đoài/Khảm", "Khôn/Khảm": "Ly/Tốn",
                 };
                 const NAME_TO_TRI: Record<string, number> = {
                     "Càn": 7, "Đoài": 3, "Ly": 5, "Chấn": 1, "Tốn": 6, "Khảm": 2, "Cấn": 4, "Khôn": 0
                 };
                 const topName = TRI_VAL_TO_NAME[sh.topTri];
                 const botName = TRI_VAL_TO_NAME[sh.botTri];
                 const key = `${topName}/${botName}`;
                 const revKey = `${botName}/${topName}`;
                 
                 let c_t = sh.topTri;
                 let c_b = sh.topTri ^ xor;

                 if (TAM_BAT_SAN_CURE[key]) {
                     const [cTop, cBot] = TAM_BAT_SAN_CURE[key].split('/');
                     c_t = NAME_TO_TRI[cTop];
                     c_b = NAME_TO_TRI[cBot];
                 } else if (TAM_BAT_SAN_CURE[revKey]) {
                     const [cTop, cBot] = TAM_BAT_SAN_CURE[revKey].split('/');
                     c_t = NAME_TO_TRI[cBot];
                     c_b = NAME_TO_TRI[cTop];
                 } else {
                     c_t = sh.topTri ^ 7;
                     c_b = sh.botTri ^ 7;
                 }
                 rems.push({ t: c_t, b: c_b, lbl: "" });
             } else if (globalRemedyMode === 'mt') {
                 rems.push({ t: sh.botTri ^ xor, b: sh.botTri, lbl: `${remedy} (Thay Thượng)` });
             }
         }
         return { sh, rems };
     });
  }, [savedHexagrams, globalRemedyMode]);

  const totalSumValue = useMemo(() => {
     return savedHexWithRemedy.reduce((acc, item) => {
         return acc + item.rems.reduce((innerAcc, r) => innerAcc + getAmBinVal(r.t, r.b), 0);
     }, 0);
  }, [savedHexWithRemedy]);

  useEffect(() => {
     if (onSumChange) {
         onSumChange(totalSumValue);
     }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalSumValue]);

  const handleManualRemedy = (mode: 'tbs' | 'mt') => {
    setGlobalRemedyMode(prev => prev === mode ? null : mode);
  };

  const { originalLines, changedLines, palaceName, palaceElementStr, lienSonLabelUpper, lienSonLabelLower, changedInfo, origInfo } = useMemo(() => {
    const origInfo = getTrigramDetails(lines);
    const pTri = origInfo.palaceTri;
    const pElementStr = PALACE_ELEMENT[pTri];
    const pName = PALACE_NAMES[pTri];

    const cLinesState = lines.map(l => ({
      isYang: l.isChanging ? !l.isYang : l.isYang,
      isChanging: false
    }));
    const changedInfo = getTrigramDetails(cLinesState);

    let lienSonLabelUpper = "";
    let lienSonLabelLower = "";
    const hasChanging = lines.some(l => l.isChanging);
    if (hasChanging) {
      const changedXor = changedInfo.botTri ^ changedInfo.topTri;
      const changedBatSan = XOR_TO_BAT_SAN[changedXor];
      
      const palaceIdx = TIEN_THIEN.indexOf(pName);
      const startBsIdx = LIEN_SON_BAT_SAN.indexOf(changedBatSan);

      if (palaceIdx !== -1 && startBsIdx !== -1) {
          if (origInfo.topTri !== changedInfo.topTri) {
              const changedTriIdx = TIEN_THIEN.indexOf(TRI_VAL_TO_NAME[changedInfo.topTri]);
              if (changedTriIdx !== -1) {
                  const dist = (changedTriIdx - palaceIdx + 8) % 8;
                  lienSonLabelUpper = LIEN_SON_BAT_SAN[(startBsIdx + dist) % 8];
              }
          }
          if (origInfo.botTri !== changedInfo.botTri) {
              const changedTriIdx = TIEN_THIEN.indexOf(TRI_VAL_TO_NAME[changedInfo.botTri]);
              if (changedTriIdx !== -1) {
                  const dist = (changedTriIdx - palaceIdx + 8) % 8;
                  lienSonLabelLower = LIEN_SON_BAT_SAN[(startBsIdx + dist) % 8];
              }
          }
      }
    }

    const enrichLine = (ls: LineState[], info: any, isOriginal: boolean) => {
      const arr = [];
      for (let i = 0; i < 6; i++) {
        const branchArray = i < 3 ? NAP_GIAP_BOT[info.botTri] : NAP_GIAP_TOP[info.topTri];
        const branch = i < 3 ? branchArray[i] : branchArray[i - 3];
        const element = BRANCH_ELEMENTS[branch];
        const lucThan = getLucThan(pElementStr, element);
        arr.push({
          isYang: ls[i].isYang,
          isChanging: ls[i].isChanging,
          branch,
          element,
          lucThan,
          isThe: isOriginal && info.theIndex === i,
          isUng: isOriginal && info.ungIndex === i
        });
      }
      return arr;
    };

    return {
      originalLines: enrichLine(lines, origInfo, true),
      changedLines: enrichLine(cLinesState, changedInfo, false),
      palaceName: pName,
      palaceElementStr: pElementStr,
      lienSonLabelUpper,
      lienSonLabelLower,
      changedInfo,
      origInfo
    };
  }, [lines]);

  const hasChanging = lines.some(l => l.isChanging);

  return (
    <div className="mt-4 border-t border-slate-200/50 pt-4 relative z-10 w-full max-w-[400px] mx-auto mb-6">
      <div className="bg-white rounded-xl p-3 shadow-sm border border-slate-100 flex flex-col relative w-full overflow-hidden">
        {onRemove && (
          <button onClick={onRemove} className="absolute top-2 right-2 text-slate-400 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 p-1 rounded-full transition-colors z-20">
            <X className="w-4 h-4" />
          </button>
        )}
        <h3 className="text-xs sm:text-sm font-black text-rose-800 uppercase tracking-widest mb-3 flex items-center justify-center gap-1.5">
          <Sparkles className="w-3 h-3 text-rose-500" />
          Liên Sơn Dịch
          <Sparkles className="w-3 h-3 text-rose-500" />
        </h3>

        <div className="flex flex-col gap-2 mb-3 px-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              <button 
                onClick={() => handleManualRemedy('tbs')} 
                className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider shadow-sm transition-colors cursor-pointer ${
                  globalRemedyMode === 'tbs' 
                    ? 'bg-rose-100 text-rose-800 border-rose-300 ring-1 ring-rose-300' 
                    : 'bg-white text-rose-600 hover:bg-rose-50 border-rose-200/50'
                }`}
              >
                Chế hóa T.B.S
              </button>
              <button 
                onClick={() => handleManualRemedy('mt')} 
                className={`text-[10px] font-bold px-2 py-1 rounded border uppercase tracking-wider shadow-sm transition-colors cursor-pointer ${
                  globalRemedyMode === 'mt'
                    ? 'bg-amber-100 text-amber-800 border-amber-300 ring-1 ring-amber-300'
                    : 'bg-white text-amber-600 hover:bg-amber-50 border-amber-200/50'
                }`}
              >
                Chế hóa M.Trường
              </button>
            </div>
            <span className="text-[10px] sm:text-xs font-bold bg-rose-50 text-rose-700 px-3 py-1 rounded-full border border-rose-200/50 uppercase tracking-wider whitespace-nowrap shadow-sm">
              Cung: {palaceName}
            </span>
          </div>
        </div>

        <div className="flex flex-col mx-auto w-full justify-center">
          {/* Header */}
          <div className="flex items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest px-1 mb-1.5">
            <div className="w-12 shrink-0 text-center">Âm/Dương</div>
            <div className="flex-1 text-center pl-2">Quẻ Chính</div>
            {hasChanging && <div className="w-3 shrink-0"></div>}
            {hasChanging && <div className="flex-1 text-center flex items-center justify-center gap-1">Quẻ Biến</div>}
          </div>

          <div className="flex flex-col gap-1.5">
            {[
              { id: 'upper', indices: [5, 4, 3] },
              { id: 'lower', indices: [2, 1, 0] }
            ].map(group => {
              const groupHasChanging = group.indices.some(idx => originalLines[idx].isChanging);
              return (
                <div key={group.id} className="relative flex flex-col gap-0.5">
                  {group.indices.map(idx => {
                    const orig = originalLines[idx];
                    const changed = changedLines[idx];
                    return (
                      <div key={idx} className="flex items-center bg-slate-50/50 rounded p-1 border border-slate-100 hover:border-slate-200 transition-colors">
                        
                        {/* Controls */}
                        <div className="w-12 shrink-0 flex items-center justify-center">
                          <button 
                            onClick={() => toggleYang(idx)}
                            className={`w-10 h-5 rounded-sm flex items-center justify-center font-black text-[9px] transition-colors shadow-sm border ${orig.isYang ? 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-200' : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'}`}
                          >
                            {orig.isYang ? 'DƯƠNG' : 'ÂM'}
                          </button>
                        </div>

                        {/* Main Hexagram Line */}
                        <div 
                          onClick={() => toggleChanging(idx)}
                          className="flex-1 flex items-center gap-1 pl-2 border-l border-slate-200 cursor-pointer hover:bg-amber-50 rounded-sm transition-colors px-1 py-1"
                        >
                          <div className="w-10 shrink-0 flex flex-col gap-[3px] opacity-80 hover:opacity-100 transition-opacity">
                            {orig.isYang ? (
                              <div className={`w-full h-2 rounded-[1.5px] ${orig.isChanging ? 'bg-amber-500' : 'bg-slate-800'}`}></div>
                            ) : (
                              <div className="w-full flex justify-between h-2">
                                <div className={`w-[45%] h-full rounded-[1.5px] ${orig.isChanging ? 'bg-amber-500' : 'bg-slate-800'}`}></div>
                                <div className={`w-[45%] h-full rounded-[1.5px] ${orig.isChanging ? 'bg-amber-500' : 'bg-slate-800'}`}></div>
                              </div>
                            )}
                          </div>
                          
                          <div className="w-4 flex flex-col items-center justify-center shrink-0">
                            {orig.isThe && <span className="text-[8px] font-black bg-rose-100 text-rose-700 px-1 py-[1px] rounded-[2px] uppercase shadow-sm leading-none inline-flex items-center justify-center">T</span>}
                            {orig.isUng && <span className="text-[8px] font-black bg-blue-100 text-blue-700 px-1 py-[1px] rounded-[2px] uppercase shadow-sm leading-none inline-flex items-center justify-center">Ư</span>}
                          </div>

                          <div className={`flex-1 flex items-center gap-1 text-[10px] sm:text-xs font-bold whitespace-nowrap ${orig.isChanging ? 'text-amber-700' : 'text-slate-700'}`}>
                            <div className="w-5 sm:w-6 text-left">{orig.lucThan}</div>
                            <div className="w-5 sm:w-6 text-left pr-1">{orig.branch}</div>
                          </div>
                        </div>

                        {/* Changed Hexagram Line */}
                        {hasChanging && (
                          <>
                            <div className="w-3 shrink-0 flex justify-center">
                              {orig.isChanging ? <ArrowRight className="w-3 h-3 text-amber-500" /> : <div className="w-3 h-3"></div>}
                            </div>
                            <div className="flex-1 flex items-center gap-1 pl-2 border-l border-slate-200 px-1 py-1">
                              <div className="w-10 shrink-0 flex flex-col gap-[3px] opacity-60">
                                {changed.isYang ? (
                                  <div className="w-full h-2 bg-slate-800 rounded-[1.5px]"></div>
                                ) : (
                                  <div className="w-full flex justify-between h-2">
                                    <div className="w-[45%] h-full bg-slate-800 rounded-[1.5px]"></div>
                                    <div className="w-[45%] h-full bg-slate-800 rounded-[1.5px]"></div>
                                  </div>
                                )}
                              </div>
                              <div className="w-4 shrink-0"></div> {/* Match spacer for T/U */}
                              <div className="flex-1 flex items-center gap-1 text-[10px] sm:text-xs font-bold text-slate-700 opacity-90 whitespace-nowrap">
                                {orig.isChanging ? (
                                  <>
                                    <div className="w-5 sm:w-6 text-left">{changed.lucThan}</div>
                                    <div className="w-5 sm:w-6 text-left pr-1">{changed.branch}</div>
                                  </>
                                ) : (
                                   <>
                                    <div className="w-5 sm:w-6 text-slate-300 text-left">-</div>
                                    <div className="w-5 sm:w-6 text-slate-300 text-left pr-1">-</div>
                                   </>
                                )}
                                <div className="flex-1 flex justify-end shrink-0 ml-1 min-w-[38px] sm:min-w-[42px]">
                                   {/* Spacer reserved for grouped label */}
                                </div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                  
                  {/* Grouped Liên Sơn Label (Absolute over the reserved space) */}
                  {groupHasChanging && (group.id === 'upper' ? lienSonLabelUpper : lienSonLabelLower) && (() => {
                    const label = group.id === 'upper' ? lienSonLabelUpper : lienSonLabelLower;
                    const isBad = ["HH", "NQ", "TM", "LS"].includes(label);
                    // Generate hex code to check if it's already in the list
                    const tTri = group.id === 'upper' ? changedInfo.topTri : changedInfo.botTri;
                    const xorVal = BAT_SAN_TO_XOR[label] || 0;
                    const bTri = tTri ^ xorVal;
                    const labelText = `${group.id === 'upper' ? 'Thượng' : 'Hạ'} - ${label}`;
                    
                    const isSaved = savedHexagrams.some(sh => sh.topTri === tTri && sh.botTri === bTri && sh.label === labelText);
                    const activeChangingLinesStr = lines.map((l, i) => l.isChanging ? i + 1 : -1).filter(i => i !== -1).join("");

                    return (
                      <div className="absolute right-2 top-0 bottom-0 flex items-center justify-center">
                        <button 
                          onClick={() => {
                            if (isBad && !isSaved) {
                                setSavedHexagrams(prev => [...prev, {
                                    id: Date.now().toString() + Math.random().toString(),
                                    topTri: tTri,
                                    botTri: bTri,
                                    label: labelText,
                                    title: activeChangingLinesStr
                                }]);
                            }
                          }}
                          className={`text-[10px] sm:text-xs font-black px-1.5 py-4 rounded-[6px] shadow-sm transition-colors ${
                            isBad 
                              ? "text-amber-700 bg-amber-100 border border-amber-200/60 cursor-pointer hover:bg-amber-200 " + (isSaved ? "ring-2 ring-amber-400" : "")
                              : "text-emerald-700 bg-emerald-100 border border-emerald-200/60 cursor-default"
                          }`}
                        >
                          {label}
                        </button>
                      </div>
                    );
                  })()}
                </div>
              );
            })}
          </div>

          {/* Mini Hexagrams for Liên Sơn */}
          {savedHexagrams.length > 0 && (
             <div className="mt-4 pt-3 border-t border-rose-100 flex flex-col gap-2">
                 <div className="flex justify-between items-center px-1">
                     <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">
                         Quẻ chờ Hóa Giải ({savedHexagrams.length})
                     </span>
                     <button
                         onClick={() => { setSavedHexagrams([]); setGlobalRemedyMode(null); }}
                         className="text-[10px] font-bold text-slate-400 hover:text-rose-500 transition-colors uppercase tracking-wider"
                     >
                         Xóa hết
                     </button>
                 </div>
                 <div className="flex flex-row gap-0.5 justify-start items-start flex-wrap w-full overflow-visible">
                     <div className="w-full">
                         <div className="flex flex-row gap-0.5 justify-start items-start flex-wrap w-full">
                             {savedHexWithRemedy.map(({ sh, rems }) => (
                                 <div key={sh.id} className="flex flex-col items-center gap-0.5 p-0.5 bg-slate-50 border border-slate-100 rounded-lg relative shrink-0">
                                     <MiniHexagram 
                                         topTri={sh.topTri} 
                                         botTri={sh.botTri} 
                                         label={sh.label} 
                                         title={sh.title}
                                         onRemove={() => setSavedHexagrams(prev => prev.filter(item => item.id !== sh.id))}
                                     />
                                     {rems.length > 0 && (
                                         <div className="flex gap-1 pt-1 mt-0.5 border-t border-dashed border-slate-200">
                                             {rems.map((r, idx) => (
                                                 <MiniHexagram 
                                                     key={idx}
                                                     topTri={r.t} 
                                                     botTri={r.b} 
                                                     label={r.lbl} 
                                                     title={sh.title}
                                                     showAmBinVal={true}
                                                 />
                                             ))}
                                         </div>
                                     )}
                                 </div>
                             ))}
                         </div>
                         {globalRemedyMode && savedHexWithRemedy.some(item => item.rems.length > 0) && (
                             <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end items-center px-2">
                                 <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mr-2">Tổng số:</span>
                                 <span className="text-base font-black text-amber-700 bg-amber-100 px-3 py-1 rounded-md shadow-sm border border-amber-200">{totalSumValue}</span>
                             </div>
                         )}
                     </div>
                 </div>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function LucThanCalculator() {
  const [instances, setInstances] = useState<{id: string}[]>([{ id: '1' }]);
  const [sums, setSums] = useState<Record<string, number>>({});

  const handleSumChange = useCallback((id: string, sum: number) => {
    setSums(prev => {
      if (prev[id] === sum) return prev;
      return { ...prev, [id]: sum };
    });
  }, []);

  const grandTotal = instances.reduce((acc, instance) => acc + (sums[instance.id] || 0), 0);

  return (
    <div className="flex flex-col items-center pb-24 w-full">
      <div className="flex flex-col w-full">
        {instances.map((instance) => (
          <LucThanBlock 
            key={instance.id} 
            onRemove={instances.length > 1 ? () => {
              setInstances(prev => prev.filter(i => i.id !== instance.id));
              setSums(prev => {
                const newSums = { ...prev };
                delete newSums[instance.id];
                return newSums;
              });
            } : undefined}
            onSumChange={(sum) => handleSumChange(instance.id, sum)}
          />
        ))}
      </div>
      
      {grandTotal > 0 && (
         <div className="mt-8 mb-4 max-w-sm w-full relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-rose-100 via-amber-100 to-rose-100 rounded-xl blur opacity-60 group-hover:opacity-100 transition duration-500"></div>
            <div className="relative px-6 py-4 bg-white/80 backdrop-blur-sm border border-rose-200/50 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-row items-center justify-between">
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-rose-400 uppercase tracking-widest mb-0.5">Kết Quả</span>
                    <span className="text-sm font-semibold text-slate-700">Tổng Chỉ Số Cát Khúc</span>
                </div>
                <div className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-br from-rose-500 to-amber-600">
                    {grandTotal}
                </div>
            </div>
         </div>
      )}

      <button 
        onClick={() => setInstances(prev => [...prev, { id: Date.now().toString() }])}
        className="bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 font-bold py-2 px-6 rounded-full shadow-sm hover:shadow transition-all uppercase tracking-widest text-xs flex items-center gap-2 mt-4"
      >
        <Sparkles className="w-4 h-4" />
        Thêm Quẻ
      </button>
    </div>
  );
}

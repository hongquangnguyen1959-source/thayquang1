import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../utils/copyUtils';
import { cleanLatexMath } from '../utils/textFormatters';

interface CopyableMarkdownProps {
  content: string;
  className?: string;
  showCopyAll?: boolean;
}

// Helper to extract plain text recursively from React nodes
const extractNodeText = (node: React.ReactNode): string => {
  if (!node) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join('');
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    if (props && props.children) {
      return extractNodeText(props.children);
    }
  }
  return '';
};

// Paragraph component with one-click copy button
const ParagraphBlock: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => extractNodeText(children).trim(), [children]);
  const isEligible = text.length > 5;

  const handleCopy = async (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!text) return;
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="relative group/para mb-2.5">
      <p className="pr-6 sm:pr-8 leading-relaxed select-text cursor-text">{children}</p>
      {isEligible && (
        <button
          type="button"
          onClick={handleCopy}
          title="Sao chép đoạn chữ này"
          aria-label="Sao chép đoạn chữ này"
          className="absolute right-0 top-0.5 p-1 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 opacity-40 sm:opacity-0 group-hover/para:opacity-100 transition-all rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer active:scale-90"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[2.5]" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
};

// Heading component with one-click copy button
const HeadingBlock: React.FC<{ level: 1 | 2 | 3 | 4; children?: React.ReactNode }> = ({ level, children }) => {
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => extractNodeText(children).trim(), [children]);

  const handleCopy = async (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!text) return;
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const Tag = `h${level}` as keyof JSX.IntrinsicElements;

  return (
    <div className="relative group/heading mt-3 mb-1.5 flex items-center justify-between">
      <Tag className="font-bold text-slate-900 dark:text-slate-100 flex-1 select-text cursor-text">{children}</Tag>
      {text.length > 2 && (
        <button
          type="button"
          onClick={handleCopy}
          title="Sao chép tiêu đề này"
          aria-label="Sao chép tiêu đề này"
          className="p-1 text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 opacity-40 sm:opacity-0 group-hover/heading:opacity-100 transition-all rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer active:scale-90 shrink-0"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500 stroke-[2.5]" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
        </button>
      )}
    </div>
  );
};

export const CopyableMarkdown: React.FC<CopyableMarkdownProps> = ({
  content,
  className = '',
  showCopyAll = true,
}) => {
  const [copiedAll, setCopiedAll] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [copiedSelection, setCopiedSelection] = useState(false);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null);

  const selectedTextRef = useRef('');
  const containerRef = useRef<HTMLDivElement>(null);

  const cleanedContent = useMemo(() => cleanLatexMath(content), [content]);

  const handleCopyAll = async () => {
    const success = await copyToClipboard(cleanedContent);
    if (success) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleCopySelection = useCallback(async (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const textToCopy = cleanLatexMath(selectedTextRef.current || selectedText || window.getSelection()?.toString().trim() || '');
    if (!textToCopy) return;

    const success = await copyToClipboard(textToCopy);
    if (success) {
      setCopiedSelection(true);
      setTimeout(() => {
        setCopiedSelection(false);
        setPopoverPos(null);
        setSelectedText('');
        selectedTextRef.current = '';
      }, 1200);
    }
  }, [selectedText]);

  useEffect(() => {
    const updateSelectionPopover = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !containerRef.current) {
        if (!sel || sel.isCollapsed) {
          setSelectedText('');
          selectedTextRef.current = '';
          setPopoverPos(null);
        }
        return;
      }

      const isInside =
        (sel.anchorNode && containerRef.current.contains(sel.anchorNode)) ||
        (sel.focusNode && containerRef.current.contains(sel.focusNode));

      if (!isInside) {
        setPopoverPos(null);
        return;
      }

      const text = sel.toString().trim();
      if (text.length > 0 && sel.rangeCount > 0) {
        selectedTextRef.current = text;
        setSelectedText(text);

        try {
          const range = sel.getRangeAt(0);
          let rect = range.getBoundingClientRect();
          if ((rect.width === 0 || rect.height === 0) && range.getClientRects().length > 0) {
            rect = range.getClientRects()[0];
          }

          const containerRect = containerRef.current.getBoundingClientRect();

          if (rect.width > 0 && rect.height > 0) {
            // Position tooltip right above the center of the selection
            let top = rect.top - containerRect.top - 42;
            let left = rect.left - containerRect.left + rect.width / 2 - 45;

            // Constrain left boundary
            if (left < 5) left = 5;
            if (left > containerRect.width - 100) left = Math.max(5, containerRect.width - 100);

            // Constrain top boundary (put below selection if near top)
            if (top < 0) {
              top = rect.bottom - containerRect.top + 6;
            }

            setPopoverPos({ top, left });
          }
        } catch {
          // Fallback if range rect calculation fails
        }
      } else {
        setSelectedText('');
        selectedTextRef.current = '';
        setPopoverPos(null);
      }
    };

    const handleSelectionEvents = () => {
      setTimeout(updateSelectionPopover, 50);
    };

    document.addEventListener('selectionchange', handleSelectionEvents);
    document.addEventListener('mouseup', handleSelectionEvents);
    document.addEventListener('touchend', handleSelectionEvents);
    document.addEventListener('keyup', handleSelectionEvents);

    return () => {
      document.removeEventListener('selectionchange', handleSelectionEvents);
      document.removeEventListener('mouseup', handleSelectionEvents);
      document.removeEventListener('touchend', handleSelectionEvents);
      document.removeEventListener('keyup', handleSelectionEvents);
    };
  }, []);

  const markdownComponents = useMemo(() => ({
    p: ({ children }: { children?: React.ReactNode }) => <ParagraphBlock>{children}</ParagraphBlock>,
    h1: ({ children }: { children?: React.ReactNode }) => <HeadingBlock level={1}>{children}</HeadingBlock>,
    h2: ({ children }: { children?: React.ReactNode }) => <HeadingBlock level={2}>{children}</HeadingBlock>,
    h3: ({ children }: { children?: React.ReactNode }) => <HeadingBlock level={3}>{children}</HeadingBlock>,
    h4: ({ children }: { children?: React.ReactNode }) => <HeadingBlock level={4}>{children}</HeadingBlock>,
  }), []);

  return (
    <div ref={containerRef} className="relative select-text cursor-text overflow-visible">
      {/* Floating Popover Button directly above or below highlighted text */}
      {popoverPos && selectedText && (
        <div
          style={{ top: `${popoverPos.top}px`, left: `${popoverPos.left}px` }}
          className="absolute z-[100] animate-in zoom-in-95 fade-in duration-150"
        >
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onTouchEnd={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleCopySelection();
            }}
            onClick={handleCopySelection}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-xs rounded-full shadow-2xl border border-amber-400/80 dark:border-amber-300 transition-all cursor-pointer active:scale-95 whitespace-nowrap"
          >
            {copiedSelection ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-slate-950 stroke-[3]" />
                <span>Đã sao chép!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-amber-400 dark:text-slate-950" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Copy All Button Header */}
      {showCopyAll && content && (
        <div className="flex justify-end mb-2 select-none">
          <button
            type="button"
            onClick={handleCopyAll}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-all cursor-pointer active:scale-95"
          >
            {copiedAll ? (
              <>
                <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400 stroke-[2.5]" />
                <span className="text-emerald-700 dark:text-emerald-300">Đã chép toàn bộ</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                <span>Sao chép tất cả</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Rendered Markdown Content */}
      <div
        className={`prose prose-slate prose-sm max-w-none dark:prose-invert select-text cursor-text selection:bg-amber-300 selection:text-amber-950 dark:selection:bg-amber-500 dark:selection:text-slate-950 ${className}`}
        style={{ userSelect: 'text', WebkitUserSelect: 'text' }}
      >
        <Markdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
          {cleanedContent}
        </Markdown>
      </div>
    </div>
  );
};

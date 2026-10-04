/* eslint-disable react-refresh/only-export-components */
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import React from 'react';
import { createRoot } from 'react-dom/client';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

export interface PDFExportOptions {
  title: string;
  category?: string;
  subtitle?: string;
  metadata?: { label: string; value: string }[];
  question?: string;
  contentMarkdown: string;
  fileName?: string;
}

const PDFDocumentView: React.FC<{
  title: string;
  category?: string;
  subtitle?: string;
  metadata?: { label: string; value: string }[];
  question?: string;
  contentMarkdown: string;
}> = ({ title, category = 'BÁT QUÁI LINH PHƯƠNG', subtitle, metadata = [], question, contentMarkdown }) => {
  const currentDateStr = new Date().toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div
      style={{
        width: '800px',
        backgroundColor: '#ffffff',
        color: '#1e293b',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        padding: '36px 40px',
        boxSizing: 'border-box',
        lineHeight: 1.6,
      }}
    >
      {/* Top Banner Header */}
      <div
        style={{
          borderBottom: '2.5px solid #b45309',
          paddingBottom: '16px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
        }}
      >
        <div>
          <div
            style={{
              fontSize: '11px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1.5px',
              color: '#92400e',
              marginBottom: '4px',
            }}
          >
            {category}
          </div>
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 900,
              color: '#451a03',
              margin: '0 0 4px 0',
              letterSpacing: '-0.3px',
            }}
          >
            {title}
          </h1>
          {subtitle && (
            <p
              style={{
                fontSize: '12px',
                color: '#78350f',
                margin: 0,
                fontWeight: 500,
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: '10px',
              fontWeight: 700,
              color: '#64748b',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            Thời gian xuất bản
          </div>
          <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#334155' }}>
            {currentDateStr}
          </div>
        </div>
      </div>

      {/* Metadata Info Box */}
      {metadata.length > 0 && (
        <div
          style={{
            backgroundColor: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: '10px',
            padding: '14px 18px',
            marginBottom: '20px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '8px 16px',
          }}
        >
          {metadata.map((item, idx) => (
            <div key={idx} style={{ fontSize: '12.5px' }}>
              <span style={{ color: '#78350f', fontWeight: 700, marginRight: '6px' }}>
                {item.label}:
              </span>
              <span style={{ color: '#1e293b', fontWeight: 600 }}>{item.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Question / Prompt Box if present */}
      {question && question.trim() && (
        <div
          style={{
            backgroundColor: '#f8fafc',
            borderLeft: '4px solid #b45309',
            borderTop: '1px solid #e2e8f0',
            borderRight: '1px solid #e2e8f0',
            borderBottom: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '10px 14px',
            marginBottom: '22px',
          }}
        >
          <div
            style={{
              fontSize: '10px',
              fontWeight: 800,
              textTransform: 'uppercase',
              color: '#92400e',
              letterSpacing: '1px',
              marginBottom: '3px',
            }}
          >
            Chủ đề / Yêu cầu luận giải:
          </div>
          <div style={{ fontSize: '12.5px', color: '#0f172a', fontWeight: 500 }}>
            {question}
          </div>
        </div>
      )}

      {/* Markdown Body Content */}
      <div
        className="pdf-markdown-content"
        style={{
          fontSize: '13.5px',
          color: '#1e293b',
          lineHeight: '1.7',
        }}
      >
        <Markdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            h1: ({ children }) => (
              <h1
                style={{
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#451a03',
                  borderBottom: '1.5px solid #fed7aa',
                  paddingBottom: '6px',
                  marginTop: '20px',
                  marginBottom: '10px',
                }}
              >
                {children}
              </h1>
            ),
            h2: ({ children }) => (
              <h2
                style={{
                  fontSize: '16px',
                  fontWeight: 800,
                  color: '#7c2d12',
                  marginTop: '16px',
                  marginBottom: '8px',
                }}
              >
                {children}
              </h2>
            ),
            h3: ({ children }) => (
              <h3
                style={{
                  fontSize: '14.5px',
                  fontWeight: 700,
                  color: '#9a3412',
                  marginTop: '14px',
                  marginBottom: '6px',
                }}
              >
                {children}
              </h3>
            ),
            p: ({ children }) => (
              <p style={{ margin: '0 0 10px 0', textAlign: 'justify' }}>{children}</p>
            ),
            ul: ({ children }) => (
              <ul style={{ margin: '0 0 12px 0', paddingLeft: '22px' }}>{children}</ul>
            ),
            ol: ({ children }) => (
              <ol style={{ margin: '0 0 12px 0', paddingLeft: '22px' }}>{children}</ol>
            ),
            li: ({ children }) => (
              <li style={{ marginBottom: '4px' }}>{children}</li>
            ),
            strong: ({ children }) => (
              <strong style={{ fontWeight: 700, color: '#0f172a' }}>{children}</strong>
            ),
            blockquote: ({ children }) => (
              <blockquote
                style={{
                  borderLeft: '3px solid #d97706',
                  backgroundColor: '#fffbeb',
                  margin: '12px 0',
                  padding: '8px 14px',
                  borderRadius: '0 6px 6px 0',
                  fontStyle: 'italic',
                  color: '#92400e',
                }}
              >
                {children}
              </blockquote>
            ),
            table: ({ children }) => (
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  margin: '14px 0',
                  fontSize: '12px',
                }}
              >
                {children}
              </table>
            ),
            th: ({ children }) => (
              <th
                style={{
                  backgroundColor: '#fef3c7',
                  border: '1px solid #fde68a',
                  padding: '7px 10px',
                  fontWeight: 700,
                  color: '#78350f',
                  textAlign: 'left',
                }}
              >
                {children}
              </th>
            ),
            td: ({ children }) => (
              <td
                style={{
                  border: '1px solid #e2e8f0',
                  padding: '6px 10px',
                  color: '#334155',
                }}
              >
                {children}
              </td>
            ),
            hr: () => (
              <hr
                style={{
                  border: 'none',
                  borderTop: '1px solid #e2e8f0',
                  margin: '18px 0',
                }}
              />
            ),
          }}
        >
          {contentMarkdown}
        </Markdown>
      </div>

      {/* Document Footer */}
      <div
        style={{
          marginTop: '30px',
          paddingTop: '14px',
          borderTop: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
          color: '#94a3b8',
        }}
      >
        <div>Bát Quái Linh Phương • Luận Giải Mệnh Lý AI</div>
        <div>Học thuật & Trí tuệ Nhân tạo</div>
      </div>
    </div>
  );
};

/**
 * Shows an interactive modal with direct actions: Download, Open/Preview, Share to Files/Zalo/Drive, Copy Text.
 */
function showPDFActionModal(options: {
  fileName: string;
  blob: Blob;
  blobUrl: string;
  pdf: jsPDF;
  totalPages: number;
  contentMarkdown: string;
  title: string;
}) {
  const { fileName, blob, blobUrl, pdf, totalPages, contentMarkdown, title } = options;

  const existingModal = document.getElementById('pdf-action-modal-overlay');
  if (existingModal && existingModal.parentNode) {
    existingModal.parentNode.removeChild(existingModal);
  }

  const overlay = document.createElement('div');
  overlay.id = 'pdf-action-modal-overlay';
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.backgroundColor = 'rgba(15, 23, 42, 0.75)';
  overlay.style.backdropFilter = 'blur(4px)';
  overlay.style.zIndex = '9999999';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.padding = '16px';
  overlay.style.boxSizing = 'border-box';
  overlay.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

  const modal = document.createElement('div');
  modal.style.backgroundColor = '#ffffff';
  modal.style.borderRadius = '24px';
  modal.style.maxWidth = '460px';
  modal.style.width = '100%';
  modal.style.boxShadow = '0 25px 50px -12px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.05)';
  modal.style.overflow = 'hidden';
  modal.style.animation = 'scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)';

  const fileSizeKb = Math.round(blob.size / 1024);
  const canShare =
    typeof navigator !== 'undefined' &&
    !!navigator.share &&
    typeof File !== 'undefined' &&
    !!navigator.canShare;

  modal.innerHTML = `
    <div style="background: linear-gradient(135deg, #78350f, #451a03); padding: 20px 24px; color: #ffffff; position: relative;">
      <div style="display: flex; align-items: center; gap: 14px;">
        <div style="width: 48px; height: 48px; border-radius: 16px; background: rgba(255, 255, 255, 0.15); display: flex; align-items: center; justify-content: center; flex-shrink: 0; border: 1px solid rgba(255, 255, 255, 0.2);">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fbbf24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
        </div>
        <div style="min-width: 0; flex: 1;">
          <div style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: #fde68a; letter-spacing: 1px; margin-bottom: 2px;">
            XUẤT BẢN TÀI LIỆU AI
          </div>
          <h3 style="margin: 0; font-size: 16px; font-weight: 900; color: #ffffff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            File PDF Luận Giải Đã Sẵn Sàng
          </h3>
        </div>
        <button id="pdf-modal-close-btn" style="background: rgba(255, 255, 255, 0.1); border: none; color: #ffffff; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>

    <div style="padding: 20px 24px;">
      {/* File Details Box */}
      <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 12px 16px; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; gap: 12px;">
        <div style="min-width: 0; flex: 1;">
          <div style="font-size: 13px; font-weight: 700; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${fileName}
          </div>
          <div style="font-size: 11px; color: #64748b; margin-top: 2px;">
            Định dạng PDF • ${totalPages} trang • ~${fileSizeKb} KB
          </div>
        </div>
        <div style="background: #dcfce7; color: #166534; font-size: 10px; font-weight: 800; padding: 4px 8px; border-radius: 6px; white-space: nowrap;">
          SẮC NÉT 2X
        </div>
      </div>

      {/* Action Buttons */}
      <div style="display: flex; flex-direction: column; gap: 10px;">
        {/* Primary Download Button */}
        <button id="pdf-modal-download-btn" style="width: 100%; background: linear-gradient(135deg, #d97706, #b45309); hover: background: #92400e; color: #ffffff; font-size: 14px; font-weight: 800; padding: 13px 18px; border-radius: 14px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 4px 12px rgba(180, 83, 9, 0.25); transition: all 0.2s;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          <span>TẢI FILE PDF VỀ MÁY</span>
        </button>

        {/* View in Browser Button */}
        <button id="pdf-modal-view-btn" style="width: 100%; background: #0f172a; color: #ffffff; font-size: 13.5px; font-weight: 700; padding: 12px 18px; border-radius: 14px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.2s;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>
          <span>MỞ XEM TRỰC TIẾP (PREVIEW)</span>
        </button>

        {/* Share Button (Mobile) */}
        <button id="pdf-modal-share-btn" style="width: 100%; background: #f1f5f9; color: #334155; font-size: 13px; font-weight: 700; padding: 11px 18px; border-radius: 14px; border: 1px solid #cbd5e1; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; transition: all 0.2s;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          <span>LƯU VÀO TỆP / CHIA SẺ (ZALO, DRIVE...)</span>
        </button>

        {/* Copy Text Button */}
        <button id="pdf-modal-copy-btn" style="width: 100%; background: transparent; color: #64748b; font-size: 12px; font-weight: 600; padding: 8px 14px; border-radius: 10px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
          </svg>
          <span id="pdf-modal-copy-text">Sao chép văn bản luận giải</span>
        </button>
      </div>

      <div style="margin-top: 14px; text-align: center; font-size: 11px; color: #94a3b8;">
        Tài liệu đã được định dạng chuẩn A4 • Bát Quái Linh Phương
      </div>
    </div>
  `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // Close handlers
  const closeModal = () => {
    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  };

  const closeBtn = document.getElementById('pdf-modal-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // 1. Download action
  const downloadBtn = document.getElementById('pdf-modal-download-btn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      try {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
          if (link.parentNode) link.parentNode.removeChild(link);
        }, 500);
      } catch {
        pdf.save(fileName);
      }
    });
  }

  // 2. View action
  const viewBtn = document.getElementById('pdf-modal-view-btn');
  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      window.open(blobUrl, '_blank');
    });
  }

  // 3. Share action (Web Share API)
  const shareBtn = document.getElementById('pdf-modal-share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      try {
        if (canShare) {
          const file = new File([blob], fileName, { type: 'application/pdf' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              files: [file],
              title: title,
              text: `Tài liệu Luận Giải PDF: ${title} - Bát Quái Linh Phương`,
            });
            return;
          }
        }
        // Fallback if file sharing is not supported by current browser
        if (navigator.share) {
          await navigator.share({
            title: title,
            text: `Tài liệu Luận Giải: ${title}`,
            url: window.location.href,
          });
        } else {
          // Open direct download
          window.open(blobUrl, '_blank');
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          window.open(blobUrl, '_blank');
        }
      }
    });
  }

  // 4. Copy text action
  const copyBtn = document.getElementById('pdf-modal-copy-btn');
  const copyTextSpan = document.getElementById('pdf-modal-copy-text');
  if (copyBtn && copyTextSpan) {
    copyBtn.addEventListener('click', () => {
      try {
        navigator.clipboard.writeText(contentMarkdown);
        copyTextSpan.textContent = '✓ Đã sao chép vào bộ nhớ tạm!';
        copyTextSpan.style.color = '#10b981';
        setTimeout(() => {
          copyTextSpan.textContent = 'Sao chép văn bản luận giải';
          copyTextSpan.style.color = '#64748b';
        }, 2500);
      } catch (e) {
        console.error(e);
      }
    });
  }
}

/**
 * Exports AI analysis markdown to a high quality multi-page PDF with full Vietnamese font support.
 */
export async function exportAnalysisToPDF(options: PDFExportOptions): Promise<boolean> {
  const {
    title,
    category,
    subtitle,
    metadata,
    question,
    contentMarkdown,
    fileName = 'LuanGiai.pdf',
  } = options;

  if (!contentMarkdown || !contentMarkdown.trim()) {
    console.warn('Cannot export empty markdown to PDF');
    return false;
  }

  // Create temporary container attached to DOM in the viewport
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '0';
  container.style.left = '-9999px';
  container.style.width = '800px';
  container.style.zIndex = '999999';
  container.style.backgroundColor = '#ffffff';
  document.body.appendChild(container);

  const root = createRoot(container);

  try {
    // Render the React document
    root.render(
      <PDFDocumentView
        title={title}
        category={category}
        subtitle={subtitle}
        metadata={metadata}
        question={question}
        contentMarkdown={contentMarkdown}
      />
    );

    // Wait for fonts & DOM layout to fully settle
    if (document.fonts) {
      await document.fonts.ready;
    }
    await new Promise((resolve) => setTimeout(resolve, 450));

    // Render container to canvas using html2canvas for 100% reliable cross-device rasterization
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: 800,
      scrollX: 0,
      scrollY: 0,
    });

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfPageWidth = pdf.internal.pageSize.getWidth(); // 210mm
    const pdfPageHeight = pdf.internal.pageSize.getHeight(); // 297mm

    const marginX = 8; // 8mm left and right
    const marginTop = 10; // 10mm top
    const marginBottom = 12; // 12mm bottom
    const contentWidthMm = pdfPageWidth - marginX * 2; // 194mm
    const contentHeightMm = pdfPageHeight - marginTop - marginBottom; // 275mm

    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;

    // Height of one page in canvas coordinate system
    const pageCanvasHeight = (contentHeightMm / contentWidthMm) * canvasWidth;
    const totalPages = Math.ceil(canvasHeight / pageCanvasHeight) || 1;

    for (let page = 0; page < totalPages; page++) {
      if (page > 0) {
        pdf.addPage();
      }

      const sourceY = page * pageCanvasHeight;
      const sourceHeight = Math.min(pageCanvasHeight, canvasHeight - sourceY);

      // Create a slice canvas for this page
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvasWidth;
      pageCanvas.height = pageCanvasHeight;
      const ctx = pageCanvas.getContext('2d');

      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(
          canvas,
          0,
          sourceY,
          canvasWidth,
          sourceHeight,
          0,
          0,
          canvasWidth,
          sourceHeight
        );

        // Render page number directly onto canvas for perfect Vietnamese font rendering
        ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText(`Trang ${page + 1} / ${totalPages}`, canvasWidth / 2, pageCanvasHeight - 16);
      }

      const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.95);
      const renderHeightMm = (sourceHeight / canvasWidth) * contentWidthMm;

      pdf.addImage(pageImgData, 'JPEG', marginX, marginTop, contentWidthMm, renderHeightMm);
    }

    const cleanFileName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
    
    // Generate Blob
    const blob = pdf.output('blob');
    const blobUrl = URL.createObjectURL(blob);

    // 1. Trigger immediate download attempt
    try {
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = cleanFileName;
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }
      }, 1000);
    } catch {
      try {
        pdf.save(cleanFileName);
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Open interactive action modal right on screen so mobile/desktop users can open, save, or share seamlessly
    showPDFActionModal({
      fileName: cleanFileName,
      blob,
      blobUrl,
      pdf,
      totalPages,
      contentMarkdown,
      title,
    });

    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    return false;
  } finally {
    // Cleanup temporary DOM
    try {
      root.unmount();
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    } catch (_) {}
  }
}


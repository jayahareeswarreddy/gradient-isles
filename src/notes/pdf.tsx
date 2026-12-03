import { createRoot } from 'react-dom/client';
import type { ReactNode } from 'react';

const WIDTH_PX = 760;                 // width the pages are laid out at off-screen
const PAGE_W = 210, PAGE_H = 297;     // A4 in mm
const MARGIN_Y = 10;                  // paper above and below each slice, in mm
const MM_PER_PX = PAGE_W / WIDTH_PX;
const CAP_PX = (PAGE_H - 2 * MARGIN_Y) / MM_PER_PX;   // how much of a section fits on one PDF page
const SCALE = 2;

/** Where to cut a section into PDF pages: between .pdf-block elements when possible, mid-block only if one block is taller than a page. */
function cutPoints(section: HTMLElement): [number, number][] {
  const top0 = section.getBoundingClientRect().top;
  const blocks = [...section.querySelectorAll<HTMLElement>('.pdf-block')].map(b => {
    const r = b.getBoundingClientRect();
    return { top: r.top - top0, bottom: r.bottom - top0 };
  });
  const total = section.scrollHeight;
  const slices: [number, number][] = [];
  let start = 0;
  for (const b of blocks) {
    while (b.bottom - start > CAP_PX) {
      const cut = b.top > start + 1 ? b.top : start + CAP_PX;
      slices.push([start, cut]);
      start = cut;
    }
  }
  while (total - start > CAP_PX) { slices.push([start, start + CAP_PX]); start += CAP_PX; }
  slices.push([start, total]);
  return slices;
}

/**
 * Renders the content off-screen and saves a real multi-page A4 PDF.
 * Every .pdf-section (one topic) starts on a new page; long sections break between notes.
 */
export async function downloadPdf(content: ReactNode, filename: string) {
  const host = document.createElement('div');
  host.className = 'pdf-mode';
  Object.assign(host.style, { position: 'fixed', left: '-10000px', top: '0', width: `${WIDTH_PX}px`, background: '#fbf8f1' });
  document.body.appendChild(host);
  const root = createRoot(host);
  root.render(content);
  try {
    await new Promise(r => setTimeout(r, 80));
    await document.fonts.ready;
    // shrink formulas that are wider than the page, so nothing is cut off
    host.querySelectorAll<HTMLElement>('.fx, .live').forEach(el => {
      if (el.scrollWidth > el.clientWidth + 1) el.style.fontSize = `${Math.floor((100 * el.clientWidth) / el.scrollWidth)}%`;
    });
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')]);
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    const sections = [...host.querySelectorAll<HTMLElement>('.pdf-section')];
    if (!sections.length) sections.push(host);
    let first = true;
    let pageNo = 0;
    for (const section of sections) {
      const canvas = await html2canvas(section, { scale: SCALE, backgroundColor: '#fbf8f1', useCORS: true, logging: false });
      const k = canvas.width / section.offsetWidth;
      for (const [a, b] of cutPoints(section)) {
        const h = Math.max(1, Math.round((b - a) * k));
        const slice = document.createElement('canvas');
        slice.width = canvas.width; slice.height = h;
        slice.getContext('2d')!.drawImage(canvas, 0, Math.round(a * k), canvas.width, h, 0, 0, canvas.width, h);
        if (!first) pdf.addPage();
        first = false;
        pageNo += 1;
        pdf.setFillColor(251, 248, 241);
        pdf.rect(0, 0, PAGE_W, PAGE_H, 'F');
        pdf.addImage(slice.toDataURL('image/jpeg', 0.8), 'JPEG', 0, MARGIN_Y, PAGE_W, (b - a) * MM_PER_PX);
        pdf.setFontSize(8);
        pdf.setTextColor(150, 140, 120);
        pdf.text(`Gradient Isles · ${pageNo}`, PAGE_W / 2, PAGE_H - 4, { align: 'center' });
      }
    }
    pdf.save(filename);
  } finally {
    root.unmount();
    host.remove();
  }
}

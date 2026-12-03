import { createRoot } from 'react-dom/client';
import type { ReactNode } from 'react';

/** Renders paper pages off-screen and saves them as a real PDF file. */
export async function downloadPdf(content: ReactNode, filename: string) {
  const host = document.createElement('div');
  host.className = 'pdf-mode';
  Object.assign(host.style, { position: 'fixed', left: '-10000px', top: '0', width: '760px', background: '#fbf8f1' });
  document.body.appendChild(host);
  const root = createRoot(host);
  root.render(<div className="nb-full-print">{content}</div>);
  try {
    await new Promise(r => setTimeout(r, 60));
    await document.fonts.ready;
    const { default: html2pdf } = await import('html2pdf.js');
    await html2pdf()
      .set({
        margin: [8, 0, 8, 0],
        filename,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: { scale: 2, backgroundColor: '#fbf8f1', useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['css', 'avoid-all'] },
      } as never) // pagebreak is supported at runtime but missing from the bundled types
      .from(host)
      .save();
  } finally {
    root.unmount();
    host.remove();
  }
}

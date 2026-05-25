import { jsPDF } from 'jspdf';

export function downloadSummaryPdf({ title, summary, mode, metadata }) {
  const doc = new jsPDF();
  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const addWrappedText = (text, fontSize = 11, isBold = false) => {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line) => {
      if (y > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += fontSize * 0.45;
    });
    y += 4;
  };

  addWrappedText('AI Content Summarizer', 18, true);
  addWrappedText(title || 'Summary Export', 14, true);
  addWrappedText(`Mode: ${mode}`, 10);
  addWrappedText(`Generated: ${new Date().toLocaleString()}`, 10);

  if (metadata) {
    addWrappedText(
      `Keywords: ${metadata.keywords?.join(', ') || 'N/A'}`,
      10
    );
    addWrappedText(
      `Reading time: ${metadata.reading_time_minutes} min | Sentiment: ${metadata.sentiment_label}`,
      10
    );
  }

  y += 4;
  addWrappedText('Summary', 13, true);
  addWrappedText(summary, 11);

  doc.save(`${(title || 'summary').slice(0, 40).replace(/\s+/g, '_')}.pdf`);
}

import type { Meeting } from '../services/api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportMeetingToPDF(meeting: Meeting) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 18;

  // ─── COVER HEADER ───────────────────────────────────────────
  doc.setFillColor(47, 47, 47); // dark charcoal
  doc.rect(0, 0, pageW, 38, 'F');

  doc.setTextColor(255, 109, 0); // PwC orange
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('MoM Extractor', margin, 16);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Minutes of Meeting — AI Generated', margin, 24);

  // Meeting title
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(meeting.title, margin, 32);

  // Date
  const formattedDate = new Date(meeting.created_at).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(200, 200, 200);
  doc.text(`Generated on ${formattedDate}`, pageW - margin, 32, { align: 'right' });

  let y = 50;

  // ─── SECTION HELPER ─────────────────────────────────────────
  const addSection = (title: string, color: [number, number, number]) => {
    if (y > 260) { doc.addPage(); y = 20; }
    doc.setFillColor(...color);
    doc.rect(margin, y, pageW - margin * 2, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(title.toUpperCase(), margin + 4, y + 5.5);
    y += 12;
    doc.setTextColor(30, 30, 30);
    doc.setFont('helvetica', 'normal');
  };

  // ─── EXECUTIVE SUMMARY ───────────────────────────────────────
  addSection('Executive Summary', [47, 47, 47]);
  doc.setFontSize(9.5);
  const summaryLines = doc.splitTextToSize(meeting.summary || 'No summary available.', pageW - margin * 2);
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 5.5 + 10;

  // ─── ACTION ITEMS ─────────────────────────────────────────────
  addSection('Action Items', [255, 109, 0]);
  if (meeting.action_items.length === 0) {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('No action items were identified.', margin, y);
    y += 10;
  } else {
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin },
      head: [['Task', 'Owner', 'Due Date', 'Priority']],
      body: meeting.action_items.map(item => [
        item.task,
        item.owner || '—',
        item.due_date || '—',
        item.priority || '—',
      ]),
      headStyles: {
        fillColor: [255, 109, 0],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      bodyStyles: { fontSize: 8.5, textColor: [30, 30, 30] },
      alternateRowStyles: { fillColor: [250, 250, 250] },
      columnStyles: {
        0: { cellWidth: 'auto' },
        1: { cellWidth: 32 },
        2: { cellWidth: 28 },
        3: { cellWidth: 22 },
      },
      didDrawPage: (data) => { y = (data.cursor?.y ?? y) + 6; },
    });
    y = (doc as any).lastAutoTable.finalY + 10;
  }

  // ─── KEY DECISIONS ─────────────────────────────────────────────
  if (y > 255) { doc.addPage(); y = 20; }
  addSection('Key Decisions', [2, 136, 209]);
  if (meeting.decisions.length === 0) {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('No decisions were recorded.', margin, y);
    y += 10;
  } else {
    meeting.decisions.forEach((d, i) => {
      const lines = doc.splitTextToSize(`${i + 1}.  ${d.decision}`, pageW - margin * 2 - 8);
      if (y + lines.length * 5 > 275) { doc.addPage(); y = 20; }
      doc.setFontSize(9);
      doc.setTextColor(30, 30, 30);
      doc.text(lines, margin + 2, y);
      y += lines.length * 5 + 3;
    });
    y += 6;
  }

  // ─── IDENTIFIED RISKS ──────────────────────────────────────────
  if (y > 255) { doc.addPage(); y = 20; }
  addSection('Identified Risks', [211, 47, 47]);
  if (meeting.risks.length === 0) {
    doc.setFontSize(9);
    doc.setTextColor(100, 100, 100);
    doc.text('No risks were identified.', margin, y);
  } else {
    meeting.risks.forEach((r, i) => {
      const lines = doc.splitTextToSize(`${i + 1}.  ${r.description}`, pageW - margin * 2 - 8);
      if (y + lines.length * 5 > 275) { doc.addPage(); y = 20; }
      doc.setFontSize(9);
      doc.setTextColor(30, 30, 30);
      doc.text(lines, margin + 2, y);
      y += lines.length * 5 + 3;
    });
  }

  // ─── FOOTER on each page ───────────────────────────────────────
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(150, 150, 150);
    doc.text('Confidential — MoM Extractor (AI-Generated)', margin, 289);
    doc.text(`Page ${i} of ${totalPages}`, pageW - margin, 289, { align: 'right' });
    doc.setDrawColor(230, 230, 230);
    doc.line(margin, 285, pageW - margin, 285);
  }

  doc.save(`${meeting.title.replace(/\s+/g, '_')}_MoM.pdf`);
}

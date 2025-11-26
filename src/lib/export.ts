"use client";

import type { AnalysisTask } from '@/lib/types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

function downloadFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
a.href = url;
a.download = filename;
  document.body.appendChild(a);
a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToJson(tasks: AnalysisTask[]) {
  const dataToExport = tasks
    .filter((task) => task.status === "done" && task.result)
    .map((task) => ({
      text: task.text,
      sentiment: task.result!.sentiment,
      confidence: task.result!.confidence,
      keywords: task.result!.keywords,
      summary: task.result!.summary,
    }));

  const jsonString = JSON.stringify(dataToExport, null, 2);
  const blob = new Blob([jsonString], { type: "application/json" });
  downloadFile(blob, "sentiflow_analysis.json");
}

export function exportToCsv(tasks: AnalysisTask[]) {
  const dataToExport = tasks
    .filter((task) => task.status === "done" && task.result)
    .map((task) => {
      const result = task.result!;
      return {
        text: `"${task.text.replace(/"/g, '""')}"`,
        sentiment: result.sentiment,
        confidence: result.confidence,
        keywords: `"${result.keywords.join(", ")}"`,
        summary: `"${result.summary.replace(/"/g, '""')}"`,
      };
    });

  const headers = ["text", "sentiment", "confidence", "keywords", "summary"];
  const csvContent = [
    headers.join(","),
    ...dataToExport.map((row) => headers.map((header) => row[header as keyof typeof row]).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  downloadFile(blob, "sentiflow_analysis.csv");
}

export function exportToPdf(tasks: AnalysisTask[]) {
  const doc = new jsPDF();

  doc.text("SentiFlow Analysis Results", 14, 16);

  const tableData = tasks
    .filter(task => task.status === 'done' && task.result)
    .map(task => {
      const result = task.result!;
      return [
        task.text,
        result.sentiment,
        result.confidence.toFixed(2),
        result.keywords.join(', '),
        result.summary
      ];
    });

  (doc as any).autoTable({
    head: [['Text', 'Sentiment', 'Confidence', 'Keywords', 'Summary']],
    body: tableData,
    startY: 24,
    headStyles: { fillColor: [41, 128, 185] },
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 20 },
      2: { cellWidth: 20 },
      3: { cellWidth: 30 },
      4: { cellWidth: 'auto' },
    },
    didParseCell: (data: any) => {
      if (data.column.index === 0 || data.column.index === 4) {
        data.cell.styles.overflow = 'linebreak';
      }
    }
  });

  doc.save("sentiflow_analysis.pdf");
}

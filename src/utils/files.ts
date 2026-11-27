export const downloadCsv = (filename: string, rows: Record<string, string | number>[]) => {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

interface ReportPdfInput {
  bookingId: string;
  patient: string;
  physio: string;
  service: string;
  date: string;
  duration: string;
  observations: string;
  treatment: string;
  progress: string;
  exercises: string[];
  next: string;
}

/** Generates a sample session report PDF entirely on the client. */
export const downloadSessionReport = async (r: ReportPdfInput) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(23, 107, 85);
  doc.rect(0, 0, w, 84, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Home Physio", 40, 50);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Session Report  |  Sample document (demo data)", w - 40, 50, { align: "right" });
  doc.setTextColor(23, 43, 37);
  let y = 125;
  const line = (label: string, value: string) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(113, 128, 120);
    doc.text(label.toUpperCase(), 40, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(23, 43, 37);
    const lines = doc.splitTextToSize(value, w - 80) as string[];
    doc.text(lines, 40, y + 16);
    y += 16 + lines.length * 15 + 14;
  };
  line("Booking ID", r.bookingId);
  line("Patient", r.patient);
  line("Physiotherapist", r.physio);
  line("Service", `${r.service}  •  ${r.date}  •  ${r.duration}`);
  line("Therapist observations", r.observations);
  line("Treatment performed", r.treatment);
  line("Progress notes", r.progress);
  line("Recommended exercises", r.exercises.map((e) => "• " + e).join("\n"));
  line("Next appointment", r.next);
  doc.setFontSize(8);
  doc.setTextColor(113, 128, 120);
  doc.text("This is a sample report generated for demonstration purposes. It is not a medical record.", 40, 800);
  doc.save(`HomePhysio-Report-${r.bookingId}.pdf`);
};

/** Simple tabular PDF export used by admin reports. */
export const downloadTablePdf = async (title: string, rows: Record<string, string | number>[]) => {
  if (!rows.length) return;
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4", orientation: "landscape" });
  const headers = Object.keys(rows[0]);
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(23, 107, 85);
  doc.rect(0, 0, w, 56, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text(`Home Physio – ${title}`, 32, 35);
  doc.setTextColor(23, 43, 37);
  doc.setFontSize(9);
  const colW = (w - 64) / headers.length;
  let y = 84;
  const drawRow = (cells: string[], bold = false) => {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    cells.forEach((c, i) => doc.text(String(c).slice(0, 26), 32 + i * colW, y));
    y += 18;
  };
  drawRow(headers, true);
  rows.slice(0, 26).forEach((r) => drawRow(headers.map((h) => String(r[h]))));
  doc.setTextColor(113, 128, 120);
  doc.text("Demo data – generated on the client.", 32, 560);
  doc.save(`${title.replace(/\s+/g, "-").toLowerCase()}.pdf`);
};


"use client";

import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

type Props = {
  title: string;
  content: string;
};

type ExportFormat = "md" | "txt" | "docx" | "pdf";

function safeFilename(title: string) {
  return (
    title
      .trim()
      .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 100) || "study-note"
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

// Convert common Markdown syntax into readable plain text.
function markdownToText(markdown: string) {
  return markdown
    .replace(/```[\s\S]*?```/g, (match) =>
      match.replace(/```[^\n]*\n?/g, "").trim()
    )
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "• ")
    .replace(/^\s*\d+\.\s+/gm, "• ")
    .replace(/^>\s?/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/^---+$/gm, "────────────────")
    .trim();
}

export default function NoteDownload({ title, content }: Props) {
  const [loading, setLoading] = useState<ExportFormat | null>(null);

  async function handleDownload(format: ExportFormat) {
    if (loading) return;

    setLoading(format);

    try {
      const filename = safeFilename(title);

      if (format === "md") {
        const blob = new Blob([content], {
          type: "text/markdown;charset=utf-8",
        });

        downloadBlob(blob, `${filename}.md`);
      }

      if (format === "txt") {
        const blob = new Blob([`${title}\n\n${markdownToText(content)}`], {
          type: "text/plain;charset=utf-8",
        });

        downloadBlob(blob, `${filename}.txt`);
      }

      if (format === "docx") {
        const { Document, Packer, Paragraph, TextRun, HeadingLevel } =
          await import("docx");

        const paragraphs = [
          new Paragraph({
            text: title,
            heading: HeadingLevel.TITLE,
            spacing: { after: 300 },
          }),
        ];

        for (const line of content.split(/\r?\n/)) {
          const trimmed = line.trim();

          if (!trimmed) {
            paragraphs.push(new Paragraph({ text: "" }));
            continue;
          }

          const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);

          if (headingMatch) {
            const level =
              headingMatch[1].length === 1
                ? HeadingLevel.HEADING_1
                : headingMatch[1].length === 2
                  ? HeadingLevel.HEADING_2
                  : HeadingLevel.HEADING_3;

            paragraphs.push(
              new Paragraph({
                text: headingMatch[2],
                heading: level,
                spacing: { before: 200, after: 120 },
              })
            );
            continue;
          }

          if (/^```/.test(trimmed)) continue;

          if (/^[-*+]\s+/.test(trimmed)) {
            paragraphs.push(
              new Paragraph({
                text: trimmed.replace(/^[-*+]\s+/, ""),
                bullet: { level : 0 },
              })
            );
            continue;
          }

          if (/^\d+\.\s+/.test(trimmed)) {
            paragraphs.push(
              new Paragraph({
                text: trimmed.replace(/^\d+\.\s+/, ""),
                numbering: {
                  reference: "note-numbering",
                  level: 0,
                },
              })
            );
            continue;
          }

          const cleanLine = trimmed
            .replace(/^>\s?/, "")
            .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
            .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
            .replace(/`([^`]+)`/g, "$1")
            .replace(/(\*\*|__)(.*?)\1/g, "$2")
            .replace(/(\*|_)(.*?)\1/g, "$2");

          paragraphs.push(
            new Paragraph({
              children: [new TextRun(cleanLine)],
              spacing: { after: 100 },
            })
          );
        }

        const doc = new Document({
          numbering: {
            config: [
              {
                reference: "note-numbering",
                levels: [
                  {
                    level: 0,
                    format: "decimal",
                    text: "%1.",
                    alignment: "start",
                    style: {
                      paragraph: {
                        indent: { left: 720, hanging: 360 },
                      },
                    },
                  },
                ],
              },
            ],
          },
          sections: [{ children: paragraphs }],
        });

        const blob = await Packer.toBlob(doc);
        downloadBlob(blob, `${filename}.docx`);
      }

      if (format === "pdf") {
        const { jsPDF } = await import("jspdf");

        const pdf = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
        });

        const margin = 18;
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const usableWidth = pageWidth - margin * 2;
        const text = markdownToText(content);

        let y = 22;

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(19);

        const titleLines = pdf.splitTextToSize(title, usableWidth);
        pdf.text(titleLines, margin, y);
        y += titleLines.length * 9 + 8;

        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(11);

        const lines = pdf.splitTextToSize(text, usableWidth);

        for (const line of lines) {
          if (y > pageHeight - margin) {
            pdf.addPage();
            y = margin;
          }

          pdf.text(line, margin, y);
          y += 6;
        }

        pdf.save(`${filename}.pdf`);
      }

      toast.success(`${format.toUpperCase()} download started.`);
    } catch (error) {
      console.error("Note export error:", error);
      toast.error("Unable to export this note. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  const formats: { id: ExportFormat; label: string; description: string }[] = [
    { id: "md", label: "Markdown", description: ".md" },
    { id: "txt", label: "Plain text", description: ".txt" },
    { id: "docx", label: "Word document", description: ".docx" },
    { id: "pdf", label: "PDF document", description: ".pdf" },
  ];

  return (
    <section className="rounded-2xl border border-[#E8D9DC] bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-[#FCE9ED] p-2.5 text-[#762B3D]">
          <Download size={19} />
        </div>
        <div>
          <h2 className="font-semibold text-foreground">Download your note</h2>
          <p className="text-xs text-slate-500">
            Save a copy to your device in your preferred format.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {formats.map((format) => (
          <button
            key={format.id}
            type="button"
            onClick={() => handleDownload(format.id)}
            disabled={loading !== null}
            className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left transition hover:border-[#C66A7D] hover:bg-[#FCE9ED]/50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="flex items-center gap-3">
              <FileText size={18} className="text-[#762B3D]" />
              <span>
                <span className="block text-sm font-semibold text-foreground">
                  {loading === format.id ? "Preparing..." : format.label}
                </span>
                <span className="text-xs text-slate-500">
                  {format.description}
                </span>
              </span>
            </span>

            <Download size={16} className="text-slate-400" />
          </button>
        ))}
      </div>
    </section>
  );
}

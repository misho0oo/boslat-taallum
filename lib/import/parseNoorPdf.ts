import * as pdfjsLib from "pdfjs-dist";
import { createWorker, PSM } from "tesseract.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

export interface NoorStudent {
  name: string;
  nationalId: string;
}

export interface NoorImportResult {
  school?: string;
  grade?: string;
  className?: string;
  students: NoorStudent[];
  rawText: string;
  pageCount: number;
}

function normalizeDigits(value: string): string {
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

  return value
    .replace(/[٠-٩]/g, (digit) =>
      String(arabicDigits.indexOf(digit))
    )
    .replace(/[۰-۹]/g, (digit) =>
      String(persianDigits.indexOf(digit))
    );
}

function cleanOcrText(value: string): string {
  return normalizeDigits(value)
    .replace(/[\u200e\u200f]/g, "")
    .replace(/[|[\]{}]/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractStudents(rawText: string): NoorStudent[] {
  const students: NoorStudent[] = [];
  const seenIds = new Set<string>();

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => cleanOcrText(line))
    .filter(Boolean);

  for (const line of lines) {
    const idMatch = line.match(
      /(?:\b\d{10}\b|\bR\d{6,10}\b|[اإآا]?\s*\d{1,3}\/\d{4,6})/i
    );

    if (!idMatch) {
      continue;
    }

    const nationalId = idMatch[0].replace(/\s+/g, "");

    if (seenIds.has(nationalId)) {
      continue;
    }

    let name = line
      .replace(idMatch[0], " ")
      .replace(/^\s*\d{1,2}\s*/, " ")
      .replace(/\s*\d{1,2}\s*$/, " ")
      .replace(/[^\u0600-\u06FFA-Za-z\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const arabicLettersCount =
      name.match(/[\u0600-\u06FF]/g)?.length ?? 0;

    if (arabicLettersCount < 4) {
      continue;
    }

    students.push({
      name,
      nationalId,
    });

    seenIds.add(nationalId);
  }

  return students;
}

function extractSchool(rawText: string): string {
  const match = rawText.match(
    /المدرسة\s*[:：]?\s*([^\n]+)/i
  );

  return match?.[1]?.trim() ?? "";
}

function extractGrade(rawText: string): string {
  const match = rawText.match(
    /الصف\s*[:：]?\s*([^\n]+)/i
  );

  return match?.[1]?.trim() ?? "";
}

function extractClassName(rawText: string): string {
  const match = rawText.match(
    /الفصل\s*[:：]?\s*(\d+)/i
  );

  return match?.[1]?.trim() ?? "";
}

async function renderPageToCanvas(
  page: any
): Promise<HTMLCanvasElement> {
  /*
    التكبير إلى 4 ضروري لأن أسماء الطالبات داخل جدول
    بخط صغير مقارنة بحجم صفحة التقرير.
  */
  const viewport = page.getViewport({
    scale: 4,
  });

  const canvas = document.createElement("canvas");

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  if (!context) {
    throw new Error("تعذر تجهيز صورة صفحة PDF.");
  }

  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);

  await page.render({
    canvasContext: context,
    viewport,
  }).promise;

  return canvas;
}

function getTableRectangle(canvas: HTMLCanvasElement) {
  /*
    منطقة الجدول في تقارير نور:
    تبدأ تقريبًا من ربع عرض الصفحة،
    وتمتد في النصف الأوسط من الصفحة.
  */
  return {
    left: Math.round(canvas.width * 0.22),
    top: Math.round(canvas.height * 0.12),
    width: Math.round(canvas.width * 0.58),
    height: Math.round(canvas.height * 0.76),
  };
}

export async function parseNoorPdf(
  file: File
): Promise<NoorImportResult> {
  const arrayBuffer = await file.arrayBuffer();

  const pdf = await pdfjsLib.getDocument({
    data: arrayBuffer,
  }).promise;

  const worker = await createWorker(["ara", "eng"]);

  await worker.setParameters({
    tessedit_pageseg_mode: PSM.SPARSE_TEXT,
    preserve_interword_spaces: "1",
    user_defined_dpi: "300",
  });

  let rawText = "";

  try {
    for (
      let pageNumber = 1;
      pageNumber <= pdf.numPages;
      pageNumber++
    ) {
      const page = await pdf.getPage(pageNumber);

      const canvas = await renderPageToCanvas(page);

      const rectangle = getTableRectangle(canvas);

      const recognition = await worker.recognize(canvas, {
        rectangle,
      });

      const pageText = cleanOcrText(
        recognition.data.text
      );

      rawText += `\n--- الصفحة ${pageNumber} ---\n`;
      rawText += pageText;
      rawText += "\n";
    }
  } finally {
    await worker.terminate();
  }

  rawText = cleanOcrText(rawText);

  return {
    school: extractSchool(rawText),
    grade: extractGrade(rawText),
    className: extractClassName(rawText),
    students: extractStudents(rawText),
    rawText,
    pageCount: pdf.numPages,
  };
}
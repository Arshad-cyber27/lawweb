export interface ParsedLegalDocument {
  fileName: string;
  text: string;
  wordCount: number;
  pageCount?: number;
}

export async function parseUploadedLegalFile(file: File): Promise<ParsedLegalDocument> {
  const nameLower = file.name.toLowerCase();
  const maxBytes = 12 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("File exceeds the 12 MB upload limit.");
  }

  if (nameLower.endsWith(".txt") || nameLower.endsWith(".md")) {
    const text = (await file.text()).trim();
    if (!text) throw new Error("The uploaded text file is empty.");
    return {
      fileName: file.name,
      text,
      wordCount: text.split(/\s+/).filter(Boolean).length,
    };
  }

  if (nameLower.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value.replace(/\s+\n/g, "\n").trim();
    if (!text) throw new Error("No readable text could be extracted from this DOCX document.");
    return {
      fileName: file.name,
      text,
      wordCount: text.split(/\s+/).filter(Boolean).length,
    };
  }

  if (nameLower.endsWith(".pdf")) {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await getDocumentProxy(new Uint8Array(arrayBuffer));
    const { text: pagesText, totalPages } = await extractText(pdf, { mergePages: true });
    const text = (typeof pagesText === "string" ? pagesText : "").trim();
    if (!text) {
      throw new Error("No selectable text found in this PDF. Upload a text-based PDF or paste the statutory clauses directly.");
    }
    return {
      fileName: file.name,
      text,
      wordCount: text.split(/\s+/).filter(Boolean).length,
      pageCount: totalPages,
    };
  }

  throw new Error("Unsupported file format. Please upload a PDF, DOCX, or TXT legal document.");
}
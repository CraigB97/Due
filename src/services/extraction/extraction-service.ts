import { extractExpiryFromCertificate } from "./certificate-parser.ts";
import {
  createFailedResult,
  createUnsupportedResult,
} from "./result-factory.ts";
import { extractSslCertificateFromUrl } from "./ssl/ssl-certificate-service.ts";
import { extractExpiryFromText } from "./text-parser.ts";
import type { ExtractionResult } from "./types.ts";

const certificateExtensions = new Set(["pem", "crt", "cer"]);
const pdfExtensions = new Set(["pdf"]);
const imageExtensions = new Set(["png", "jpg", "jpeg", "webp", "heic", "gif"]);

function isFileLike(value: FormDataEntryValue | null): value is File {
  return (
    typeof value === "object" &&
    value !== null &&
    "arrayBuffer" in value &&
    "name" in value
  );
}

function getExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

async function extractFromFile(file: File): Promise<ExtractionResult> {
  const extension = getExtension(file.name);

  if (certificateExtensions.has(extension)) {
    return extractExpiryFromCertificate({
      fileName: file.name,
      contents: await file.arrayBuffer(),
    });
  }

  if (pdfExtensions.has(extension) || file.type === "application/pdf") {
    return createUnsupportedResult({
      assetName: "PDF Document",
      type: "PDF",
      source: file.name,
      sourceKind: "pdf",
      summary:
        "PDF extraction is prepared in the service layer, but OCR and document parsing are not active yet.",
    });
  }

  if (imageExtensions.has(extension) || file.type.startsWith("image/")) {
    return createUnsupportedResult({
      assetName: "Image",
      type: "Image",
      source: file.name,
      sourceKind: "image",
      summary:
        "Image extraction is prepared in the service layer, but OCR is not active yet.",
    });
  }

  return createFailedResult({
    source: file.name || "Uploaded file",
    sourceKind: "unknown",
    summary:
      "Due can currently read text and PEM, CRT, or CER certificates. PDF and image extraction are prepared for later.",
  });
}

export async function extractExpiryFromFormData(
  formData: FormData,
): Promise<ExtractionResult> {
  const mode = String(formData.get("mode") ?? "");

  if (mode === "text") {
    return extractExpiryFromText(String(formData.get("text") ?? ""));
  }

  if (mode === "url") {
    const url = String(formData.get("url") ?? "").trim();
    return extractSslCertificateFromUrl(url);
  }

  if (mode === "upload") {
    const file = formData.get("file");

    if (!isFileLike(file) || file.size === 0) {
      return createFailedResult({
        source: "Uploaded file",
        sourceKind: "unknown",
        summary: "Add a PDF, image, or certificate file to check.",
      });
    }

    return extractFromFile(file);
  }

  return createFailedResult({
    source: "Unknown source",
    sourceKind: "unknown",
    summary:
      "Choose text, URL, or upload before asking Due to extract an expiry.",
  });
}

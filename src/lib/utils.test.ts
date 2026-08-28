import { describe, expect, it } from "vitest";
import {
  ALLOWED_EXTENSIONS,
  formatBytes,
  formatMs,
  formatScore,
  getFileExtension,
  isAllowedExtension,
  isEmptyStatus,
  isErrorStatus,
  MAX_FILE_SIZE_BYTES,
} from "./utils";

describe("getFileExtension", () => {
  it("returns the lowercase extension including the dot", () => {
    expect(getFileExtension("Report.PDF")).toBe(".pdf");
    expect(getFileExtension("notes.txt")).toBe(".txt");
  });

  it("returns empty string when there is no extension", () => {
    expect(getFileExtension("README")).toBe("");
  });
});

describe("isAllowedExtension", () => {
  it("accepts all supported extensions case-insensitively", () => {
    for (const ext of ALLOWED_EXTENSIONS) {
      expect(isAllowedExtension(`file${ext}`)).toBe(true);
    }
    expect(isAllowedExtension("FILE.PDF")).toBe(true);
  });

  it("rejects unsupported extensions", () => {
    expect(isAllowedExtension("file.exe")).toBe(false);
    expect(isAllowedExtension("file")).toBe(false);
  });
});

describe("MAX_FILE_SIZE_BYTES", () => {
  it("equals 20 MB", () => {
    expect(MAX_FILE_SIZE_BYTES).toBe(20 * 1024 * 1024);
  });
});

describe("formatBytes", () => {
  it("formats bytes, KB and MB", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1024)).toContain("KB");
    expect(formatBytes(2 * 1024 * 1024)).toContain("MB");
  });
});

describe("formatScore", () => {
  it("formats to two decimals", () => {
    expect(formatScore(0.6338)).toBe("0.63");
  });
});

describe("formatMs", () => {
  it("renders milliseconds as seconds with one decimal", () => {
    expect(formatMs(2300)).toBe("2.3s");
  });
});

describe("ingest status helpers", () => {
  it("flags error statuses", () => {
    expect(isErrorStatus("error: DocumentParseError")).toBe(true);
    expect(isErrorStatus("ERROR: x")).toBe(true);
    expect(isErrorStatus("ok")).toBe(false);
  });

  it("flags empty statuses", () => {
    expect(isEmptyStatus("empty")).toBe(true);
    expect(isEmptyStatus("ok")).toBe(false);
  });
});

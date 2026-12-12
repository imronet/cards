export interface DropFileLimits {
  accept?: string | undefined;
  maxSizeBytes?: number | undefined;
  maxFiles?: number | undefined;
}

export type DropFileRejectionCode = "INVALID_TYPE" | "FILE_TOO_LARGE" | "TOO_MANY_FILES";

export interface DropFileRejection<T> {
  file: T;
  code: DropFileRejectionCode;
}

/** Count valid files in input order, with type and size errors taking priority. */
export function validateDroppedFiles<T extends { name: string; size: number; type: string }>(
  files: Iterable<T>,
  { accept = "", maxSizeBytes = Infinity, maxFiles = Infinity }: DropFileLimits = {},
): { accepted: T[]; rejected: DropFileRejection<T>[] } {
  const formats = accept.toLowerCase().split(",").map((format) => format.trim()).filter(Boolean);
  const accepted: T[] = [];
  const rejected: DropFileRejection<T>[] = [];
  const capacity = Math.floor(maxFiles);

  for (const file of files) {
    const name = file.name.toLowerCase();
    const type = file.type.toLowerCase();
    const matches = formats.length === 0 || formats.some((format) => {
      if (format.startsWith(".")) {
        return name.endsWith(format);
      }
      return format.endsWith("/*") ? type.startsWith(format.slice(0, -1)) : type === format;
    });

    if (!matches) {
      rejected.push({ file, code: "INVALID_TYPE" });
    } else if (file.size > maxSizeBytes) {
      rejected.push({ file, code: "FILE_TOO_LARGE" });
    } else if (accepted.length >= capacity) {
      rejected.push({ file, code: "TOO_MANY_FILES" });
    } else {
      accepted.push(file);
    }
  }
  return { accepted, rejected };
}

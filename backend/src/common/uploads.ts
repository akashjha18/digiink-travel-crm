import "dotenv/config";
import fs from "fs";
import path from "path";

export const uploadsDirectory = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.resolve(__dirname, "../../uploads");

export function ensureUploadDirectory(...segments: string[]): string {
  const directory = path.resolve(uploadsDirectory, ...segments);
  const relative = path.relative(uploadsDirectory, directory);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Invalid upload directory path");
  }
  fs.mkdirSync(directory, { recursive: true });
  return directory;
}

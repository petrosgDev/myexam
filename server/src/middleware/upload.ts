import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';
import { BadRequest } from '../lib/errors.js';

const uploadDir = process.env.VERCEL
  ? path.join('/tmp', 'sefile-uploads')
  : path.resolve(process.cwd(), env.UPLOAD_DIR);
fs.mkdirSync(uploadDir, { recursive: true });

export const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx', '.pptx', '.txt']);
export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'application/octet-stream', // Some browsers send this for .docx/.pptx; extension is also checked strictly
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

export const documentUpload = multer({
  storage,
  limits: {
    fileSize: Math.max(env.MAX_UPLOAD_SIZE_MB, 50) * 1024 * 1024,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      cb(BadRequest(`Unsupported file type "${ext}". Allowed types: PDF, DOCX, PPTX, TXT.`));
      return;
    }
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(BadRequest(`Unsupported MIME type "${file.mimetype}".`));
      return;
    }
    cb(null, true);
  },
});

export function resolveSafeUploadPath(storedName: string): string {
  const safeName = path.basename(storedName);
  return path.join(uploadDir, safeName);
}

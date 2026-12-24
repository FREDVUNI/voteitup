import { BadRequestException } from '@nestjs/common';

export const ALLOWED_IMAGE_MIME_TYPES = /^image\/(jpeg|png|gif|webp)$/;

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

// Derives the stored file's extension from the already-validated MIME type,
// never from the attacker-controlled original filename.
export function extensionForImageMime(mimetype: string): string {
  const extension = EXTENSION_BY_MIME[mimetype];
  if (!extension) {
    throw new BadRequestException('Only image files are allowed');
  }
  return extension;
}

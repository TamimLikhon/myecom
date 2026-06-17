import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY!,
  },
});

interface R2UploadOptions {
  folder?: string;
  productSlug?: string;
  modelSlug?: string;
  colorName?: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function uploadToR2(
  file: File,
  optionsOrFolder?: R2UploadOptions | string,
): Promise<string> {
  const options: R2UploadOptions =
    typeof optionsOrFolder === 'string'
      ? { folder: optionsOrFolder }
      : optionsOrFolder || {};

  const folder = options.folder || 'uploads';
  const sanitizedName = file.name.replace(/[^\w.-]/g, '-');
  const uniqueId = crypto.randomBytes(8).toString('hex');

  let key: string;
  if (options.productSlug && options.colorName) {
    const parts = [folder, options.productSlug];
    if (options.modelSlug) parts.push(options.modelSlug);
    parts.push(slugify(options.colorName), `${uniqueId}-${sanitizedName}`);
    key = parts.join('/');
  } else {
    key = `${folder}/${uniqueId}-${sanitizedName}`;
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.CLOUDFLARE_R2_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    }),
  );

  return `${process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL}/${key}`;
}

export async function uploadMultipleToR2(
  files: File[],
  options?: R2UploadOptions,
): Promise<string[]> {
  return Promise.all(files.map((f) => uploadToR2(f, options)));
}

import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import path from 'path';
import { randomBytes } from 'crypto';

const R2_ACCOUNT_ID = process.env.CLOUDFLARE_R2_ACCOUNT_ID;
const R2_BUCKET = process.env.CLOUDFLARE_R2_BUCKET;
const R2_ACCESS_KEY_ID = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY;
const R2_PUBLIC_URL = process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL;

const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

async function uploadFile(file, folder = 'uploads') {
  const sanitizedName = file.originalname.replace(/[^\w.-]/g, '-');
  const uniqueId = randomBytes(8).toString('hex');
  const key = `${folder}/${uniqueId}-${sanitizedName}`;

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype,
  });

  await s3Client.send(command);

  return `${R2_PUBLIC_URL}/${key}`;
}

export default { uploadFile };

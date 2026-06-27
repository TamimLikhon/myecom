import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import multer from 'multer';

export const upload = multer({ storage: multer.memoryStorage() });

const s3 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.CLOUDFLARE_R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY,
  },
});

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export async function uploadFile(req, res) {
  try {
    if (!req.file) {
      console.error('[upload] req.file is undefined — multer did not process the file');
      console.error('[upload] req.body:', req.body);
      console.error('[upload] req.headers["content-type"]:', req.headers['content-type']);
      return res.status(400).json({ success: false, message: 'No file provided' });
    }

    console.log('[upload] Processing file:', req.file.originalname, req.file.mimetype, req.file.size, 'bytes');

    const folder = req.body.folder || 'uploads';
    const sanitizedName = req.file.originalname.replace(/[^\w.-]/g, '-');
    const uniqueId = crypto.randomBytes(8).toString('hex');
    const key = `${folder}/${uniqueId}-${sanitizedName}`;

    console.log('[upload] Uploading to R2 bucket:', process.env.CLOUDFLARE_R2_BUCKET, 'key:', key);

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.CLOUDFLARE_R2_BUCKET,
        Key: key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      }),
    );

    const url = `${process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL}/${key}`;
    console.log('[upload] Success, URL:', url);
    res.status(200).json({ success: true, data: { url } });
  } catch (error) {
    console.error('[upload] FAILED —', error.name, ':', error.message);
    if (error.Code) console.error('[upload] AWS error code:', error.Code);
    if (error.$metadata) console.error('[upload] AWS metadata:', error.$metadata);
    res.status(500).json({ success: false, message: error.message || 'File upload failed' });
  }
}


import { uploadToR2 } from '@/lib/cloudflareUploader';

interface ColorSection {
  id: string;
  color: string;
  existingUrls: string[];
  newFiles: File[];
}

export async function processColorImages(
  sections: ColorSection[],
  productSlug: string,
  modelSlug: string,
  baseFolder: string = 'inventory',
): Promise<{ color: string; urls: string[] }[]> {
  const result: { color: string; urls: string[] }[] = [];

  for (const section of sections) {
    const color = section.color.trim();
    if (!color) continue;

    const newUrls =
      section.newFiles.length > 0
        ? await Promise.all(
            section.newFiles.map((file) =>
              uploadToR2(file, {
                folder: baseFolder,
                productSlug,
                modelSlug: modelSlug || undefined,
                colorName: color,
              }),
            ),
          )
        : [];

    result.push({
      color,
      urls: [...section.existingUrls, ...newUrls],
    });
  }

  return result;
}

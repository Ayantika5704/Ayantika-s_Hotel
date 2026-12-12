import ImageKit from 'imagekit';
import { env } from '../configs/env.js';

let imageKitClient = null;

const hasImageKitConfig = () =>
  Boolean(env.imageKit.publicKey && env.imageKit.privateKey && env.imageKit.urlEndpoint);

function getImageKitClient() {
  if (!hasImageKitConfig()) return null;
  if (!imageKitClient) {
    imageKitClient = new ImageKit({
      publicKey: env.imageKit.publicKey,
      privateKey: env.imageKit.privateKey,
      urlEndpoint: env.imageKit.urlEndpoint,
    });
  }
  return imageKitClient;
}

/**
 * Uploads a multer file buffer to ImageKit if configured; otherwise converts
 * the file buffer into a self-contained base64 Data URL for zero-config demos.
 */
export async function uploadMediaFile(file, folder = 'hart-and-olive') {
  if (!file || !file.buffer) {
    return null;
  }

  const client = getImageKitClient();
  if (client) {
    try {
      const response = await client.upload({
        file: file.buffer.toString('base64'),
        fileName: file.originalname || `upload-${Date.now()}.jpg`,
        folder,
      });
      return {
        url: response.url,
        fileId: response.fileId || '',
      };
    } catch (err) {
      console.warn('[media] ImageKit upload failed, falling back to data URL:', err.message);
    }
  }

  const mimeType = file.mimetype || 'image/jpeg';
  const base64 = file.buffer.toString('base64');
  return {
    url: `data:${mimeType};base64,${base64}`,
    fileId: `local-${Date.now()}`,
  };
}

export async function deleteMediaFile(fileId) {
  if (!fileId || fileId.startsWith('local-') || fileId.startsWith('seed-')) {
    return;
  }
  const client = getImageKitClient();
  if (!client) return;
  try {
    await client.deleteFile(fileId);
  } catch (err) {
    console.warn('[media] Failed to delete ImageKit file:', err.message);
  }
}

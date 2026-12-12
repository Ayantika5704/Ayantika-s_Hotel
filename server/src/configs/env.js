import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT) || 8000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  mongodbUri: process.env.MONGODB_URI?.trim() || '',
  dbName: process.env.DB_NAME?.trim() || 'saffron_and_olive',
  accessTokenSecret:
    process.env.ACCESS_TOKEN_SECRET?.trim() || 'hart-olive-dev-access-secret',
  accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY?.trim() || '7d',
  refreshTokenSecret:
    process.env.REFRESH_TOKEN_SECRET?.trim() || 'hart-olive-dev-refresh-secret',
  refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY?.trim() || '30d',
  imageKit: {
    publicKey: process.env.IMAGEKIT_PUBLIC_KEY?.trim() || '',
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY?.trim() || '',
    urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT?.trim() || '',
  },
  isProduction: process.env.NODE_ENV === 'production',
};

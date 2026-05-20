import { v2 as cloudinary } from 'cloudinary';
import { getConfig } from './config.js';

let isCloudinaryInitialized = false;

export function initCloudinary(): void {
  if (isCloudinaryInitialized) return;

  const config = getConfig();

  if (!config.cloudinary.enabled) {
    console.warn('⚠️  Cloudinary is not configured. Upload features will be disabled.');
  } else {
    cloudinary.config({
      cloud_name: config.cloudinary.cloudName,
      api_key: config.cloudinary.apiKey,
      api_secret: config.cloudinary.apiSecret,
    });
  }

  isCloudinaryInitialized = true;
}

export default cloudinary;

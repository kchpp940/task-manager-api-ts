import CloudinaryStorage from 'multer-storage-cloudinary';
import cloudinary from '../config/cloudinary.js';
import multer from 'multer';
import type { Request, Response, NextFunction } from 'express';
import { getConfig } from '../config/config.js';

const config = getConfig();
import { ApiError } from '../utils/ApiError.js';

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req: Request) => ({
    folder: `profiles/${req.user?.id}`,
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 500, height: 500, crop: 'fill' }],
  }),
});

const multerUpload = multer({ storage });

export const uploadProfile = (req: Request, res: Response, next: NextFunction) => {
  if (!config.cloudinary.enabled) {
    throw ApiError.notImplemented('File upload is not available. Cloudinary is not configured.');
  }
  multerUpload.single('image')(req, res, next);
};

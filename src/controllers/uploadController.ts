import { Request, Response } from 'express';

export const uploadImage = async (req: Request, res: Response) => {
  try {
    // In a real app, you would use multer and upload to Cloudinary/S3
    // For this demo, we'll return a random picsum URL to simulate an upload
    const randomId = Math.floor(Math.random() * 1000);
    const imageUrl = `https://picsum.photos/seed/${randomId}/800/600`;
    
    res.status(201).json({
      url: imageUrl,
      message: 'Image uploaded successfully (Mock)'
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

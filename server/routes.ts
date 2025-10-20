import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const IMAGES_JSON_PATH = join(process.cwd(), 'public', 'images.json');

interface ImageMetadata {
  filename: string;
  folder: string;
  description: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all image metadata
  app.get('/api/images', (req, res) => {
    try {
      const data = readFileSync(IMAGES_JSON_PATH, 'utf-8');
      const images: ImageMetadata[] = JSON.parse(data);
      res.json(images);
    } catch (error) {
      res.status(500).json({ message: 'Failed to read images metadata' });
    }
  });

  // Get metadata for a specific image by filename
  app.get('/api/images/:filename', (req, res) => {
    try {
      const data = readFileSync(IMAGES_JSON_PATH, 'utf-8');
      const images: ImageMetadata[] = JSON.parse(data);
      const image = images.find(img => img.filename === req.params.filename);
      
      if (!image) {
        return res.status(404).json({ message: 'Image not found' });
      }
      
      res.json(image);
    } catch (error) {
      res.status(500).json({ message: 'Failed to read images metadata' });
    }
  });

  // Update description for a specific image
  app.patch('/api/images/:filename', (req, res) => {
    try {
      const { description } = req.body;
      
      if (typeof description !== 'string') {
        return res.status(400).json({ message: 'Description must be a string' });
      }

      const data = readFileSync(IMAGES_JSON_PATH, 'utf-8');
      const images: ImageMetadata[] = JSON.parse(data);
      const imageIndex = images.findIndex(img => img.filename === req.params.filename);
      
      if (imageIndex === -1) {
        return res.status(404).json({ message: 'Image not found' });
      }
      
      images[imageIndex].description = description;
      writeFileSync(IMAGES_JSON_PATH, JSON.stringify(images, null, 2));
      
      res.json(images[imageIndex]);
    } catch (error) {
      res.status(500).json({ message: 'Failed to update image description' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

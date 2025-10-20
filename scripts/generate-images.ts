import sharp from 'sharp';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const IMAGE_SIZE = 300;

async function generateImages() {
  // Create directories
  const publicDir = join(process.cwd(), 'public');
  const melanomaDir = join(publicDir, 'melanoma');
  const nonMelanomaDir = join(publicDir, 'non-melanoma');
  
  mkdirSync(melanomaDir, { recursive: true });
  mkdirSync(nonMelanomaDir, { recursive: true });

  const metadata: Array<{ filename: string; folder: string; description: string }> = [];

  // Generate 20 blue images for non-melanoma
  console.log('Generating non-melanoma images...');
  for (let i = 1; i <= 20; i++) {
    const filename = `blue${i}.jpg`;
    const filepath = join(nonMelanomaDir, filename);
    
    await sharp({
      create: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
        channels: 3,
        background: { r: 0, g: 0, b: 255 }
      }
    })
    .jpeg()
    .toFile(filepath);
    
    metadata.push({
      filename,
      folder: 'non-melanoma',
      description: ''
    });
  }

  // Generate 50 red images for melanoma
  console.log('Generating melanoma images...');
  for (let i = 1; i <= 50; i++) {
    const filename = `red${i}.jpg`;
    const filepath = join(melanomaDir, filename);
    
    await sharp({
      create: {
        width: IMAGE_SIZE,
        height: IMAGE_SIZE,
        channels: 3,
        background: { r: 255, g: 0, b: 0 }
      }
    })
    .jpeg()
    .toFile(filepath);
    
    metadata.push({
      filename,
      folder: 'melanoma',
      description: ''
    });
  }

  // Write metadata JSON file
  const metadataPath = join(publicDir, 'images.json');
  writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
  
  console.log('Image generation complete!');
  console.log(`Generated 20 non-melanoma images and 50 melanoma images`);
  console.log(`Metadata saved to ${metadataPath}`);
}

generateImages().catch(console.error);

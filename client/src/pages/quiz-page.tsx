import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import ImageZoomModal from '@/components/ImageZoomModal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ImageMetadata {
  filename: string;
  folder: string;
  description: string;
}

interface ImagePair {
  left: ImageMetadata;
  right: ImageMetadata;
  melanomaPosition: 'left' | 'right';
}

export default function QuizPage() {
  const [metadata, setMetadata] = useState<ImageMetadata[]>([]);
  const [currentPair, setCurrentPair] = useState<ImagePair | null>(null);
  const [selectedImage, setSelectedImage] = useState<'left' | 'right' | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [batchNumber, setBatchNumber] = useState('1');

  // Load metadata on mount
  useEffect(() => {
    fetch('/images.json')
      .then(res => res.json())
      .then(data => {
        setMetadata(data);
        generateNewPair(data, batchNumber);
      })
      .catch(err => console.error('Failed to load metadata:', err));
  }, []);

  // Regenerate pair when batch changes
  useEffect(() => {
    if (metadata.length > 0) {
      generateNewPair(metadata, batchNumber);
    }
  }, [batchNumber]);

  const getImagesForBatch = (data: ImageMetadata[], batch: string) => {
    const batchNum = parseInt(batch);
    const startIndex = (batchNum - 1) * 5 + 1;
    const endIndex = batchNum * 5;

    const melanomaImages = data.filter(img => {
      if (img.folder !== 'melanoma') return false;
      const num = parseInt(img.filename.replace('red', '').replace('.jpg', ''));
      return num >= startIndex && num <= endIndex;
    });

    const nonMelanomaImages = data.filter(img => {
      if (img.folder !== 'non-melanoma') return false;
      const num = parseInt(img.filename.replace('blue', '').replace('.jpg', ''));
      return num >= startIndex && num <= endIndex;
    });

    return { melanomaImages, nonMelanomaImages };
  };

  const generateNewPair = (data: ImageMetadata[] = metadata, batch: string = batchNumber) => {
    if (data.length === 0) return;

    const { melanomaImages, nonMelanomaImages } = getImagesForBatch(data, batch);

    if (melanomaImages.length === 0 || nonMelanomaImages.length === 0) return;

    const melanoma = melanomaImages[Math.floor(Math.random() * melanomaImages.length)];
    const nonMelanoma = nonMelanomaImages[Math.floor(Math.random() * nonMelanomaImages.length)];

    // Randomly position melanoma on left or right
    const melanomaPosition: 'left' | 'right' = Math.random() > 0.5 ? 'left' : 'right';

    setCurrentPair({
      left: melanomaPosition === 'left' ? melanoma : nonMelanoma,
      right: melanomaPosition === 'right' ? melanoma : nonMelanoma,
      melanomaPosition
    });
    setSelectedImage(null);
  };

  const handleSelect = (position: 'left' | 'right') => {
    if (selectedImage) return; // Already selected
    setSelectedImage(position);
  };

  const handleNext = () => {
    generateNewPair();
  };

  const isCorrect = (position: 'left' | 'right') => {
    if (!selectedImage || !currentPair) return null;
    return position === currentPair.melanomaPosition;
  };

  const getButtonText = (position: 'left' | 'right') => {
    if (selectedImage !== position) return 'Select as melanoma';
    if (isCorrect(position)) return 'Correct!';
    return 'Incorrect';
  };

  const getButtonClass = (position: 'left' | 'right') => {
    if (selectedImage !== position) {
      return 'bg-gray-400 hover:bg-gray-500 text-white';
    }
    if (isCorrect(position)) {
      return 'bg-green-500 text-white';
    }
    return 'bg-red-500 text-white';
  };

  if (!currentPair) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Loading quiz...</p>
      </div>
    );
  }

  const leftImageUrl = `/${currentPair.left.folder}/${currentPair.left.filename}`;
  const rightImageUrl = `/${currentPair.right.folder}/${currentPair.right.filename}`;

  return (
    <div className="min-h-screen bg-background p-4 flex items-center justify-center">
      <Card className="w-full max-w-2xl p-6 space-y-6 shadow-lg rounded-2xl">
        <div className="space-y-2">
          <h1 className="text-2xl font-semibold text-center text-foreground">
            Melanoma Identification Quiz
          </h1>
          <p className="text-sm text-muted-foreground text-center">
            Tap an image to enlarge and use pinch-to-zoom
          </p>
        </div>

        {/* Dropdown for batch selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Select Image Batch
          </label>
          <Select value={batchNumber} onValueChange={setBatchNumber}>
            <SelectTrigger 
              className="w-full h-12 border-2 border-primary"
              data-testid="select-batch-number"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[1, 2, 3, 4].map(num => (
                <SelectItem key={num} value={String(num)}>
                  Batch {num} (Images {(num - 1) * 5 + 1}-{num * 5})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Image Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Left Image */}
          <div className="space-y-3">
            <Card 
              className="p-2 cursor-pointer hover-elevate active-elevate-2"
              onClick={() => setZoomedImage(leftImageUrl)}
              data-testid="card-image-left"
            >
              <img
                src={leftImageUrl}
                alt="Sample A"
                className="w-full aspect-square object-cover rounded-lg"
              />
            </Card>
            <Button
              onClick={() => handleSelect('left')}
              disabled={!!selectedImage}
              className={`w-full h-12 rounded-lg font-medium transition-colors ${getButtonClass('left')}`}
              data-testid="button-select-left"
            >
              {getButtonText('left')}
            </Button>
          </div>

          {/* Right Image */}
          <div className="space-y-3">
            <Card 
              className="p-2 cursor-pointer hover-elevate active-elevate-2"
              onClick={() => setZoomedImage(rightImageUrl)}
              data-testid="card-image-right"
            >
              <img
                src={rightImageUrl}
                alt="Sample B"
                className="w-full aspect-square object-cover rounded-lg"
              />
            </Card>
            <Button
              onClick={() => handleSelect('right')}
              disabled={!!selectedImage}
              className={`w-full h-12 rounded-lg font-medium transition-colors ${getButtonClass('right')}`}
              data-testid="button-select-right"
            >
              {getButtonText('right')}
            </Button>
          </div>
        </div>

        {/* Next Button */}
        <div className="pt-2">
          <Button
            onClick={handleNext}
            className="w-full max-w-md mx-auto block h-14 rounded-xl bg-primary hover:bg-primary text-primary-foreground font-medium"
            data-testid="button-next"
          >
            Next
          </Button>
        </div>

        {/* Admin Link */}
        <div className="flex justify-center pt-4">
          <Button
            variant="outline"
            onClick={() => window.location.href = '/admin'}
            data-testid="button-to-admin"
          >
            Edit Image Descriptions
          </Button>
        </div>
      </Card>

      {/* Zoom Modal */}
      <ImageZoomModal
        imageUrl={zoomedImage || ''}
        isOpen={!!zoomedImage}
        onClose={() => setZoomedImage(null)}
      />
    </div>
  );
}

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
  const [questionsCount, setQuestionsCount] = useState('10');

  // Load metadata on mount
  useEffect(() => {
    fetch('/images.json')
      .then(res => res.json())
      .then(data => {
        setMetadata(data);
        generateNewPair(data);
      })
      .catch(err => console.error('Failed to load metadata:', err));
  }, []);

  const generateNewPair = (data: ImageMetadata[] = metadata) => {
    if (data.length === 0) return;

    const melanomaImages = data.filter(img => img.folder === 'melanoma');
    const nonMelanomaImages = data.filter(img => img.folder === 'non-melanoma');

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

        {/* Dropdown for question count */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">
            Number of Questions
          </label>
          <Select value={questionsCount} onValueChange={setQuestionsCount}>
            <SelectTrigger 
              className="w-full h-12 border-2 border-primary"
              data-testid="select-question-count"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 20 }, (_, i) => i + 1).map(num => (
                <SelectItem key={num} value={String(num)}>
                  {num}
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

import { useState } from 'react';
import ImageZoomModal from '../ImageZoomModal';
import { Button } from '@/components/ui/button';

export default function ImageZoomModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="p-6">
      <Button onClick={() => setIsOpen(true)}>
        Open Image Zoom Modal
      </Button>
      <ImageZoomModal
        imageUrl="/melanoma/red1.jpg"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
}

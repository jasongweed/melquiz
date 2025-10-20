import { X } from 'lucide-react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';

interface ImageZoomModalProps {
  imageUrl: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ImageZoomModal({ imageUrl, isOpen, onClose }: ImageZoomModalProps) {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
      onClick={onClose}
      data-testid="modal-image-zoom"
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2 text-white hover-elevate active-elevate-2 rounded-lg bg-black/50"
        data-testid="button-close-modal"
      >
        <X className="w-6 h-6" />
      </button>
      
      <TransformWrapper
        initialScale={1}
        minScale={1}
        maxScale={4}
        centerOnInit
      >
        <TransformComponent
          wrapperClass="w-full h-full flex items-center justify-center"
          contentClass="max-w-full max-h-full"
        >
          <img
            src={imageUrl}
            alt="Zoomed medical sample"
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
}

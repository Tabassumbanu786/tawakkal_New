import { useState, useEffect } from 'react';
import { use360Viewer } from '@/hooks/use360Viewer';
import { preloadImagesProgressive } from '@/utils/imagePreloader';
import { Button } from '@/components/ui/button';
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react';

interface Product360ViewerProps {
  images: Array<{ image_url: string; frame_number?: number }>;
  autoRotate?: boolean;
}

export const Product360Viewer = ({ 
  images, 
  autoRotate = true 
}: Product360ViewerProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [zoom, setZoom] = useState(1);
  
  // Sort images by frame number or use order
  const sortedImages = [...images].sort((a, b) => {
    if (a.frame_number !== undefined && b.frame_number !== undefined) {
      return a.frame_number - b.frame_number;
    }
    return 0;
  });

  const imageUrls = sortedImages.map((img) => img.image_url);
  const totalFrames = imageUrls.length;

  const {
    currentFrame,
    isDragging,
    isAutoRotating,
    containerRef,
    handlers,
    resetView,
  } = use360Viewer({
    totalFrames,
    autoRotate,
    autoRotateDuration: 3000,
  });

  // Preload images
  useEffect(() => {
    const loadImages = async () => {
      setIsLoading(true);
      await preloadImagesProgressive(imageUrls, (loaded, total) => {
        setLoadProgress((loaded / total) * 100);
      });
      setIsLoading(false);
    };

    if (imageUrls.length > 0) {
      loadImages();
    }
  }, [imageUrls]);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.25, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.25, 1));
  };

  const handleReset = () => {
    setZoom(1);
    resetView();
  };

  if (totalFrames === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-muted rounded-lg">
        <p className="text-muted-foreground">No 360° images available</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm rounded-lg">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-foreground font-medium">Loading 360° View...</p>
          <p className="text-sm text-muted-foreground mt-2">
            {Math.round(loadProgress)}%
          </p>
        </div>
      )}

      {/* Main Viewer */}
      <div
        ref={containerRef}
        className={`relative aspect-square bg-muted rounded-lg overflow-hidden ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        {...handlers}
      >
        {/* Current Frame Image */}
        <img
          src={imageUrls[currentFrame]}
          alt={`360° view frame ${currentFrame + 1}`}
          className="w-full h-full object-contain transition-transform duration-200"
          style={{ transform: `scale(${zoom})` }}
          draggable={false}
        />

        {/* Auto-rotate Indicator */}
        {isAutoRotating && !isLoading && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full">
            <p className="text-sm text-foreground flex items-center gap-2">
              <RotateCw className="w-4 h-4 animate-spin" />
              Auto-rotating...
            </p>
          </div>
        )}

        {/* Drag Hint */}
        {!isDragging && !isAutoRotating && !isLoading && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-background/80 backdrop-blur-sm px-4 py-2 rounded-full">
            <p className="text-sm text-muted-foreground">
              ← Drag to rotate →
            </p>
          </div>
        )}

        {/* Frame Counter */}
        <div className="absolute top-4 right-4 bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full">
          <p className="text-xs text-foreground">
            {currentFrame + 1} / {totalFrames}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-2 mt-4">
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomOut}
          disabled={zoom <= 1}
          aria-label="Zoom out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleReset}
          aria-label="Reset view"
        >
          <RotateCw className="w-4 h-4 mr-2" />
          Reset
        </Button>
        
        <Button
          variant="outline"
          size="sm"
          onClick={handleZoomIn}
          disabled={zoom >= 3}
          aria-label="Zoom in"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
      </div>

      {/* Instructions */}
      <p className="text-center text-sm text-muted-foreground mt-4">
        💡 Drag left or right to rotate • Scroll to zoom • Works on mobile too!
      </p>
    </div>
  );
};

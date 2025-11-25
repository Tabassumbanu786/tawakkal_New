import { useState, useRef, useCallback, useEffect } from 'react';

interface Use360ViewerProps {
  totalFrames: number;
  autoRotate?: boolean;
  autoRotateDuration?: number;
}

export const use360Viewer = ({
  totalFrames,
  autoRotate = true,
  autoRotateDuration = 3000,
}: Use360ViewerProps) => {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(autoRotate);
  
  const dragStartX = useRef(0);
  const lastDragX = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const autoRotateInterval = useRef<NodeJS.Timeout | null>(null);

  // Auto-rotate on mount
  useEffect(() => {
    if (isAutoRotating) {
      autoRotateInterval.current = setInterval(() => {
        setCurrentFrame((prev) => (prev + 1) % totalFrames);
      }, autoRotateDuration / totalFrames);

      // Stop auto-rotate after duration
      setTimeout(() => {
        setIsAutoRotating(false);
        if (autoRotateInterval.current) {
          clearInterval(autoRotateInterval.current);
        }
      }, autoRotateDuration);
    }

    return () => {
      if (autoRotateInterval.current) {
        clearInterval(autoRotateInterval.current);
      }
    };
  }, [isAutoRotating, totalFrames, autoRotateDuration]);

  const calculateFrame = useCallback(
    (deltaX: number) => {
      const sensitivity = 2; // Pixels per frame
      const frameDelta = Math.floor(deltaX / sensitivity);
      const newFrame = (currentFrame + frameDelta + totalFrames) % totalFrames;
      return newFrame;
    },
    [currentFrame, totalFrames]
  );

  const handleDragStart = useCallback((clientX: number) => {
    setIsDragging(true);
    setIsAutoRotating(false);
    if (autoRotateInterval.current) {
      clearInterval(autoRotateInterval.current);
    }
    dragStartX.current = clientX;
    lastDragX.current = clientX;
  }, []);

  const handleDragMove = useCallback(
    (clientX: number) => {
      if (!isDragging) return;

      const deltaX = clientX - lastDragX.current;
      const newFrame = calculateFrame(-deltaX);
      
      setCurrentFrame(newFrame);
      lastDragX.current = clientX;
    },
    [isDragging, calculateFrame]
  );

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Mouse events
  const onMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      handleDragStart(e.clientX);
    },
    [handleDragStart]
  );

  const onMouseMove = useCallback(
    (e: React.MouseEvent) => {
      handleDragMove(e.clientX);
    },
    [handleDragMove]
  );

  const onMouseUp = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  // Touch events
  const onTouchStart = useCallback(
    (e: React.TouchEvent) => {
      handleDragStart(e.touches[0].clientX);
    },
    [handleDragStart]
  );

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      handleDragMove(e.touches[0].clientX);
    },
    [handleDragMove]
  );

  const onTouchEnd = useCallback(() => {
    handleDragEnd();
  }, [handleDragEnd]);

  // Global mouse up listener
  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseUp = () => {
        setIsDragging(false);
      };

      window.addEventListener('mouseup', handleGlobalMouseUp);
      return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
    }
  }, [isDragging]);

  const resetView = useCallback(() => {
    setCurrentFrame(0);
  }, []);

  return {
    currentFrame,
    isDragging,
    isAutoRotating,
    containerRef,
    handlers: {
      onMouseDown,
      onMouseMove,
      onMouseUp,
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
    resetView,
  };
};

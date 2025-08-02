
import { useEffect, useRef } from 'react';
import type { Direction } from '../types';

const MIN_SWIPE_DISTANCE = 50; // Minimum distance in pixels for a swipe to be registered.

/**
 * Custom hook to detect swipe gestures on a given element.
 * @param onSwipe - A callback function that is triggered with the swipe direction.
 * @returns A ref to be attached to the target DOM element.
 */
export const useSwipe = (onSwipe: (direction: Direction) => void) => {
  const touchStartPos = useRef({ x: 0, y: 0 });
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const handleTouchStart = (e: TouchEvent) => {
      // Store the initial touch position.
      touchStartPos.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartPos.current.x === 0 && touchStartPos.current.y === 0) return;

      const touchEndPos = {
        x: e.changedTouches[0].clientX,
        y: e.changedTouches[0].clientY,
      };

      // Calculate the difference in x and y coordinates.
      const dx = touchEndPos.x - touchStartPos.current.x;
      const dy = touchEndPos.y - touchStartPos.current.y;
      
      // Determine the dominant axis of the swipe.
      if (Math.abs(dx) > Math.abs(dy)) {
        // Horizontal swipe
        if (Math.abs(dx) > MIN_SWIPE_DISTANCE) {
          onSwipe(dx > 0 ? 'right' : 'left');
        }
      } else {
        // Vertical swipe
        if (Math.abs(dy) > MIN_SWIPE_DISTANCE) {
          onSwipe(dy > 0 ? 'down' : 'up');
        }
      }

      // Reset start position
      touchStartPos.current = { x: 0, y: 0 };
    };

    element.addEventListener('touchstart', handleTouchStart);
    element.addEventListener('touchend', handleTouchEnd);

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchend', handleTouchEnd);
    };
  }, [onSwipe]);

  return elementRef;
};

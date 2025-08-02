import { useCallback } from 'react';

// Defines the vibration pattern for hitting a wall.
// Format: [vibrate_duration, pause_duration, vibrate_duration, ...]
const WALL_HIT_PATTERN = [100, 50, 100];

/**
 * Custom hook for providing haptic feedback.
 * This abstracts the browser's `navigator.vibrate` API.
 * @returns {object} An object containing the `vibrateWallHit` function.
 */
export const useVibration = () => {
  /**
   * Triggers a predefined vibration pattern if vibration is enabled.
   * Checks if the Vibration API is supported by the browser before attempting to vibrate.
   */
  const vibrateWallHit = useCallback((isEnabled: boolean) => {
    if (isEnabled && 'vibrate' in navigator) {
      try {
        navigator.vibrate(WALL_HIT_PATTERN);
      } catch (e) {
        console.error("Vibration failed:", e);
      }
    }
  }, []);

  return { vibrateWallHit };
};

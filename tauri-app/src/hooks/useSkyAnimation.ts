import { useMemo } from 'react';
import { useTimerStore } from '../stores/timer';
import {
  getSkyColorsForProgress,
  getCelestialPosition,
  getCelestialEmoji,
  getStarOpacity,
  getTimePeriod,
} from '../utils/skyColors';

export function useSkyAnimation() {
  const { status, elapsedSeconds, totalSeconds } = useTimerStore();

  const progress = useMemo(() => {
    if (totalSeconds === 0) return 0;
    return Math.min(elapsedSeconds / totalSeconds, 1);
  }, [elapsedSeconds, totalSeconds]);

  const skyColors = useMemo(
    () => getSkyColorsForProgress(progress),
    [progress]
  );

  const celestialPosition = useMemo(
    () => getCelestialPosition(progress),
    [progress]
  );

  const celestialEmoji = useMemo(
    () => getCelestialEmoji(progress),
    [progress]
  );

  const starOpacity = useMemo(
    () => getStarOpacity(progress),
    [progress]
  );

  const timePeriod = useMemo(
    () => getTimePeriod(progress),
    [progress]
  );

  // Generate star positions
  const stars = useMemo(() => {
    const positions: { x: number; y: number; size: number; opacity: number }[] = [];
    for (let i = 0; i < 50; i++) {
      positions.push({
        x: Math.random() * 100,
        y: Math.random() * 60, // Only in upper 60% of screen
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.5,
      });
    }
    return positions;
  }, []);

  // Generate cloud positions
  const clouds = useMemo(() => {
    const positions: { x: number; y: number; size: number; speed: number }[] = [];
    for (let i = 0; i < 5; i++) {
      positions.push({
        x: Math.random() * 100,
        y: Math.random() * 40 + 10,
        size: Math.random() * 20 + 30,
        speed: Math.random() * 0.02 + 0.01,
      });
    }
    return positions;
  }, []);

  return {
    progress,
    skyColors,
    celestialPosition,
    celestialEmoji,
    starOpacity,
    timePeriod,
    stars,
    clouds,
    isRunning: status === 'running',
  };
}

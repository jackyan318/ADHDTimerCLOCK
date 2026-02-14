// Sky color definitions for day/night cycle

export const skyColors = {
  dawn: [
    'rgba(255, 127, 80, 1)',   // Coral
    'rgba(255, 165, 0, 1)',    // Orange
    'rgba(135, 206, 235, 1)',  // Sky blue
  ],
  day: [
    'rgba(135, 206, 235, 1)',  // Sky blue
    'rgba(100, 180, 255, 1)',  // Light blue
    'rgba(70, 160, 255, 1)',   // Azure
  ],
  dusk: [
    'rgba(255, 140, 0, 1)',    // Dark orange
    'rgba(255, 69, 0, 1)',     // Red orange
    'rgba(75, 0, 130, 1)',     // Indigo
    'rgba(25, 25, 112, 1)',    // Midnight blue
  ],
  night: [
    'rgba(25, 25, 112, 1)',    // Midnight blue
    'rgba(15, 15, 50, 1)',     // Dark blue
    'rgba(10, 10, 30, 1)',     // Very dark blue
  ],
};

// Get sky colors based on timer progress (0-1)
export function getSkyColorsForProgress(progress: number): string[] {
  if (progress < 0.25) {
    return skyColors.dawn;
  } else if (progress < 0.5) {
    return skyColors.day;
  } else if (progress < 0.75) {
    return skyColors.dusk;
  } else {
    return skyColors.night;
  }
}

// Get time period for timer progress
export function getTimePeriod(progress: number): 'dawn' | 'day' | 'dusk' | 'night' {
  if (progress < 0.25) return 'dawn';
  if (progress < 0.5) return 'day';
  if (progress < 0.75) return 'dusk';
  return 'night';
}

// Get celestial body position (sun/moon)
export function getCelestialPosition(progress: number) {
  // Arc trajectory from bottom-left to bottom-right
  // Y is parabolic (higher in middle)
  // X is linear

  const x = progress;
  const y = Math.sin(progress * Math.PI) * 0.7; // Max height at 70% of screen

  return { x, y };
}

// Get current celestial body emoji
export function getCelestialEmoji(progress: number): string {
  if (progress < 0.5) return '☀️'; // Sun
  return '🌙'; // Moon
}

// Get star opacity based on time of day
export function getStarOpacity(progress: number): number {
  if (progress < 0.3) return 0; // Day - no stars
  if (progress < 0.5) return (progress - 0.3) * 2.5; // Fade in during dusk
  if (progress < 0.8) return 1; // Full stars at night
  return Math.max(0, 1 - (progress - 0.8) * 5); // Fade out during dawn
}

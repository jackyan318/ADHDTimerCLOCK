import { useEffect, useRef } from 'react';
import { useTimerStore } from '../stores/timer';
import { getAudioGenerator, AudioGenerator } from '../utils/audioGenerator';

export function useSoundEffects() {
  const audioRef = useRef<AudioGenerator | null>(null);
  const intervalRef = useRef<number | null>(null);
  const lastIntervalRef = useRef<number>(0);
  const ambientRef = useRef<boolean>(false);

  const { status, elapsedSeconds, totalSeconds } = useTimerStore();

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = getAudioGenerator();
    }
  }, []);

  // Handle ambient sounds based on time period
  useEffect(() => {
    if (status === 'running' && elapsedSeconds > 0 && totalSeconds > 0) {
      const progress = elapsedSeconds / totalSeconds;

      // Check if we should play ambient sounds
      if (!ambientRef.current) {
        // Start ambient drone
        audioRef.current?.playAmbientDrone(110, 0.1);
        ambientRef.current = true;
      }

      // Play environment sounds based on progress
      const currentInterval = Math.floor(elapsedSeconds / 60); // Every minute

      if (currentInterval > lastIntervalRef.current) {
        lastIntervalRef.current = currentInterval;

        // Play bird sounds during day
        if (progress < 0.5 && progress > 0.1) {
          // Random bird chirps
          if (Math.random() > 0.7) {
            audioRef.current?.playBirdChirp();
          }
        }

        // Play cricket sounds during night
        if (progress > 0.75) {
          if (Math.random() > 0.6) {
            audioRef.current?.playCricket();
          }
        }

        // Check for 15-minute intervals
        const minutes15Intervals = Math.floor(elapsedSeconds / 900); // 900 seconds = 15 minutes
        const prev15MinIntervals = Math.floor((elapsedSeconds - 60) / 900);

        if (minutes15Intervals > prev15MinIntervals && minutes15Intervals > 0) {
          audioRef.current?.playIntervalReminder();
        }
      }
    } else {
      // Stop ambient sounds when not running
      if (ambientRef.current) {
        audioRef.current?.fadeOutAmbient(0.5);
        ambientRef.current = false;
      }
    }
  }, [status, elapsedSeconds, totalSeconds]);

  // Play completion sound when timer completes
  useEffect(() => {
    if (status === 'completed') {
      audioRef.current?.fadeOutAmbient(0.5);
      setTimeout(() => {
        audioRef.current?.playCompletionSound();
      }, 500);
    }
  }, [status]);

  // Play wither sound when abandoned
  useEffect(() => {
    if (status === 'abandoned') {
      audioRef.current?.fadeOutAmbient(0.3);
      setTimeout(() => {
        audioRef.current?.playWitherSound();
      }, 300);
    }
  }, [status]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    playCompletion: () => audioRef.current?.playCompletionSound(),
    playWither: () => audioRef.current?.playWitherSound(),
    playReminder: () => audioRef.current?.playIntervalReminder(),
    stopAll: () => audioRef.current?.stopAll(),
  };
}

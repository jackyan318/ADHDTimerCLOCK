import { motion, AnimatePresence } from 'framer-motion';
import { useSkyAnimation } from '../hooks/useSkyAnimation';

export function SkyBackground() {
  const {
    skyColors,
    celestialPosition,
    celestialEmoji,
    starOpacity,
    stars,
    clouds,
    timePeriod,
    progress,
    isRunning,
  } = useSkyAnimation();

  // Get gradient for current time period
  const getGradient = () => {
    const color1 = skyColors[0];
    const color2 = skyColors[Math.floor(skyColors.length / 2)] || skyColors[0];
    const color3 = skyColors[skyColors.length - 1];

    return `linear-gradient(180deg, ${color1} 0%, ${color2} 50%, ${color3} 100%)`;
  };

  // Get period label
  const getPeriodLabel = () => {
    const labels = {
      dawn: '黎明',
      day: '白天',
      dusk: '黄昏',
      night: '夜晚',
    };
    return labels[timePeriod];
  };

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Sky gradient */}
      <motion.div
        className="absolute inset-0"
        style={{ background: getGradient() }}
        animate={{
          background: [
            getGradient(),
          ],
        }}
        transition={{
          duration: isRunning ? 2 : 0.5,
          ease: 'linear',
        }}
      />

      {/* Stars (visible at night) */}
      <AnimatePresence>
        {starOpacity > 0 && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: starOpacity }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
          >
            {stars.map((star, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full bg-white"
                style={{
                  left: `${star.x}%`,
                  top: `${star.y}%`,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  opacity: star.opacity,
                }}
                animate={{
                  opacity: [star.opacity * 0.5, star.opacity, star.opacity * 0.5],
                }}
                transition={{
                  duration: 2 + Math.random() * 2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clouds */}
      <div className="absolute inset-0">
        {clouds.map((cloud, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white/20 blur-xl"
            style={{
              width: `${cloud.size * 3}px`,
              height: `${cloud.size}px`,
              left: `${cloud.x}%`,
              top: `${cloud.y}%`,
            }}
            animate={{
              x: [0, 100, 0],
            }}
            transition={{
              duration: 60 / cloud.speed,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </div>

      {/* Celestial body (Sun/Moon) */}
      <motion.div
        className="absolute text-6xl md:text-8xl"
        style={{
          left: `${celestialPosition.x * 100}%`,
          top: `${100 - celestialPosition.y * 100}%`,
          transform: 'translate(-50%, -50%)',
        }}
        animate={{
          scale: isRunning ? [1, 1.1, 1] : 1,
        }}
        transition={{
          duration: 3,
          repeat: isRunning ? Infinity : 0,
          ease: 'easeInOut',
        }}
      >
        {celestialEmoji}
      </motion.div>

      {/* Ground/horizon */}
      <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-gradient-to-t from-black/20 to-transparent" />

      {/* Time period indicator */}
      {isRunning && (
        <motion.div
          className="absolute top-4 left-4 px-3 py-1 rounded-full bg-black/20 backdrop-blur-sm text-white text-sm font-medium"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {getPeriodLabel()} · {Math.round(progress * 100)}%
        </motion.div>
      )}
    </div>
  );
}

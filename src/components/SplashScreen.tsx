import { useState, useEffect } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [displayText, setDisplayText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const fullText = "Customize Your Seat Cover";

  useEffect(() => {
    if (currentIndex < fullText.length) {
      const timer = setTimeout(() => {
        setDisplayText(fullText.slice(0, currentIndex + 1));
        setCurrentIndex(currentIndex + 1);
      }, 100);
      return () => clearTimeout(timer);
    } else {
      // Complete animation, wait 2 seconds then transition
      const timer = setTimeout(onComplete, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, fullText, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white">
      {/* Content */}
      <div className="relative z-10 text-center">
        {/* Typewriter Text */}
        <div className="text-4xl md:text-6xl font-bold mb-8" style={{ color: "#002C5F" }}>
          <span className="inline-block">
            {displayText}
            <span className="typewriter">|</span>
          </span>
        </div>

        {/* Glowing dots */}
        <div className="flex justify-center space-x-2">
          <div
            className="w-3 h-3 rounded-full animate-pulse-glow"
            style={{ backgroundColor: "#002C5F" }}
          ></div>
          <div
            className="w-3 h-3 rounded-full animate-pulse-glow"
            style={{ backgroundColor: "#002C5F", animationDelay: "0.3s" }}
          ></div>
          <div
            className="w-3 h-3 rounded-full animate-pulse-glow"
            style={{ backgroundColor: "#002C5F", animationDelay: "0.6s" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;

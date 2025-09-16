import { useState } from 'react';
import SplashScreen from '@/components/SplashScreen';
import CarConfigurator from '@/components/CarConfigurator';

const Index = () => {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  return (
    <>
      {showSplash ? (
        <SplashScreen onComplete={handleSplashComplete} />
      ) : (
        <CarConfigurator />
      )}
    </>
  );
};

export default Index;

import { useState, useEffect } from 'react';
import { Download, X } from "lucide-react";
import { toast } from "sonner";
import ColorSelector, { ColorOption } from './ColorSelector';
import { HiArrowsPointingOut } from 'react-icons/hi2';
import { imageMapping } from './imageMapping'; // Import from TS file
// Import fallback image
import carInteriorBase from '@/assets/car-images/car-interior-base.jpg';

// ALL available colors (combined from both modes)
const allColorOptions: ColorOption[] = [
  { id: 'black', name: 'Black', value: '#000000', bgColor: 'bg-black-600' },
  { id: 'grey', name: 'Dark Grey', value: '#333333', bgColor: 'bg-gray-600' },
  { id: 'red', name: 'Red', value: '#931c09', bgColor: 'bg-red-600' },
  { id: 'silver', name: 'Silver', value: '#cccccc', bgColor: 'bg-gray-300' },
  { id: 'emerald', name: 'Emerald Green', value: '#344339', bgColor: 'bg-green-600' },
  { id: 'ocean', name: 'Ocean Blue', value: '#99bbcb', bgColor: 'bg-blue-600' },
];

// Standard color options (for major color selection in standard mode)
const standardColorOptions: ColorOption[] = [
  { id: 'black', name: 'Black', value: '#000000', bgColor: 'bg-black-600' },
  { id: 'grey', name: 'Dark Grey', value: '#333333', bgColor: 'bg-gray-600' },
  { id: 'red', name: 'Red', value: '#931c09', bgColor: 'bg-red-600' },
  { id: 'silver', name: 'Silver', value: '#cccccc', bgColor: 'bg-gray-300' },
];

// Advanced color options (for major color selection in advanced mode)
const advancedColorOptions: ColorOption[] = [
  { id: 'emerald', name: 'Emerald Green', value: '#344339', bgColor: 'bg-green-600' },
  { id: 'ocean', name: 'Ocean Blue', value: '#99bbcb', bgColor: 'bg-blue-600' },
];

// Standard mode rules (from chart)
const standardColorRules = {
  black: {
    minor: ['black', 'silver', 'ocean', 'emerald', 'red'],
  },
  silver: {
    minor: ['silver', 'black', 'red', 'grey', 'emerald'],
  },
  red: {
    minor: ['red', 'silver', 'black'],
  },
  grey: {
    minor: ['grey', 'silver', 'ocean'],
  }
};

// Advanced mode rules (from chart)
const advancedColorRules = {
  ocean: {
    minor: ['ocean', 'grey', 'black'],
  },
  emerald: {
    minor: ['emerald', 'silver', 'black'],
  }
};

// Thread color mapping based on your spreadsheet: Major > Minor > Thread Type = Specific Thread Color(s)
const threadColorMapping = {
  // Standard mode combinations
  standard: {
    black: {
      emerald: { matching: ['emerald'], contrast: ['black'] },
      ocean: { matching: ['ocean'], contrast: ['black'] },
      red: { matching: ['red'], contrast: ['black'] },
      silver: { matching: ['silver'], contrast: ['black'] },
      black: { matching: ['black'], contrast: ['red', 'silver'] }
    },
    grey: {
      ocean: { matching: ['ocean'], contrast: ['grey'] },
      silver: { matching: ['silver'], contrast: ['grey'] },
      grey: { matching: ['grey'], contrast: ['ocean', 'silver'] }
    },
    red: {
      red: { matching: ['red'], contrast: ['silver'] },
      black: { matching: ['black'], contrast: ['red'] },
      silver: { matching: ['silver'], contrast: ['red'] }
    },
    silver: {
      black: { matching: ['black'], contrast: ['silver'] },
      grey: { matching: ['grey'], contrast: ['silver'] },
      emerald: { matching: ['emerald'], contrast: ['silver'] },
      red: { matching: ['red'], contrast: ['silver'] },
      silver: { matching: ['silver'], contrast: ['emerald', 'ocean', 'red'] }
    }
  },
  // Advanced mode combinations  
  advanced: {
    emerald: {
      black: { matching: ['black'], contrast: ['emerald'] },
      silver: { matching: ['silver'], contrast: ['emerald'] },
      emerald: { matching: ['emerald'], contrast: ['black', 'silver'] }
    },
    ocean: {
      ocean: { matching: ['ocean'], contrast: ['grey', 'silver'] },
      black: { matching: ['black'], contrast: ['ocean'] },
      grey: { matching: ['grey'], contrast: ['ocean'] }
    }
  }
};

const CarConfigurator = () => {
  // Initialize with empty/null values to show base image initially
  const [majorColor, setMajorColor] = useState('');
  const [minorColor, setMinorColor] = useState('');
  const [threadColor, setThreadColor] = useState('');
  const [threadType, setThreadType] = useState<"matching" | "contrast">("matching");

  const [isZoomed, setIsZoomed] = useState(false);
  const [customizationMode, setCustomizationMode] = useState<'standard' | 'advanced'>('standard');
  
  // Loading states
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [currentImageSrc, setCurrentImageSrc] = useState(carInteriorBase);

  // for the Model Selection
  const [openModel, setOpenModel] = useState(false);
  const [selectedModel, setSelectedModel] = useState("");

  // For the Design Selection
  const [openDesign, setOpenDesign] = useState(false);
  const [selectedDesign, setSelectedDesign] = useState("");

  // Get current major color options based on mode
  const currentMajorColorOptions = customizationMode === 'standard' ? standardColorOptions : advancedColorOptions;
  
  // Get current color rules based on mode
  const currentColorRules = customizationMode === 'standard' ? standardColorRules : advancedColorRules;

  // Check if all selections are made
  const allSelectionsMade = majorColor && minorColor && threadColor;

  // Get the specific thread colors array for current Major > Minor > Thread Type combination
  const getSpecificThreadColors = () => {
    if (!majorColor || !minorColor) return [];
    
    const modeMapping = threadColorMapping[customizationMode];
    const majorMapping = modeMapping?.[majorColor as keyof typeof modeMapping];
    
    if (!majorMapping) return [];

    const minorMapping = majorMapping[minorColor as keyof typeof majorMapping];
    if (!minorMapping) return [];

    return minorMapping[threadType] || [];
  };

  const getAvailableColors = (type: 'minor' | 'thread') => {
    if (!majorColor) return [];
    
    const rules = currentColorRules[majorColor as keyof typeof currentColorRules];
    if (!rules) return [];
    
    if (type === 'minor') {
      return rules.minor;
    } else {
      // For thread colors, return the specific thread colors for current combination
      const threadColors = getSpecificThreadColors();
      return threadColors || [];
    }
  };

  // Get available colors from the full palette based on rules
  const getFilteredColors = (type: 'minor' | 'thread') => {
    const availableColorIds = getAvailableColors(type);
    return allColorOptions.filter(color => availableColorIds.includes(color.id));
  };

  // Function to get the current image based on selection
  const getCurrentImage = () => {
    // Always return base image if not all selections are made
    if (!allSelectionsMade) {
      return carInteriorBase;
    }

    try {
      const modeMapping = imageMapping[customizationMode as keyof typeof imageMapping];
      const majorMapping = modeMapping?.[majorColor as keyof typeof modeMapping];
      const minorMapping = majorMapping?.[minorColor as keyof typeof minorMapping];
      const threadTypeMapping = minorMapping?.[threadType as keyof typeof minorMapping];
      const imageName = threadTypeMapping?.[threadColor as keyof typeof threadTypeMapping];

      if (imageName) {
        // Import the image dynamically
        return new URL(`../assets/car-images/${imageName}`, import.meta.url).href;
      }
    } catch (error) {
      console.warn('Image not found for combination:', {
        mode: customizationMode,
        major: majorColor,
        minor: minorColor,
        threadType,
        threadColor
      });
    }

    // Fallback to base image
    return carInteriorBase;
  };

  // Function to handle image loading with mandatory 2-second loader
  const loadNewImage = (newImageSrc: string) => {
    if (newImageSrc === currentImageSrc) return;
    
    setIsImageLoading(true);
    
    const startTime = Date.now();
    const minLoadTime = 2000; // 2 seconds mandatory
    
    const img = new Image();
    
    const finishLoading = (imageSrc: string) => {
      const elapsedTime = Date.now() - startTime;
      const remainingTime = Math.max(0, minLoadTime - elapsedTime);
      
      setTimeout(() => {
        setCurrentImageSrc(imageSrc);
        setIsImageLoading(false);
      }, remainingTime);
    };
    
    img.onload = () => {
      finishLoading(newImageSrc);
    };
    
    img.onerror = () => {
      // If image fails to load, fallback to base image
      finishLoading(carInteriorBase);
    };
    
    img.src = newImageSrc;
  };

  // Effect to trigger image loading when selections change
  useEffect(() => {
    const newImageSrc = getCurrentImage();
    loadNewImage(newImageSrc);
  }, [majorColor, minorColor, threadColor, threadType, customizationMode]);

  const handleMajorColorChange = (colorId: string) => {
    setMajorColor(colorId);

    // Auto-select first available minor color
    const availableMinor = currentColorRules[colorId as keyof typeof currentColorRules]?.minor || [];
    const newMinorColor = availableMinor.length > 0 ? availableMinor[0] : '';
    setMinorColor(newMinorColor);

    // Reset thread color since major/minor changed
    setThreadColor('');

    // Set thread color based on the new major > minor > thread type combination
    setTimeout(() => {
      if (newMinorColor) {
        const modeMapping = threadColorMapping[customizationMode];
        const majorMapping = modeMapping?.[colorId as keyof typeof modeMapping];
        const minorMapping = majorMapping?.[newMinorColor as keyof typeof majorMapping];
        const threadColors = minorMapping?.[threadType] || [];
        
        if (threadColors.length > 0) {
          setThreadColor(threadColors[0]);
        }
      }
    }, 0);
  };

  const handleMinorColorChange = (colorId: string) => {
    setMinorColor(colorId);
    
    // Reset thread color since minor changed
    setThreadColor('');
    
    // Update thread color based on new major > minor > thread type combination
    setTimeout(() => {
      if (majorColor) {
        const modeMapping = threadColorMapping[customizationMode];
        const majorMapping = modeMapping?.[majorColor as keyof typeof modeMapping];
        const minorMapping = majorMapping?.[colorId as keyof typeof majorMapping];
        const threadColors = minorMapping?.[threadType] || [];
        
        if (threadColors.length > 0) {
          setThreadColor(threadColors[0]);
        }
      }
    }, 0);
  };

  const handleThreadTypeChange = (type: "matching" | "contrast") => {
    setThreadType(type);
    
    // Reset thread color since thread type changed
    setThreadColor('');
    
    // Update thread color based on new thread type
    setTimeout(() => {
      if (majorColor && minorColor) {
        const modeMapping = threadColorMapping[customizationMode];
        const majorMapping = modeMapping?.[majorColor as keyof typeof modeMapping];
        const minorMapping = majorMapping?.[minorColor as keyof typeof majorMapping];
        const threadColors = minorMapping?.[type] || [];
        
        if (threadColors.length > 0) {
          setThreadColor(threadColors[0]);
        }
      }
    }, 0);
  };

  const handleModeChange = (mode: 'standard' | 'advanced') => {
    setCustomizationMode(mode);

    // Reset all selections when switching modes to show base image
    setMajorColor('');
    setMinorColor('');
    setThreadColor('');
  };

  const downloadDesign = () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      ctx?.scale(2, 2);
      ctx?.drawImage(img, 0, 0);

      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `creta-seat-cover-${majorColor}-${minorColor}-${threadColor}-${threadType}-${customizationMode}-hires.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          toast.success("Build saved successfully! High resolution image downloaded.", {
            duration: 5000,
            style: {
              color: 'black',
              backgroundColor: 'white'
            }
          });
        }
      }, 'image/png', 1.0);
    };

    img.src = currentImageSrc;
  };

  // Get filtered colors based on rules
  const availableMinorColors = getFilteredColors('minor');
  const availableThreadColors = getFilteredColors('thread');

  // Helper function to get color info from all colors
  const getColorInfo = (colorId: string) => {
    return allColorOptions.find(c => c.id === colorId);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Full Screen Zoom Modal */}
      {isZoomed && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center">
          <button
            onClick={() => setIsZoomed(false)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors"
          >
            <X className="w-8 h-8" />
          </button>
          <img
            src={currentImageSrc}
            alt="Car Interior - Zoomed"
            className="max-w-full max-h-full object-contain"
          />
        </div>
      )}

      {/* Main Layout */}
      <div className="flex h-screen p-4">
        {/* Left Side - Car Interior Image */}
        <div className="flex-1 relative bg-gray-100 rounded-lg overflow-hidden mr-4">
          {/* Image Container */}
          <div className="relative w-full h-full">
            <img
              src={currentImageSrc}
              alt="Car Interior"
              className={`w-full h-full object-cover object-center transition-opacity duration-300 ${
                isImageLoading ? 'opacity-30' : 'opacity-100'
              }`}
              style={{ minHeight: '100%', minWidth: '100%' }}
            />
            
            {/* Loading Overlay */}
            {isImageLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-sm">
                <div className="text-center">
                  {/* Spinner */}
                  <div className="relative mb-4">
                    <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
                    <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-blue-500 rounded-full animate-spin mx-auto"></div>
                  </div>
                  
                  {/* Loading Text */}
                  <div className="text-white">
                    <p className="text-lg font-semibold text-white">
                      Crafting The Undisputed Ultimate Seat Cover
                    </p>
                  </div>
                  
                  {/* Animated dots */}
                  <div className="flex justify-center mt-3 space-x-1">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Top Right Controls */}
          <div className="absolute top-4 right-4 flex gap-2">
            <button
              onClick={() => setIsZoomed(true)}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-xl p-2 text-white transition-all duration-200 border border-white/20"
            >
              <HiArrowsPointingOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Right Side - Controls */}
        <div className="w-80 bg-card rounded-lg p-6 overflow-y-auto">
          {/* Model + Design */}
          <div className="mb-6 space-y-4">
            {/* Model Selection */}
            <div className="mb-6 relative">
              <label className="text-sm font-medium text-black mb-2 block">Model</label>
              <div
                className="flex justify-between items-center px-6 py-2 bg-gray-100 border text-sm font-semibold text-gray-800 cursor-pointer select-none"
                style={{ borderRadius: "12px" }}
                onClick={() => setOpenModel(!openModel)}
              >
                {selectedModel || "Select Model"}
                <svg
                  className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${openModel ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              {openModel && (
                <div className="absolute z-10 mt-2 w-full bg-white border  rounded-xl shadow-lg overflow-hidden">
                  <div
                    className="px-6 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setSelectedModel("Creta");
                      setOpenModel(false);
                    }}
                  >
                    Creta
                  </div>
                </div>
              )}
            </div>

            {/* Design Selection */}
            <div className="mb-6 relative">
              <label className="text-sm font-medium text-black mb-2 block">Design</label>
              <div
                className="flex justify-between items-center px-6 py-2 bg-gray-100 border  text-sm font-semibold text-gray-800 cursor-pointer select-none"
                style={{ borderRadius: "12px" }}
                onClick={() => setOpenDesign(!openDesign)}
              >
                {selectedDesign || "Select Design"}
                <svg
                  className={`w-4 h-4 text-gray-600 transition-transform duration-200 ${openDesign ? "rotate-180" : ""}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              {openDesign && (
                <div className="absolute z-10 mt-2 w-full bg-white border  rounded-xl shadow-lg overflow-hidden">
                  <div
                    className="px-6 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 cursor-pointer"
                    onClick={() => {
                      setSelectedDesign("Amato - Part-X");
                      setOpenDesign(false);
                    }}
                  >
                    Amato - Part-X
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mode Switch */}
          <div className="mb-6">
            <div className="flex bg-gray-100 border p-1 w-full" style={{ borderRadius: '12px' }}>
              <button
                onClick={() => handleModeChange('standard')}
                className={`flex-1 px-6 py-2 text-sm font-semibold transition-all duration-500 ${
                  customizationMode === 'standard'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
                style={{ borderRadius: '8px' }}
              >
                STANDARD
              </button>
              <button
                onClick={() => handleModeChange('advanced')}
                className={`flex-1 px-6 py-2 text-sm font-semibold transition-all duration-300 ${
                  customizationMode === 'advanced'
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-800 hover:bg-gray-50'
                }`}
                style={{ borderRadius: '8px' }}
              >
                ADVANCED
              </button>
            </div>
          </div>

          {/* Color Selectors */}
          <div className="space-y-6">
            {/* Major Color */}
            <ColorSelector
              label={
                <>
                  <span className="font-medium">Major Colour</span>
                  {majorColor && (
                    <span
                      className="ml-3 px-2 py-1 text-xs font-medium rounded-md"
                      style={{
                        backgroundColor: getColorInfo(majorColor)?.value,
                        color: "white",
                        borderRadius: "10px"
                      }}
                    >
                      {getColorInfo(majorColor)?.name || ""}
                    </span>
                  )}
                </>
              }
              colors={currentMajorColorOptions}
              selectedColor={majorColor}
              onColorSelect={handleMajorColorChange}
            />

            {/* Minor Color */}
            <ColorSelector
              label={
                <>
                  <span className="font-medium">Minor Colour</span>
                  {minorColor && (
                    <span
                      className="ml-3 px-2 py-1 text-xs font-medium rounded-md"
                      style={{
                        backgroundColor: getColorInfo(minorColor)?.value,
                        color: "white",
                        borderRadius: "10px"
                      }}
                    >
                      {getColorInfo(minorColor)?.name || ""}
                    </span>
                  )}
                </>
              }
              colors={availableMinorColors}
              selectedColor={minorColor}
              onColorSelect={handleMinorColorChange}
            />

            {/* Thread Color + Radio Options */}
            <div>
              <label className="block mb-2">
              <span className="font-medium text-black">Thread Colour</span>
                {threadColor && (
                  <span
                    className="ml-3 px-2 py-1 text-xs font-medium rounded-md"
                    style={{
                      backgroundColor: getColorInfo(threadColor)?.value,
                      color: "white",
                      borderRadius: "10px"
                    }}
                  >
                    {getColorInfo(threadColor)?.name || ""}
                  </span>
                )}
              </label>

              {/* RADIO BUTTONS */}
              <div className="flex gap-4 mb-4">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="threadType"
                    value="matching"
                    checked={threadType === "matching"}
                    onChange={() => handleThreadTypeChange("matching")}
                  />
                  Matching
                </label>
                <label className="flex items-center gap-2 text-sm font-medium text-gray-700 cursor-pointer">
                  <input
                    type="radio"
                    name="threadType"
                    value="contrast"
                    checked={threadType === "contrast"}
                    onChange={() => handleThreadTypeChange("contrast")}
                  />
                  Contrast
                </label>
              </div>

              <ColorSelector
                colors={availableThreadColors}
                selectedColor={threadColor}
                onColorSelect={setThreadColor}
              />
            </div>
          </div>

          {/* Save Build Button */}
          <button
            onClick={downloadDesign}
            disabled={!allSelectionsMade}
            className={`w-full flex items-center justify-center gap-2 mt-14 px-6 py-2 text-sm font-semibold transition-colors ${
              allSelectionsMade
                ? 'bg-gray-100 border text-black hover:bg-gray-200'
                : 'bg-gray-50 border text-gray-400 cursor-not-allowed'
            }`}
            style={{ borderRadius: '12px' }}
          >
            <Download className="w-4 h-4" />
            Save Build
          </button>
        </div>
      </div>
    </div>
  );
};

export default CarConfigurator;
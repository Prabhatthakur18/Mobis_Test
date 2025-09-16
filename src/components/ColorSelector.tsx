import { cn } from "@/lib/utils";

export interface ColorOption {
  id: string;
  name: string;
  value: string;
  bgColor: string;
}

interface ColorSelectorProps {
  label: string;
  colors: ColorOption[];
  selectedColor: string;
  onColorSelect: (colorId: string) => void;
  disabledColors?: string[];
}

const ColorSelector = ({
  label,
  colors,
  selectedColor,
  onColorSelect,
  disabledColors = [],
}: ColorSelectorProps) => {
  return (
    <div className="space-y-3">
      <h3 className="text-8px text-black">{label}</h3>
      <div className="grid grid-cols-6 gap-2">
        {colors.map((color) => {
          const isSelected = selectedColor === color.id;
          const isDisabled = disabledColors.includes(color.id);

          return (
            <div key={color.id} className="relative group">
              <button
                onClick={() => !isDisabled && onColorSelect(color.id)}
                disabled={isDisabled}
                className={cn(
                  "color-swatch relative w-8 h-8 group cursor-pointer",
                  isSelected && "ring-2 ring-black",
                  isDisabled && "opacity-40 cursor-not-allowed"
                )}
                style={{
                  backgroundColor: color.value,
                  borderRadius: "6px", // keep it slightly rounded, or set "0px" for sharp square
                }}
              >
                {/* Disabled overlay */}
                {isDisabled && (
                  <div className="absolute inset-0 bg-background/70 flex items-center justify-center rounded-md">
                    <div className="w-0.5 h-6 bg-muted-foreground rotate-45" />
                  </div>
                )}
              </button>

              {/* Custom Tooltip */}
             {/* <span
  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2
             px-2 py-1 text-xs font-medium opacity-0 
             group-hover:opacity-100 transition pointer-events-none whitespace-nowrap shadow-md"
  style={{ backgroundColor: color.value, color: "white", borderRadius: "10px" }}
>
  {color.name} {isDisabled ? "(unavailable)" : ""}
</span> */}

            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ColorSelector;

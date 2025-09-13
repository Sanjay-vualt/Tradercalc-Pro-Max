import React from 'react';
import { Minus, Plus } from 'lucide-react';

interface RangeSliderProps {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  markers?: number[];
  className?: string;
}

const RangeSlider: React.FC<RangeSliderProps> = ({
  value,
  onChange,
  min,
  max,
  step = 1,
  label,
  markers = [],
  className = ''
}) => {
  const handleDecrease = () => {
    const newValue = Math.max(min, value - step);
    onChange(newValue);
  };

  const handleIncrease = () => {
    const newValue = Math.min(max, value + step);
    onChange(newValue);
  };

  return (
    <div className={className}>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium">{label}: {value}x</label>
        <div className="flex items-center space-x-2">
          <button
            onClick={handleDecrease}
            className="w-6 h-6 bg-gray-600 hover:bg-gray-500 text-white rounded flex items-center justify-center transition-colors"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            onClick={handleIncrease}
            className="w-6 h-6 bg-gray-600 hover:bg-gray-500 text-white rounded flex items-center justify-center transition-colors"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value))}
          className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
        />
        {markers.length > 0 && (
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            {markers.map((marker, index) => (
              <span key={index}>{marker}x</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RangeSlider;
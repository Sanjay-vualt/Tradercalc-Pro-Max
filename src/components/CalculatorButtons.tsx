import React from 'react';
import { Calculator, RotateCcw } from 'lucide-react';

interface CalculatorButtonsProps {
  onCalculate: () => void;
  onClear: () => void;
  isCalculating?: boolean;
  className?: string;
}

const CalculatorButtons: React.FC<CalculatorButtonsProps> = ({
  onCalculate,
  onClear,
  isCalculating = false,
  className = ''
}) => {
  return (
    <div className={`flex gap-3 w-full ${className}`}>
      <button
        onClick={onClear}
        className="flex-1 flex items-center justify-center space-x-2 px-3 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium text-sm rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 touch-manipulation min-h-[44px]"
      >
        <RotateCcw className="h-4 w-4" />
        <span>Clear</span>
      </button>
      
      <button
        onClick={onCalculate}
        disabled={isCalculating}
        className="flex-1 flex items-center justify-center space-x-2 px-3 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium text-sm rounded-lg transition-all duration-200 transform hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none touch-manipulation min-h-[44px]"
      >
        <Calculator className={`h-4 w-4 ${isCalculating ? 'animate-spin' : ''}`} />
        <span>{isCalculating ? 'Calculating...' : 'Calculate'}</span>
      </button>
    </div>
  );
};

export default CalculatorButtons;
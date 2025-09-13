import React, { useState, useEffect } from 'react';
import { AlertTriangle, Info, ChevronDown } from 'lucide-react';
import CalculatorButtons from './CalculatorButtons';
import AnimatedNumber from './AnimatedNumber';
import RangeSlider from './RangeSlider';
import { smoothScrollToResults } from '../utils/smoothScroll';

const LiquidationCalculator: React.FC = () => {
  const [entryPrice, setEntryPrice] = useState<string>('');
  const [leverage, setLeverage] = useState<number>(1); // Start at 1x
  const [inputType, setInputType] = useState<'positionSize' | 'initialMargin'>('positionSize');
  const [positionSize, setPositionSize] = useState<string>('');
  const [initialMargin, setInitialMargin] = useState<string>('');
  const [positionType, setPositionType] = useState<'long' | 'short'>('long');
  const [liquidationPrice, setLiquidationPrice] = useState<number>(0);
  const [marginRequired, setMarginRequired] = useState<number>(0);
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);

  const calculateLiquidation = () => {
    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      performCalculation();
      setShowResults(true);
      setIsCalculating(false);
      
      // Smooth scroll to results
      setTimeout(() => {
        smoothScrollToResults();
      }, 100);
    }, 500);
  };

  const performCalculation = () => {
    const entry = parseFloat(entryPrice);
    let size, margin;
    
    if (inputType === 'positionSize') {
      size = parseFloat(positionSize);
      margin = size / leverage;
      setInitialMargin(margin.toString());
    } else {
      margin = parseFloat(initialMargin);
      size = margin * leverage;
      setPositionSize(size.toString());
    }

    if (entry > 0 && leverage > 0 && (size > 0 || margin > 0)) {
      setMarginRequired(margin);

      let liquidation;
      if (positionType === 'long') {
        liquidation = entry * (1 - (1 / leverage));
      } else {
        liquidation = entry * (1 + (1 / leverage));
      }
      
      setLiquidationPrice(liquidation);
    }
  };

  const clearInputs = () => {
    setEntryPrice('');
    setLeverage(10);
    setInputType('positionSize');
    setPositionSize('');
    setInitialMargin('');
    setPositionType('long');
    setLiquidationPrice(0);
    setMarginRequired(0);
    setShowResults(false);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  // Helper to trim unnecessary trailing zeros and decimal points
  const trimZeros = (num: number, decimals: number = 8) => {
    if (isNaN(num)) return '0';
    let str = num.toFixed(decimals);
    str = str.replace(/\.0+$|(?<=\.[0-9]*[1-9])0+$/, '');
    if (str.endsWith('.')) str = str.slice(0, -1);
    return str;
  };

  const distanceToLiquidation = Math.abs(parseFloat(entryPrice) - liquidationPrice);
  const percentageDistance = parseFloat(entryPrice) > 0 ? (distanceToLiquidation / parseFloat(entryPrice)) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <AlertTriangle className="h-6 w-6 text-red-400" />
          <h2 className="text-2xl font-bold">Liquidation Calculator</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Position Type</label>
              <div className="flex space-x-3">
                <button
                  onClick={() => setPositionType('long')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    positionType === 'long'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Long
                </button>
                <button
                  onClick={() => setPositionType('short')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    positionType === 'short'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Short
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Entry Price ($)</label>
              <input
                type="number"
                value={entryPrice}
                onChange={(e) => setEntryPrice(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="45,000"
              />
            </div>

            <div>
              <RangeSlider
                value={leverage}
                onChange={setLeverage}
                min={1}
                max={100}
                label="Leverage"
                markers={[1, 25, 50, 75, 100]}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Input Type</label>
              <div className="relative">
                {/* Modern custom dropdown */}
                <div className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white cursor-pointer select-none focus:ring-2 focus:ring-blue-500 focus:border-transparent flex items-center justify-between group" tabIndex={0}>
                  <span>{inputType === 'positionSize' ? 'Position Size' : 'Initial Margin'}</span>
                  <ChevronDown className="h-4 w-4 text-gray-400 ml-2 transition-transform group-focus:-rotate-180" />
                  <div className="absolute left-0 right-0 mt-2 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-10 opacity-0 group-focus-within:opacity-100 group-focus-within:pointer-events-auto transition-opacity duration-200 pointer-events-none">
                    <div
                      className={`px-4 py-2 hover:bg-blue-600 rounded-t-lg transition-colors cursor-pointer ${inputType === 'positionSize' ? 'bg-blue-600 text-white' : 'text-gray-200'}`}
                      onClick={() => setInputType('positionSize')}
                    >
                      Position Size
                    </div>
                    <div
                      className={`px-4 py-2 hover:bg-blue-600 rounded-b-lg transition-colors cursor-pointer ${inputType === 'initialMargin' ? 'bg-blue-600 text-white' : 'text-gray-200'}`}
                      onClick={() => setInputType('initialMargin')}
                    >
                      Initial Margin
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {inputType === 'positionSize' ? 'Position Size ($)' : 'Initial Margin ($)'}
              </label>
              <input
                type="number"
                value={inputType === 'positionSize' ? positionSize : initialMargin}
                onChange={(e) => inputType === 'positionSize' ? setPositionSize(e.target.value) : setInitialMargin(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder={inputType === 'positionSize' ? '1,000' : '100'}
              />
              {inputType === 'positionSize' && initialMargin && (
                <div className="mt-2 text-sm text-gray-400">
                  Initial Margin: ${parseFloat(initialMargin).toFixed(2)}
                </div>
              )}
              {inputType === 'initialMargin' && positionSize && (
                <div className="mt-2 text-sm text-gray-400">
                  Position Size: ${parseFloat(positionSize).toFixed(2)}
                </div>
              )}
            </div>

            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculateLiquidation}
              onClear={clearInputs}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>



          {/* Results Section */}
          <div id="results-section" className={`space-y-6 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>  
            {/* Position Summary */}
            {/* Removed summary bar with position type (Long/Short) */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <Info className="h-5 w-5 text-blue-400" />
                <span>Liquidation Analysis</span>
              </h3>

              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Liquidation Price</span>
                  <span className={`text-xl font-bold ${positionType === 'long' ? 'text-red-400' : 'text-green-400'}`}>${trimZeros(liquidationPrice, 2)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Margin Used</span>
                  <span className="text-white font-semibold">${trimZeros(marginRequired, 2)}</span>
                </div>

                {/* Removed Position row */}



                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Dist. to Liq</span>
                  <span className="text-white font-semibold">
                    {trimZeros(percentageDistance, 2)}% <span className="ml-2">(${trimZeros(distanceToLiquidation, 2)})</span>
                  </span>
                </div>

                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">Risk Level</span>
                  <span className={`font-semibold px-2 py-1 rounded text-sm ${
                    percentageDistance > 10 ? 'bg-green-800 text-green-200' : 
                    percentageDistance > 5 ? 'bg-yellow-800 text-yellow-200' : 
                    'bg-red-800 text-red-200'
                  }`}>
                    {percentageDistance > 10 ? 'Low' : percentageDistance > 5 ? 'Medium' : 'High'}
                  </span>
                </div>
              </div>
            </div>

            {/* Risk Warning */}
            <div className="bg-gradient-to-br from-red-900/20 to-red-800/20 border border-red-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-semibold text-red-300 mb-1">Risk Warning</h4>
                  <p className="text-sm text-red-200/80">
                    Leveraged trading carries high risk. Always use proper risk management and never risk more than you can afford to lose.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiquidationCalculator;
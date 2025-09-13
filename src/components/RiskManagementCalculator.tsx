import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, TrendingDown, Info } from 'lucide-react';
import CalculatorButtons from './CalculatorButtons';
import AnimatedNumber from './AnimatedNumber';
import RangeSlider from './RangeSlider';
import { smoothScrollToResults } from '../utils/smoothScroll';

const RiskManagementCalculator: React.FC = () => {
  const [accountSize, setAccountSize] = useState<string>('');
  const [riskPercentage, setRiskPercentage] = useState<string>('');
  const [entryPrice, setEntryPrice] = useState<string>('');
  const [stopLossPrice, setStopLossPrice] = useState<string>('');
  const [leverage, setLeverage] = useState<number>(1);
  const [positionType, setPositionType] = useState<'long' | 'short'>('long');
  const [targetPrice, setTargetPrice] = useState<string>('');

  const [results, setResults] = useState({
    riskAmount: 0,
    positionSize: 0,
    quantity: 0,
    marginRequired: 0,
    stopLossDistance: 0,
    stopLossPercentage: 0,
    capitalRequired: 0,
    profitAmount: 0,
    profitPercent: 0,
    roiPercent: 0,
    riskReward: 0
  });
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);

  const calculatePosition = () => {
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
    const account = parseFloat(accountSize);
    const risk = parseFloat(riskPercentage);
    const entry = parseFloat(entryPrice);
    const stopLoss = parseFloat(stopLossPrice);
    const lev = leverage;
    const target = parseFloat(targetPrice);

    // Only calculate if all values are valid numbers and greater than 0
    if (
      !isNaN(account) && account > 0 &&
      !isNaN(risk) && risk > 0 &&
      !isNaN(entry) && entry > 0 &&
      !isNaN(stopLoss) && stopLoss > 0 &&
      !isNaN(lev) && lev > 0
    ) {
      // Step 1: Risk Amount
      const riskAmount = account * (risk / 100);
      // Step 2: Per Unit Risk (absolute difference)
      const perUnitRisk = Math.abs(entry - stopLoss);
      // Step 3: Position Size (Quantity)
      const positionSize = perUnitRisk > 0 ? riskAmount / perUnitRisk : 0;
      // Step 4: Capital Required (without leverage)
      const capitalRequired = positionSize * entry;
      // Step 5: Margin Used (with leverage)
      const marginRequired = lev > 0 ? capitalRequired / lev : 0;
      // For display: Stop Loss Distance and Percentage
      const stopLossDistance = perUnitRisk;
      const stopLossPercentage = (perUnitRisk / entry) * 100;

      // Profit calculations (only if target price is valid)
      let profitAmount = 0;
      let profitPercent = 0;
      let roiPercent = 0;
      let riskReward = 0;
      if (!isNaN(target) && target > 0) {
      if (positionType === 'long') {
          profitAmount = (target - entry) * positionSize;
      } else {
          profitAmount = (entry - target) * positionSize;
        }
        profitPercent = capitalRequired > 0 ? (profitAmount / capitalRequired) * 100 : 0;
        roiPercent = marginRequired > 0 ? (profitAmount / marginRequired) * 100 : 0;
        riskReward = riskAmount > 0 ? profitAmount / riskAmount : 0;
      }

      setResults({
        riskAmount,
        positionSize,
        quantity: positionSize, // quantity is the same as position size in units
        marginRequired,
        stopLossDistance,
        stopLossPercentage,
        capitalRequired,
        profitAmount,
        profitPercent,
        roiPercent,
        riskReward
      });
    } else {
      // If any value is invalid, reset results
      setResults({
        riskAmount: 0,
        positionSize: 0,
        quantity: 0,
        marginRequired: 0,
        stopLossDistance: 0,
        stopLossPercentage: 0,
        capitalRequired: 0,
        profitAmount: 0,
        profitPercent: 0,
        roiPercent: 0,
        riskReward: 0
      });
    }
  };

  const clearInputs = () => {
    setAccountSize('');
    setRiskPercentage('');
    setEntryPrice('');
    setStopLossPrice('');
    setLeverage(1);
    setPositionType('long');
    setTargetPrice('');
    setResults({
      riskAmount: 0,
      positionSize: 0,
      quantity: 0,
      marginRequired: 0,
      stopLossDistance: 0,
      stopLossPercentage: 0,
      capitalRequired: 0,
      profitAmount: 0,
      profitPercent: 0,
      roiPercent: 0,
      riskReward: 0
    });
    setShowResults(false);
  };

  // Helper to trim unnecessary trailing zeros and decimal points
  const trimZeros = (num: number, decimals: number = 8) => {
    if (isNaN(num)) return '0';
    let str = num.toFixed(decimals);
    str = str.replace(/\.0+$|(?<=\.[0-9]*[1-9])0+$/, ''); // Remove trailing zeros after decimal
    if (str.endsWith('.')) str = str.slice(0, -1); // Remove trailing decimal point
    return str;
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <Target className="h-6 w-6 text-blue-400" />
          <h2 className="text-2xl font-bold">Risk Management Calculator</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Position Type</label>
              <div className="flex space-x-3">
                <button
                  onClick={() => setPositionType('long')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${positionType === 'long' ? 'bg-green-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Long</span>
                </button>
                <button
                  onClick={() => setPositionType('short')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${positionType === 'short' ? 'bg-red-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
                >
                  <TrendingDown className="h-4 w-4" />
                  <span>Short</span>
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Account Size ($)</label>
              <input
                type="number"
                value={accountSize}
                onChange={(e) => setAccountSize(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="10,000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Risk Percentage (%)</label>
              <input
                type="number"
                step="any"
                value={riskPercentage}
                onChange={(e) => setRiskPercentage(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="2"
              />
              <p className="text-xs text-gray-400 mt-1">Recommended: 1-3% per trade</p>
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
              <label className="block text-sm font-medium mb-2">Stop Loss Price ($)</label>
              <input
                type="number"
                value={stopLossPrice}
                onChange={(e) => setStopLossPrice(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="42,000"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Target Price ($)</label>
              <input
                type="number"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Target Price"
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
            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculatePosition}
              onClear={clearInputs}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>
          {/* Results Section */}
          <div id="results-section" className={`space-y-6 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Position Details</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Risk Amount</span>
                  <span className="text-red-400 font-semibold">
                    ${trimZeros(results.riskAmount, 4)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Position Size ($)</span>
                  <span className="text-white font-semibold">
                    ${trimZeros(results.positionSize * parseFloat(entryPrice || '0'), 2)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">PS in (unit)</span>
                  <span className="text-white font-semibold">
                    {trimZeros(results.positionSize, results.positionSize > 0 ? 2 : 6)} units
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Margin Required</span>
                  <span className="text-blue-400 font-semibold">
                    ${trimZeros(results.marginRequired, results.marginRequired > 0 ? 2 : 4)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">SL Dist.</span>
                  <span className="text-gray-300 font-semibold">
                    ${trimZeros(results.stopLossDistance, 2)} ({trimZeros(results.stopLossPercentage, 2)}%)
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Profit</span>
                  <span className="text-green-400 font-semibold">
                    ${trimZeros(results.profitAmount, 2)} ({trimZeros(results.profitPercent, 2)}%)
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Risk/Reward Ratio</span>
                  <span className="text-yellow-400 font-semibold">
                    {trimZeros(results.riskReward, 2)}
                  </span>
                </div>
              </div>
            </div>
            {/* Information Notice */}
            <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border border-blue-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-blue-200/80">
                    ℹ️ The calculation results are for reference purposes only.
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

export default RiskManagementCalculator;
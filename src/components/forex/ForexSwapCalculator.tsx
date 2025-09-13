import { useState } from 'react';
import { TrendingUp, Info, Calculator, Clock } from 'lucide-react';
import CalculatorButtons from '../CalculatorButtons';

export default function ForexSwapCalculator() {
  const [lotSize, setLotSize] = useState('');
  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [swapRate, setSwapRate] = useState('');
  const [positionType, setPositionType] = useState('long');
  const [daysHeld, setDaysHeld] = useState('');
  const [swapAmount, setSwapAmount] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currencyPairs = [
    'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
    'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'EUR/CHF', 'GBP/CHF', 'AUD/JPY', 'CAD/JPY'
  ];

  const calculateSwap = () => {
    if (!lotSize || !swapRate || !daysHeld) return;

    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      const lots = parseFloat(lotSize);
      const rate = parseFloat(swapRate);
      const days = parseFloat(daysHeld);
      
      // Standard lot = 100,000 units
      const units = lots * 100000;
      
      // Swap calculation: (Swap Rate × Units × Days) / 365
      let swapResult = (rate * units * days) / 365;
      
      // Apply position type multiplier
      if (positionType === 'short') {
        swapResult = -swapResult; // Negative for short positions
      }
      
      setSwapAmount(swapResult.toFixed(2));
      setShowResults(true);
      setIsCalculating(false);
    }, 500);
  };

  const resetCalculator = () => {
    setLotSize('');
    setSwapRate('');
    setPositionType('long');
    setDaysHeld('');
    setSwapAmount('');
    setShowResults(false);
  };

  const getSwapColor = () => {
    if (!swapAmount) return 'text-white';
    const amount = parseFloat(swapAmount);
    return amount >= 0 ? 'text-green-400' : 'text-red-400';
  };

  const getSwapDescription = () => {
    if (!swapAmount) return '';
    const amount = parseFloat(swapAmount);
    if (amount >= 0) {
      return 'You will receive this amount as credit';
    } else {
      return 'You will pay this amount as debit';
    }
  };

  const formatNumber = (num: number): string => {
    if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <TrendingUp className="h-8 w-8 text-indigo-400" />
          <h1 className="text-2xl font-bold text-white">Forex Swap Calculator</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Swap Parameters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Currency Pair
                  </label>
                  <select
                    value={currencyPair}
                    onChange={(e) => setCurrencyPair(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  >
                    {currencyPairs.map((pair) => (
                      <option key={pair} value={pair}>{pair}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Lot Size
                  </label>
                  <input
                    type="number"
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value)}
                    placeholder="1.0"
                    step="0.01"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    1.0 = Standard lot (100,000 units)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Swap Rate (Annual %)
                  </label>
                  <input
                    type="number"
                    value={swapRate}
                    onChange={(e) => setSwapRate(e.target.value)}
                    placeholder="2.5"
                    step="0.01"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Positive = Credit, Negative = Debit
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Position Type
                  </label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="long"
                        checked={positionType === 'long'}
                        onChange={(e) => setPositionType(e.target.value)}
                        className="mr-2 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-white">Long (Buy)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="short"
                        checked={positionType === 'short'}
                        onChange={(e) => setPositionType(e.target.value)}
                        className="mr-2 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="text-white">Short (Sell)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Days Held
                  </label>
                  <input
                    type="number"
                    value={daysHeld}
                    onChange={(e) => setDaysHeld(e.target.value)}
                    placeholder="7"
                    min="1"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculateSwap}
              onClear={resetCalculator}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Swap Results */}
            <div className={`bg-gray-800 rounded-lg p-6 border border-gray-600 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
              <h3 className="text-lg font-semibold text-white mb-4">Swap Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Swap Amount:</span>
                  <span className={`font-bold text-xl ${getSwapColor()}`}>
                    {swapAmount ? `$${swapAmount}` : '$0.00'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Position:</span>
                  <span className="text-white font-medium capitalize">
                    {positionType}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Days:</span>
                  <span className="text-white font-medium">
                    {daysHeld || '0'} days
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Units:</span>
                  <span className="text-white font-medium">
                    {lotSize ? formatNumber(parseFloat(lotSize) * 100000) : '0'} units
                  </span>
                </div>
              </div>
            </div>

            {/* Swap Description */}
            {swapAmount && (
              <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
                <p className={`text-sm font-medium ${getSwapColor()}`}>
                  {getSwapDescription()}
                </p>
              </div>
            )}

            {/* Swap Schedule */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-white mb-4">Swap Schedule</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Swap Applied:</span>
                  <span className="text-white">Daily at 00:00 GMT</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Wednesday:</span>
                  <span className="text-white">3x swap (weekend)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Friday:</span>
                  <span className="text-white">1x swap</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Other Days:</span>
                  <span className="text-white">1x swap</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-gradient-to-br from-indigo-900/20 to-indigo-800/20 border border-indigo-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-indigo-200/80">
                  <p className="font-medium mb-2">Understanding Swap:</p>
                  <ul className="space-y-1 text-indigo-100/80">
                    <li>• Swap is interest paid/received for holding positions overnight</li>
                    <li>• Based on interest rate differentials between currencies</li>
                    <li>• Applied daily at market close (00:00 GMT)</li>
                    <li>• Wednesday positions get 3x swap (weekend coverage)</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

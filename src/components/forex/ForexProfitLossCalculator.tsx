import { useState } from 'react';
import { TrendingUp, Info, Calculator, DollarSign } from 'lucide-react';
import CalculatorButtons from '../CalculatorButtons';

export default function ForexProfitLossCalculator() {
  const [entryPrice, setEntryPrice] = useState('');
  const [exitPrice, setExitPrice] = useState('');
  const [lotSize, setLotSize] = useState('');
  const [positionType, setPositionType] = useState('long');
  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [pipValue, setPipValue] = useState('');
  const [profitLoss, setProfitLoss] = useState('');
  const [pips, setPips] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currencyPairs = [
    'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
    'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'EUR/CHF', 'GBP/CHF', 'AUD/JPY', 'CAD/JPY'
  ];

  const calculateProfitLoss = () => {
    if (!entryPrice || !exitPrice || !lotSize) return;

    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      const entry = parseFloat(entryPrice);
      const exit = parseFloat(exitPrice);
      const lots = parseFloat(lotSize);
      
      let pipsResult = 0;
      let profitLossResult = 0;
      
      if (positionType === 'long') {
        pipsResult = (exit - entry) * 10000; // For 4 decimal places
        if (currencyPair.includes('JPY')) {
          pipsResult = (exit - entry) * 100; // For JPY pairs (2 decimal places)
        }
      } else {
        pipsResult = (entry - exit) * 10000; // For 4 decimal places
        if (currencyPair.includes('JPY')) {
          pipsResult = (entry - exit) * 100; // For JPY pairs (2 decimal places)
        }
      }
      
      // Calculate profit/loss in dollars
      const units = lots * 100000; // Standard lot = 100,000 units
      const pipValuePerUnit = pipValue ? parseFloat(pipValue) : 10; // Default $10 per pip for standard lot
      
      profitLossResult = (pipsResult * pipValuePerUnit * lots);
      
      setPips(pipsResult.toFixed(1));
      setProfitLoss(profitLossResult.toFixed(2));
      setShowResults(true);
      setIsCalculating(false);
    }, 500);
  };

  const resetCalculator = () => {
    setEntryPrice('');
    setExitPrice('');
    setLotSize('');
    setPositionType('long');
    setPipValue('');
    setProfitLoss('');
    setPips('');
    setShowResults(false);
  };

  const getProfitLossColor = () => {
    if (!profitLoss) return 'text-white';
    const amount = parseFloat(profitLoss);
    return amount >= 0 ? 'text-green-400' : 'text-red-400';
  };

  const getProfitLossIcon = () => {
    if (!profitLoss) return null;
    const amount = parseFloat(profitLoss);
    return amount >= 0 ? '📈' : '📉';
  };

  const calculateROI = () => {
    if (!profitLoss || !lotSize) return '0%';
    const profit = parseFloat(profitLoss);
    const lots = parseFloat(lotSize);
    const margin = lots * 1000; // Assuming $1000 margin per lot
    const roi = (profit / margin) * 100;
    return roi.toFixed(2) + '%';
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
          <TrendingUp className="h-8 w-8 text-emerald-400" />
          <h1 className="text-2xl font-bold text-white">Forex Profit & Loss Calculator</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Trade Parameters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Currency Pair
                  </label>
                  <select
                    value={currencyPair}
                    onChange={(e) => setCurrencyPair(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                  >
                    {currencyPairs.map((pair) => (
                      <option key={pair} value={pair}>{pair}</option>
                    ))}
                  </select>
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
                        className="mr-2 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-white">Long (Buy)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="short"
                        checked={positionType === 'short'}
                        onChange={(e) => setPositionType(e.target.value)}
                        className="mr-2 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span className="text-white">Short (Sell)</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Entry Price
                  </label>
                  <input
                    type="number"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(e.target.value)}
                    placeholder="1.0850"
                    step="0.0001"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Exit Price
                  </label>
                  <input
                    type="number"
                    value={exitPrice}
                    onChange={(e) => setExitPrice(e.target.value)}
                    placeholder="1.0900"
                    step="0.0001"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                  />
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
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    1.0 = Standard lot (100,000 units)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pip Value ($)
                  </label>
                  <input
                    type="number"
                    value={pipValue}
                    onChange={(e) => setPipValue(e.target.value)}
                    placeholder="10"
                    step="0.01"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Default: $10 per pip for standard lot
                  </p>
                </div>
              </div>
            </div>

            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculateProfitLoss}
              onClear={resetCalculator}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Profit & Loss Results */}
            <div className={`bg-gray-800 rounded-lg p-6 border border-gray-600 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
              <h3 className="text-lg font-semibold text-white mb-4">Profit & Loss Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Pips:</span>
                  <span className="text-white font-medium">
                    {pips ? `${pips} pips` : '0 pips'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Profit/Loss:</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{getProfitLossIcon()}</span>
                    <span className={`font-bold text-xl ${getProfitLossColor()}`}>
                      {profitLoss ? `$${profitLoss}` : '$0.00'}
                    </span>
                  </div>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Position:</span>
                  <span className="text-white font-medium capitalize">
                    {positionType}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">ROI:</span>
                  <span className="text-white font-medium">
                    {calculateROI()}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Reference */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Reference</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Standard Lot:</span>
                  <span className="text-white">100,000 units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Mini Lot:</span>
                  <span className="text-white">10,000 units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Micro Lot:</span>
                  <span className="text-white">1,000 units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Pip Value (Std):</span>
                  <span className="text-white">$10 per pip</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-gradient-to-br from-emerald-900/20 to-emerald-800/20 border border-emerald-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-emerald-200/80">
                  <p className="font-medium mb-2">Understanding P&L:</p>
                  <ul className="space-y-1 text-emerald-100/80">
                    <li>• Long positions profit when price rises</li>
                    <li>• Short positions profit when price falls</li>
                    <li>• Pip value varies by currency pair and lot size</li>
                    <li>• Always consider spread and commission costs</li>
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

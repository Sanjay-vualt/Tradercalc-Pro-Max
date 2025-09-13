import { useState } from 'react';
import { Shield, Info, AlertTriangle, Calculator } from 'lucide-react';
import CalculatorButtons from '../CalculatorButtons';

export default function ForexMarginCalculator() {
  const [lotSize, setLotSize] = useState('');
  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [leverage, setLeverage] = useState('');
  const [requiredMargin, setRequiredMargin] = useState('');
  const [freeMargin, setFreeMargin] = useState('');
  const [marginLevel, setMarginLevel] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currencyPairs = [
    'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
    'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'EUR/CHF', 'GBP/CHF', 'AUD/JPY', 'CAD/JPY'
  ];

  const leverageOptions = [50, 100, 200, 400, 500, 1000, 2000];

  const calculateMargin = () => {
    if (!lotSize || !leverage) return;

    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      const lots = parseFloat(lotSize);
      const lev = parseFloat(leverage);
      
      // Standard lot = 100,000 units
      const units = lots * 100000;
      
      // For most forex pairs, 1 lot = $100,000
      // Required margin = Contract value / Leverage
      const contractValue = units; // Simplified - in real trading this would be current price
      const margin = contractValue / lev;
      
      setRequiredMargin(margin.toFixed(2));
      
      // Calculate free margin (assuming $10,000 account balance for demo)
      const accountBalance = 10000;
      const free = accountBalance - margin;
      setFreeMargin(free.toFixed(2));
      
      // Calculate margin level
      const level = (accountBalance / margin) * 100;
      setMarginLevel(level.toFixed(2));
      
      setShowResults(true);
      setIsCalculating(false);
    }, 500);
  };

  const resetCalculator = () => {
    setLotSize('');
    setLeverage('');
    setRequiredMargin('');
    setFreeMargin('');
    setMarginLevel('');
    setShowResults(false);
  };

  const getMarginLevelColor = () => {
    if (!marginLevel) return 'text-white';
    const level = parseFloat(marginLevel);
    if (level >= 200) return 'text-green-400';
    if (level >= 150) return 'text-yellow-400';
    if (level >= 100) return 'text-orange-400';
    return 'text-red-400';
  };

  const getMarginLevelStatus = () => {
    if (!marginLevel) return '';
    const level = parseFloat(marginLevel);
    if (level >= 200) return 'Safe';
    if (level >= 150) return 'Good';
    if (level >= 100) return 'Warning';
    return 'Danger';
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
          <Shield className="h-8 w-8 text-purple-400" />
          <h1 className="text-2xl font-bold text-white">Forex Margin Calculator</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Margin Parameters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Currency Pair
                  </label>
                  <select
                    value={currencyPair}
                    onChange={(e) => setCurrencyPair(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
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
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    1.0 = Standard lot (100,000 units)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Leverage
                  </label>
                  <select
                    value={leverage}
                    onChange={(e) => setLeverage(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                  >
                    <option value="">Select Leverage</option>
                    {leverageOptions.map((lev) => (
                      <option key={lev} value={lev}>{lev}:1</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculateMargin}
              onClear={resetCalculator}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Margin Results */}
            <div className={`bg-gray-800 rounded-lg p-6 border border-gray-600 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
              <h3 className="text-lg font-semibold text-white mb-4">Margin Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Required Margin:</span>
                  <span className="text-purple-400 font-bold text-xl">
                    {requiredMargin ? `$${requiredMargin}` : '$0.00'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Free Margin:</span>
                  <span className="text-white font-medium">
                    {freeMargin ? `$${freeMargin}` : '$0.00'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Margin Level:</span>
                  <span className={`font-bold text-xl ${getMarginLevelColor()}`}>
                    {marginLevel ? `${marginLevel}%` : '0%'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Status:</span>
                  <span className={`font-medium ${getMarginLevelColor()}`}>
                    {getMarginLevelStatus()}
                  </span>
                </div>
              </div>
            </div>

            {/* Margin Level Guide */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-white mb-4">Margin Level Guide</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-400">≥200%:</span>
                  <span className="text-white">Safe - Good buffer</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-400">150-199%:</span>
                  <span className="text-white">Good - Monitor closely</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-400">100-149%:</span>
                  <span className="text-white">Warning - Risk of margin call</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400">&lt;100%:</span>
                  <span className="text-white">Danger - Margin call likely</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-gradient-to-br from-purple-900/20 to-purple-800/20 border border-purple-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-purple-200/80">
                  <p className="font-medium mb-2">Understanding Margin:</p>
                  <ul className="space-y-1 text-purple-100/80">
                    <li>• Required margin = Contract value ÷ Leverage</li>
                    <li>• Higher leverage = Lower margin requirement</li>
                    <li>• Higher leverage = Higher risk</li>
                    <li>• Monitor margin level to avoid margin calls</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Warning Section */}
            <div className="bg-gradient-to-br from-yellow-900/20 to-yellow-800/20 border border-yellow-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-200/80">
                  <p className="font-medium mb-1">Risk Warning:</p>
                  <p className="text-yellow-100/80">
                    High leverage can lead to significant losses. Always use proper risk management 
                    and never risk more than you can afford to lose.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

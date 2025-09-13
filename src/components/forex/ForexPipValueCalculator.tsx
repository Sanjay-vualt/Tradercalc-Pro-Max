import { useState } from 'react';
import { TrendingUp, Info, Calculator } from 'lucide-react';
import CalculatorButtons from '../CalculatorButtons';

export default function ForexPipValueCalculator() {
  const [lotSize, setLotSize] = useState('');
  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [accountCurrency, setAccountCurrency] = useState('USD');
  const [pipValue, setPipValue] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const currencyPairs = [
    'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
    'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'EUR/CHF', 'GBP/CHF', 'AUD/JPY', 'CAD/JPY'
  ];

  const accountCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'AUD', 'CAD', 'NZD'];

  const calculatePipValue = () => {
    if (!lotSize) return;

    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      const lots = parseFloat(lotSize);
      let pipValueResult = 0;

      // Standard lot = 100,000 units
      // Mini lot = 10,000 units
      // Micro lot = 1,000 units
      
      if (currencyPair.includes('JPY')) {
        // For JPY pairs, pip value calculation is different
        pipValueResult = (lots * 100000) / 100; // 1 pip = 0.01 for JPY
      } else {
        pipValueResult = (lots * 100000) / 10000; // 1 pip = 0.0001 for other pairs
      }

      setPipValue(pipValueResult.toFixed(2));
      setShowResults(true);
      setIsCalculating(false);
    }, 500);
  };

  const resetCalculator = () => {
    setLotSize('');
    setPipValue('');
    setShowResults(false);
  };

  const getPipValueInAccountCurrency = () => {
    if (!pipValue || !currencyPair) return '0.00';
    
    const baseCurrency = currencyPair.split('/')[0];
    const quoteCurrency = currencyPair.split('/')[1];
    
    // This is a simplified calculation - in real trading, you'd need current exchange rates
    if (accountCurrency === quoteCurrency) {
      return parseFloat(pipValue).toFixed(2);
    } else if (accountCurrency === baseCurrency) {
      // Would need current exchange rate for accurate calculation
      return 'Rate required';
    } else {
      return 'Rate required';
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
          <TrendingUp className="h-8 w-8 text-green-400" />
          <h1 className="text-2xl font-bold text-white">Forex Pip Value Calculator</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Calculation Parameters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Currency Pair
                  </label>
                  <select
                    value={currencyPair}
                    onChange={(e) => setCurrencyPair(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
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
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    1.0 = Standard lot (100,000 units), 0.1 = Mini lot (10,000 units)
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Account Currency
                  </label>
                  <select
                    value={accountCurrency}
                    onChange={(e) => setAccountCurrency(e.target.value)}
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                  >
                    {accountCurrencies.map((currency) => (
                      <option key={currency} value={currency}>{currency}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculatePipValue}
              onClear={resetCalculator}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Pip Value Results */}
            <div className={`bg-gray-800 rounded-lg p-6 border border-gray-600 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
              <h3 className="text-lg font-semibold text-white mb-4">Pip Value Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Pip Value:</span>
                  <span className="text-green-400 font-bold text-xl">
                    {pipValue ? `$${pipValue}` : '$0.00'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">In Account Currency:</span>
                  <span className="text-white font-medium">
                    {getPipValueInAccountCurrency()}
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

            {/* Quick Reference */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Reference</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-300">Standard Lot (1.0):</span>
                  <span className="text-white">100,000 units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Mini Lot (0.1):</span>
                  <span className="text-white">10,000 units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Micro Lot (0.01):</span>
                  <span className="text-white">1,000 units</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Nano Lot (0.001):</span>
                  <span className="text-white">100 units</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-gradient-to-br from-green-900/20 to-green-800/20 border border-green-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-green-200/80">
                  <p className="font-medium mb-2">Understanding Pip Values:</p>
                  <ul className="space-y-1 text-green-100/80">
                    <li>• Pip value varies by currency pair and lot size</li>
                    <li>• JPY pairs have different pip calculations</li>
                    <li>• Standard lot = $10 per pip for most pairs</li>
                    <li>• Use this to calculate potential profits/losses</li>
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

import { useState } from 'react';
import { TrendingUp, Info, Calculator, AlertTriangle } from 'lucide-react';
import CalculatorButtons from '../CalculatorButtons';

export default function ForexSpreadCalculator() {
  const [bidPrice, setBidPrice] = useState('');
  const [askPrice, setAskPrice] = useState('');
  const [lotSize, setLotSize] = useState('');
  const [currencyPair, setCurrencyPair] = useState('EUR/USD');
  const [spreadPips, setSpreadPips] = useState('');
  const [spreadCost, setSpreadCost] = useState('');

  const currencyPairs = [
    'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD',
    'EUR/GBP', 'EUR/JPY', 'GBP/JPY', 'EUR/CHF', 'GBP/CHF', 'AUD/JPY', 'CAD/JPY'
  ];

  const calculateSpread = () => {
    if (!bidPrice || !askPrice || !lotSize) return;

    const bid = parseFloat(bidPrice);
    const ask = parseFloat(askPrice);
    const lots = parseFloat(lotSize);
    
    let pipsResult = 0;
    
    // Calculate spread in pips
    if (currencyPair.includes('JPY')) {
      // For JPY pairs, 1 pip = 0.01
      pipsResult = (ask - bid) * 100;
    } else {
      // For other pairs, 1 pip = 0.0001
      pipsResult = (ask - bid) * 10000;
    }
    
    // Calculate spread cost in dollars
    // Standard lot = 100,000 units, pip value = $10 for most pairs
    const pipValue = currencyPair.includes('JPY') ? 1000 : 10; // $10 per pip for standard lot
    const cost = pipsResult * pipValue * lots;
    
    setSpreadPips(pipsResult.toFixed(1));
    setSpreadCost(cost.toFixed(2));
  };

  const resetCalculator = () => {
    setBidPrice('');
    setAskPrice('');
    setLotSize('');
    setSpreadPips('');
    setSpreadCost('');
  };

  const getSpreadColor = () => {
    if (!spreadPips) return 'text-white';
    const pips = parseFloat(spreadPips);
    if (pips <= 1) return 'text-green-400';
    if (pips <= 3) return 'text-yellow-400';
    if (pips <= 5) return 'text-orange-400';
    return 'text-red-400';
  };

  const getSpreadQuality = () => {
    if (!spreadPips) return '';
    const pips = parseFloat(spreadPips);
    if (pips <= 1) return 'Excellent';
    if (pips <= 3) return 'Good';
    if (pips <= 5) return 'Fair';
    return 'Poor';
  };

  const getSpreadDescription = () => {
    if (!spreadPips) return '';
    const pips = parseFloat(spreadPips);
    if (pips <= 1) return 'Very tight spread, excellent for trading';
    if (pips <= 3) return 'Good spread, suitable for most trading';
    if (pips <= 5) return 'Moderate spread, consider timing';
    return 'Wide spread, may impact profitability';
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <TrendingUp className="h-8 w-8 text-pink-400" />
          <h1 className="text-2xl font-bold text-white">Forex Spread Calculator</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Currency Pair
              </label>
              <select
                value={currencyPair}
                onChange={(e) => setCurrencyPair(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              >
                {currencyPairs.map((pair) => (
                  <option key={pair} value={pair}>{pair}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Bid Price
              </label>
              <input
                type="number"
                value={bidPrice}
                onChange={(e) => setBidPrice(e.target.value)}
                placeholder="1.0850"
                step="0.0001"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">
                Price at which you can sell
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Ask Price
              </label>
              <input
                type="number"
                value={askPrice}
                onChange={(e) => setAskPrice(e.target.value)}
                placeholder="1.0852"
                step="0.0001"
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">
                Price at which you can buy
              </p>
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
                className="w-full px-4 py-3 bg-gray-800 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400 mt-1">
                1.0 = Standard lot (100,000 units)
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={calculateSpread}
                className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200"
              >
                Calculate Spread
              </button>
              <button
                onClick={resetCalculator}
                className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white font-medium rounded-lg transition-colors duration-200"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-white mb-4">Spread Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Spread (Pips):</span>
                  <span className={`font-bold text-xl ${getSpreadColor()}`}>
                    {spreadPips ? `${spreadPips} pips` : '0 pips'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Spread Cost:</span>
                  <span className="text-pink-400 font-bold text-xl">
                    {spreadCost ? `$${spreadCost}` : '$0.00'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Quality:</span>
                  <span className={`font-medium ${getSpreadColor()}`}>
                    {getSpreadQuality()}
                  </span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Units:</span>
                  <span className="text-white font-medium">
                    {lotSize ? (parseFloat(lotSize) * 100000).toLocaleString() : '0'} units
                  </span>
                </div>
              </div>
            </div>

            {/* Spread Description */}
            {spreadPips && (
              <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
                <p className={`text-sm font-medium ${getSpreadColor()}`}>
                  {getSpreadDescription()}
                </p>
              </div>
            )}

            {/* Spread Guide */}
            <div className="bg-gray-800 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold text-white mb-4">Spread Quality Guide</h3>
              
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-green-400">≤1 pip:</span>
                  <span className="text-white">Excellent - Very tight</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-yellow-400">1-3 pips:</span>
                  <span className="text-white">Good - Standard</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-400">3-5 pips:</span>
                  <span className="text-white">Fair - Moderate</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-red-400">&gt;5 pips:</span>
                  <span className="text-white">Poor - Wide</span>
                </div>
              </div>
            </div>

            {/* Info Section */}
            <div className="bg-pink-900/20 border border-pink-700 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-pink-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-pink-200">
                  <p className="font-medium mb-2">Understanding Spread:</p>
                  <ul className="space-y-1 text-pink-100">
                    <li>• Spread = Ask Price - Bid Price</li>
                    <li>• Lower spreads = Better trading conditions</li>
                    <li>• Spread is a cost you pay to enter trades</li>
                    <li>• Major pairs typically have tighter spreads</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Warning Section */}
            <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-yellow-200">
                  <p className="font-medium mb-1">Trading Tip:</p>
                  <p className="text-yellow-100">
                    Always consider the spread cost when calculating potential profits. 
                    Wide spreads can significantly impact your trading profitability, 
                    especially for short-term trades.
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

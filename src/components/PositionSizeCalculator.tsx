import React, { useState, useEffect } from 'react';
import { Target, TrendingUp, TrendingDown } from 'lucide-react';

const PositionSizeCalculator: React.FC = () => {
  const [accountSize, setAccountSize] = useState<string>('10000');
  const [riskPercentage, setRiskPercentage] = useState<string>('2');
  const [entryPrice, setEntryPrice] = useState<string>('45000');
  const [stopLossPrice, setStopLossPrice] = useState<string>('42000');
  const [leverage, setLeverage] = useState<string>('1');
  const [positionType, setPositionType] = useState<'long' | 'short'>('long');

  const [results, setResults] = useState({
    riskAmount: 0,
    positionSize: 0,
    quantity: 0,
    marginRequired: 0,
    stopLossDistance: 0,
    stopLossPercentage: 0
  });

  useEffect(() => {
    calculatePosition();
  }, [accountSize, riskPercentage, entryPrice, stopLossPrice, leverage, positionType]);

  const calculatePosition = () => {
    const account = parseFloat(accountSize);
    const risk = parseFloat(riskPercentage);
    const entry = parseFloat(entryPrice);
    const stopLoss = parseFloat(stopLossPrice);
    const lev = parseFloat(leverage);

    if (account > 0 && risk > 0 && entry > 0 && stopLoss > 0 && lev > 0) {
      const riskAmount = (account * risk) / 100;
      
      let stopLossDistance;
      if (positionType === 'long') {
        stopLossDistance = entry - stopLoss;
      } else {
        stopLossDistance = stopLoss - entry;
      }

      const stopLossPercentage = (stopLossDistance / entry) * 100;
      const positionSize = riskAmount / (stopLossDistance / entry);
      const quantity = positionSize / entry;
      const marginRequired = positionSize / lev;

      setResults({
        riskAmount,
        positionSize,
        quantity,
        marginRequired,
        stopLossDistance,
        stopLossPercentage
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <Target className="h-6 w-6 text-blue-400" />
          <h2 className="text-2xl font-bold">Position Size Calculator</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Position Type</label>
              <div className="flex space-x-3">
                <button
                  onClick={() => setPositionType('long')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                    positionType === 'long'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Long</span>
                </button>
                <button
                  onClick={() => setPositionType('short')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                    positionType === 'short'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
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
                placeholder="10000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Risk Percentage (%)</label>
              <input
                type="number"
                step="0.1"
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
                placeholder="45000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Stop Loss Price ($)</label>
              <input
                type="number"
                value={stopLossPrice}
                onChange={(e) => setStopLossPrice(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="42000"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Leverage (x)</label>
              <input
                type="number"
                value={leverage}
                onChange={(e) => setLeverage(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="1"
              />
            </div>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Position Details</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Risk Amount</span>
                  <span className="text-red-400 font-semibold">
                    ${results.riskAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Position Size</span>
                  <span className="text-white font-semibold">
                    ${results.positionSize.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Quantity</span>
                  <span className="text-white font-semibold">
                    {results.quantity.toFixed(6)} units
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Margin Required</span>
                  <span className="text-blue-400 font-semibold">
                    ${results.marginRequired.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Stop Loss Distance</span>
                  <span className="text-gray-300 font-semibold">
                    ${results.stopLossDistance.toFixed(2)} ({results.stopLossPercentage.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Risk Metrics */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
                <div className="text-sm text-gray-400 mb-1">Risk/Reward</div>
                <div className="text-xl font-bold text-blue-400">1:3</div>
                <div className="text-xs text-gray-500">Recommended minimum</div>
              </div>
              
              <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
                <div className="text-sm text-gray-400 mb-1">Win Rate Needed</div>
                <div className="text-xl font-bold text-yellow-400">25%</div>
                <div className="text-xs text-gray-500">To break even</div>
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-blue-900/20 to-purple-900/20 border border-blue-600/30 rounded-lg p-4">
              <h4 className="font-semibold text-blue-300 mb-2">Position Sizing Tips</h4>
              <ul className="text-sm text-blue-200/80 space-y-1">
                <li>• Never risk more than 1-3% per trade</li>
                <li>• Always set stop losses before entering</li>
                <li>• Consider reducing size in volatile markets</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PositionSizeCalculator;
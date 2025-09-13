import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Plus, X, Info, DollarSign, Hash, BarChart3 } from 'lucide-react';

interface ForexEntry {
  id: string;
  price: number;
  lotSize: number;
  positionValue: number;
}

interface ForexCalculatorProps {
  className?: string;
}

interface CurrencyPair {
  symbol: string;
  name: string;
  pipValue: number;
  pipPosition: number; // decimal places for pip calculation
}

const CURRENCY_PAIRS: CurrencyPair[] = [
  { symbol: 'EUR/USD', name: 'Euro/US Dollar', pipValue: 10, pipPosition: 4 },
  { symbol: 'GBP/USD', name: 'British Pound/US Dollar', pipValue: 10, pipPosition: 4 },
  { symbol: 'USD/JPY', name: 'US Dollar/Japanese Yen', pipValue: 10, pipPosition: 2 },
  { symbol: 'USD/CHF', name: 'US Dollar/Swiss Franc', pipValue: 10, pipPosition: 4 },
  { symbol: 'AUD/USD', name: 'Australian Dollar/US Dollar', pipValue: 10, pipPosition: 4 },
  { symbol: 'USD/CAD', name: 'US Dollar/Canadian Dollar', pipValue: 10, pipPosition: 4 },
  { symbol: 'NZD/USD', name: 'New Zealand Dollar/US Dollar', pipValue: 10, pipPosition: 4 },
  { symbol: 'EUR/GBP', name: 'Euro/British Pound', pipValue: 10, pipPosition: 4 },
  { symbol: 'EUR/JPY', name: 'Euro/Japanese Yen', pipValue: 10, pipPosition: 2 },
  { symbol: 'GBP/JPY', name: 'British Pound/Japanese Yen', pipValue: 10, pipPosition: 2 }
];

const LOT_SIZES = [
  { value: 0.01, label: '0.01 (Micro Lot)', units: 1000 },
  { value: 0.1, label: '0.1 (Mini Lot)', units: 10000 },
  { value: 1, label: '1.0 (Standard Lot)', units: 100000 }
];

const ForexTradeCalculator: React.FC<ForexCalculatorProps> = ({ className = '' }) => {
  // Basic States
  const [selectedPair, setSelectedPair] = useState<CurrencyPair>(CURRENCY_PAIRS[0]);
  const [accountCurrency, setAccountCurrency] = useState<string>('USD');
  const [accountBalance, setAccountBalance] = useState<string>('10000');
  const [riskPercentage, setRiskPercentage] = useState<number>(2);
  const [leverage, setLeverage] = useState<number>(100);
  const [spread, setSpread] = useState<number>(1.5);
  
  // Position States
  const [positionType, setPositionType] = useState<'buy' | 'sell'>('buy');
  const [entries, setEntries] = useState<ForexEntry[]>([
    { id: '1', price: 0, lotSize: 0.1, positionValue: 0 }
  ]);
  const [exits, setExits] = useState<ForexEntry[]>([
    { id: '1', price: 0, lotSize: 0.1, positionValue: 0 }
  ]);
  
  // Input method
  const [inputMethod, setInputMethod] = useState<'lotSize' | 'positionValue'>('lotSize');
  
  // Results
  const [results, setResults] = useState({
    totalLotSize: 0,
    totalPositionValue: 0,
    requiredMargin: 0,
    pipValue: 0,
    profitLoss: 0,
    profitLossPips: 0,
    profitLossPercentage: 0,
    spreadCost: 0,
    averageEntryPrice: 0,
    averageExitPrice: 0,
    riskReward: 0,
    marginLevel: 0
  });
  
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Helper functions
  const formatPrice = (price: number, pair: CurrencyPair): string => {
    return price.toFixed(pair.pipPosition);
  };

  const calculatePips = (entryPrice: number, exitPrice: number, pair: CurrencyPair): number => {
    const priceDiff = positionType === 'buy' ? exitPrice - entryPrice : entryPrice - exitPrice;
    return priceDiff * Math.pow(10, pair.pipPosition);
  };

  const addEntry = () => {
    const newEntry: ForexEntry = {
      id: Date.now().toString(),
      price: 0,
      lotSize: 0.1,
      positionValue: 0
    };
    setEntries([...entries, newEntry]);
  };

  const addExit = () => {
    const newExit: ForexEntry = {
      id: Date.now().toString(),
      price: 0,
      lotSize: 0.1,
      positionValue: 0
    };
    setExits([...exits, newExit]);
  };

  const updateEntry = (id: string, field: 'price' | 'lotSize' | 'positionValue', value: number) => {
    setEntries(entries.map(entry => {
      if (entry.id === id) {
        const updated = { ...entry, [field]: value };
        
        // Auto-calculate related fields
        if (field === 'lotSize' && value > 0) {
          updated.positionValue = value * 100000; // Standard lot = 100,000 units
        } else if (field === 'positionValue' && value > 0) {
          updated.lotSize = value / 100000;
        }
        
        return updated;
      }
      return entry;
    }));
  };

  const updateExit = (id: string, field: 'price' | 'lotSize' | 'positionValue', value: number) => {
    setExits(exits.map(exit => {
      if (exit.id === id) {
        const updated = { ...exit, [field]: value };
        
        // Auto-calculate related fields
        if (field === 'lotSize' && value > 0) {
          updated.positionValue = value * 100000;
        } else if (field === 'positionValue' && value > 0) {
          updated.lotSize = value / 100000;
        }
        
        return updated;
      }
      return exit;
    }));
  };

  const removeEntry = (id: string) => {
    if (entries.length > 1) {
      setEntries(entries.filter(entry => entry.id !== id));
    }
  };

  const removeExit = (id: string) => {
    if (exits.length > 1) {
      setExits(exits.filter(exit => exit.id !== id));
    }
  };

  const calculateResults = () => {
    setIsCalculating(true);
    
    setTimeout(() => {
      // Calculate totals
      let totalEntryValue = 0;
      let totalEntryLots = 0;
      let weightedEntryPrice = 0;
      
      entries.forEach(entry => {
        if (entry.price > 0 && entry.lotSize > 0) {
          totalEntryLots += entry.lotSize;
          const value = entry.lotSize * entry.price * 100000;
          totalEntryValue += value;
          weightedEntryPrice += entry.price * entry.lotSize;
        }
      });
      
      const avgEntryPrice = totalEntryLots > 0 ? weightedEntryPrice / totalEntryLots : 0;
      
      let totalExitValue = 0;
      let totalExitLots = 0;
      let weightedExitPrice = 0;
      
      exits.forEach(exit => {
        if (exit.price > 0 && exit.lotSize > 0) {
          totalExitLots += exit.lotSize;
          const value = exit.lotSize * exit.price * 100000;
          totalExitValue += value;
          weightedExitPrice += exit.price * exit.lotSize;
        }
      });
      
      const avgExitPrice = totalExitLots > 0 ? weightedExitPrice / totalExitLots : 0;
      
      // Calculate P&L
      const pips = avgEntryPrice > 0 && avgExitPrice > 0 ? 
        calculatePips(avgEntryPrice, avgExitPrice, selectedPair) : 0;
      
      const pipValueForCalc = selectedPair.pipValue * Math.min(totalEntryLots, totalExitLots);
      const profitLoss = pips * pipValueForCalc;
      
      // Calculate margin and other metrics
      const requiredMargin = (totalEntryLots * 100000) / leverage;
      const balance = parseFloat(accountBalance) || 0;
      const marginLevel = balance > 0 ? (balance / requiredMargin) * 100 : 0;
      const spreadCost = spread * pipValueForCalc;
      const netProfitLoss = profitLoss - spreadCost;
      const profitLossPercentage = balance > 0 ? (netProfitLoss / balance) * 100 : 0;
      
      setResults({
        totalLotSize: totalEntryLots,
        totalPositionValue: totalEntryValue,
        requiredMargin,
        pipValue: pipValueForCalc,
        profitLoss: netProfitLoss,
        profitLossPips: pips,
        profitLossPercentage,
        spreadCost,
        averageEntryPrice: avgEntryPrice,
        averageExitPrice: avgExitPrice,
        riskReward: 0,
        marginLevel
      });
      
      setShowResults(true);
      setIsCalculating(false);
    }, 500);
  };

  const clearInputs = () => {
    setEntries([{ id: '1', price: 0, lotSize: 0.1, positionValue: 0 }]);
    setExits([{ id: '1', price: 0, lotSize: 0.1, positionValue: 0 }]);
    setAccountBalance('10000');
    setRiskPercentage(2);
    setLeverage(100);
    setSpread(1.5);
    setShowResults(false);
  };

  const trimZeros = (num: number, decimals: number = 2) => {
    if (isNaN(num)) return '0';
    let str = num.toFixed(decimals);
    str = str.replace(/\.0+$|(?<=\.[0-9]*[1-9])0+$/, '');
    if (str.endsWith('.')) str = str.slice(0, -1);
    return str;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <BarChart3 className="h-6 w-6 text-green-400" />
          <h2 className="text-2xl font-bold">Forex Trade Calculator</h2>
        </div>

        {/* Account Settings */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium mb-2">Currency Pair</label>
            <select
              value={selectedPair.symbol}
              onChange={e => setSelectedPair(CURRENCY_PAIRS.find(p => p.symbol === e.target.value) || CURRENCY_PAIRS[0])}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500"
            >
              {CURRENCY_PAIRS.map(pair => (
                <option key={pair.symbol} value={pair.symbol}>
                  {pair.symbol}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Account Balance ($)</label>
            <input
              type="number"
              value={accountBalance}
              onChange={e => setAccountBalance(e.target.value)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500"
              placeholder="10000"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Leverage (1:{leverage})</label>
            <input
              type="range"
              min="1"
              max="500"
              value={leverage}
              onChange={e => setLeverage(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-600 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Spread (pips)</label>
            <input
              type="number"
              step="0.1"
              value={spread}
              onChange={e => setSpread(parseFloat(e.target.value) || 0)}
              className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500"
              placeholder="1.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            {/* Position Type */}
            <div>
              <label className="block text-sm font-medium mb-2">Position Type</label>
              <div className="flex space-x-3">
                <button
                  onClick={() => setPositionType('buy')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                    positionType === 'buy'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>Buy (Long)</span>
                </button>
                <button
                  onClick={() => setPositionType('sell')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                    positionType === 'sell'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  <TrendingDown className="h-4 w-4" />
                  <span>Sell (Short)</span>
                </button>
              </div>
            </div>

            {/* Input Method */}
            <div>
              <label className="block text-sm font-medium mb-2">Input Method</label>
              <div className="flex space-x-3">
                <button
                  onClick={() => setInputMethod('lotSize')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    inputMethod === 'lotSize'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Lot Size
                </button>
                <button
                  onClick={() => setInputMethod('positionValue')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    inputMethod === 'positionValue'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Position Value
                </button>
              </div>
            </div>

            {/* Entries */}
            <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Entry Orders</h4>
                <button
                  onClick={addEntry}
                  className="flex items-center space-x-2 px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Entry</span>
                </button>
              </div>
              <div className="space-y-3">
                {entries.map((entry, idx) => (
                  <div key={entry.id} className="flex space-x-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-medium mb-1">Entry Price</label>
                      <input
                        type="number"
                        step={selectedPair.pipPosition === 4 ? "0.0001" : "0.01"}
                        value={entry.price || ''}
                        onChange={e => updateEntry(entry.id, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500"
                        placeholder={selectedPair.symbol.includes('JPY') ? '110.25' : '1.1850'}
                      />
                    </div>
                    {inputMethod === 'lotSize' ? (
                      <div className="flex-1">
                        <label className="block text-xs font-medium mb-1">Lot Size</label>
                        <input
                          type="number"
                          step="0.01"
                          value={entry.lotSize || ''}
                          onChange={e => updateEntry(entry.id, 'lotSize', parseFloat(e.target.value) || 0)}
                          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500"
                          placeholder="0.1"
                        />
                      </div>
                    ) : (
                      <div className="flex-1">
                        <label className="block text-xs font-medium mb-1">Position Value</label>
                        <input
                          type="number"
                          value={entry.positionValue || ''}
                          onChange={e => updateEntry(entry.id, 'positionValue', parseFloat(e.target.value) || 0)}
                          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-green-500"
                          placeholder="10000"
                        />
                      </div>
                    )}
                    {entries.length > 1 && (
                      <button
                        onClick={() => removeEntry(entry.id)}
                        className="ml-2 text-red-400 hover:text-red-300"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Exits */}
            <div className="bg-gray-900 rounded-lg p-4 border border-gray-600">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold">Exit Orders</h4>
                <button
                  onClick={addExit}
                  className="flex items-center space-x-2 px-3 py-1 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Exit</span>
                </button>
              </div>
              <div className="space-y-3">
                {exits.map((exit, idx) => (
                  <div key={exit.id} className="flex space-x-2 items-end">
                    <div className="flex-1">
                      <label className="block text-xs font-medium mb-1">Exit Price</label>
                      <input
                        type="number"
                        step={selectedPair.pipPosition === 4 ? "0.0001" : "0.01"}
                        value={exit.price || ''}
                        onChange={e => updateExit(exit.id, 'price', parseFloat(e.target.value) || 0)}
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-red-500"
                        placeholder={selectedPair.symbol.includes('JPY') ? '111.25' : '1.1950'}
                      />
                    </div>
                    {inputMethod === 'lotSize' ? (
                      <div className="flex-1">
                        <label className="block text-xs font-medium mb-1">Lot Size</label>
                        <input
                          type="number"
                          step="0.01"
                          value={exit.lotSize || ''}
                          onChange={e => updateExit(exit.id, 'lotSize', parseFloat(e.target.value) || 0)}
                          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-red-500"
                          placeholder="0.1"
                        />
                      </div>
                    ) : (
                      <div className="flex-1">
                        <label className="block text-xs font-medium mb-1">Position Value</label>
                        <input
                          type="number"
                          value={exit.positionValue || ''}
                          onChange={e => updateExit(exit.id, 'positionValue', parseFloat(e.target.value) || 0)}
                          className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-red-500"
                          placeholder="10000"
                        />
                      </div>
                    )}
                    {exits.length > 1 && (
                      <button
                        onClick={() => removeExit(exit.id)}
                        className="ml-2 text-red-400 hover:text-red-300"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Calculate Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={calculateResults}
                disabled={isCalculating}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white py-3 px-4 rounded-lg font-semibold transition-colors flex items-center justify-center space-x-2"
              >
                <DollarSign className="h-5 w-5" />
                <span>{isCalculating ? 'Calculating...' : 'Calculate Trade'}</span>
              </button>
              <button
                onClick={clearInputs}
                className="bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 rounded-lg font-semibold transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Results Section */}
          <div className={`space-y-6 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Trade Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Currency Pair</span>
                  <span className="text-white font-semibold">{selectedPair.symbol}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Total Lot Size</span>
                  <span className="text-white font-semibold">{trimZeros(results.totalLotSize, 2)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Required Margin</span>
                  <span className="text-white font-semibold">${trimZeros(results.requiredMargin, 2)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Margin Level</span>
                  <span className={`font-semibold ${results.marginLevel >= 100 ? 'text-green-400' : 'text-red-400'}`}>
                    {trimZeros(results.marginLevel, 1)}%
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Pip Value</span>
                  <span className="text-white font-semibold">${trimZeros(results.pipValue, 2)} per pip</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Spread Cost</span>
                  <span className="text-red-400 font-semibold">${trimZeros(results.spreadCost, 2)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Profit/Loss (Pips)</span>
                  <span className={`font-semibold ${results.profitLossPips >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {results.profitLossPips > 0 ? '+' : ''}{trimZeros(results.profitLossPips, 1)} pips
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Net Profit/Loss</span>
                  <span className={`font-semibold ${results.profitLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {results.profitLoss > 0 ? '+' : ''}${trimZeros(results.profitLoss, 2)}
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">ROI</span>
                  <span className={`font-semibold ${results.profitLossPercentage >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {results.profitLossPercentage > 0 ? '+' : ''}{trimZeros(results.profitLossPercentage, 2)}%
                  </span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Average Entry</span>
                  <span className="text-white font-semibold">{formatPrice(results.averageEntryPrice, selectedPair)}</span>
                </div>

                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Average Exit</span>
                  <span className="text-white font-semibold">{formatPrice(results.averageExitPrice, selectedPair)}</span>
                </div>
              </div>
            </div>

            {/* Information Notice */}
            <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border border-blue-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-blue-200/80">
                    ℹ️ Results are estimates based on current inputs. Actual trading costs may vary due to slippage, overnight fees, and market conditions.
                  </p>
                </div>
              </div>
            </div>

            {/* Forex Trading Tips */}
            <div className="bg-gradient-to-br from-green-900/20 to-green-800/20 border border-green-600/30 rounded-lg p-4">
              <h4 className="font-semibold text-green-300 mb-2">Forex Trading Tips</h4>
              <ul className="text-sm text-green-200/80 space-y-1">
                <li>• Never risk more than 2-3% of your account on a single trade</li>
                <li>• Always use stop losses to limit potential losses</li>
                <li>• Consider economic news and events that may impact currency pairs</li>
                <li>• Monitor correlation between currency pairs in your portfolio</li>
                <li>• Be aware of overnight swap rates for positions held longer than a day</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForexTradeCalculator;

import React, { useState } from 'react';
import { Calculator, TrendingUp, Info } from 'lucide-react';
import CalculatorButtons from './CalculatorButtons';
import AnimatedNumber from './AnimatedNumber';
import { smoothScrollToResults } from '../utils/smoothScroll';

const TokenPriceCalculator: React.FC = () => {
  const [marketCap, setMarketCap] = useState('');
  const [circulatingSupply, setCirculatingSupply] = useState('');
  const [maxSupply, setMaxSupply] = useState('');
  const [targetMarketCap, setTargetMarketCap] = useState('');
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [results, setResults] = useState({
    currentPrice: 0,
    targetPrice: 0,
    roi: 0,
    marketCapTier: '',
    supplyType: '',
    tokensPerDollar: 0,
    dilutedMarketCap: 0
  });

  const performCalculation = () => {
    const mcap = parseValue(marketCap);
    const circSupply = parseValue(circulatingSupply);
    const maxSup = parseValue(maxSupply);
    const targetMcap = parseValue(targetMarketCap);
    
    const currentPrice = circSupply > 0 ? mcap / circSupply : 0;
    const targetPrice = targetMcap > 0 && circSupply > 0 ? targetMcap / circSupply : 0;
    const roi = currentPrice > 0 && targetPrice > 0 ? ((targetPrice - currentPrice) / currentPrice) * 100 : 0;
    
    const marketCapTier = getMarketCapTier(mcap);
    const tokensPerDollar = currentPrice > 0 ? 1 / currentPrice : 0;
    const dilutedMarketCap = currentPrice > 0 && maxSup > 0 ? currentPrice * maxSup : 0;
    
    setResults({
      currentPrice,
      targetPrice,
      roi,
      marketCapTier,
      tokensPerDollar,
      dilutedMarketCap
    });
  };

  const handleCalculate = () => {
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

  const clearInputs = () => {
    setMarketCap('');
    setCirculatingSupply('');
    setMaxSupply('');
    setTargetMarketCap('');
    setResults({
      currentPrice: 0,
      targetPrice: 0,
      roi: 0,
      marketCapTier: '',
      tokensPerDollar: 0,
      dilutedMarketCap: 0
    });
    setShowResults(false);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1e12) return (num / 1e12).toFixed(2) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
    return num.toFixed(2);
  };

  const parseValue = (value: string): number => {
    const cleanValue = value.replace(/,/g, '');
    const multiplier = cleanValue.slice(-1).toUpperCase();
    const numValue = parseFloat(cleanValue.slice(0, -1));
    
    switch (multiplier) {
      case 'K': return numValue * 1e3;
      case 'M': return numValue * 1e6;
      case 'B': return numValue * 1e9;
      case 'T': return numValue * 1e12;
      default: return parseFloat(cleanValue) || 0;
    }
  };

  const getMarketCapTier = (mcap: number): string => {
    if (mcap >= 10e9) return 'Mega Cap (>$10B)';
    if (mcap >= 2e9) return 'Large Cap ($2B-$10B)';
    if (mcap >= 300e6) return 'Mid Cap ($300M-$2B)';
    if (mcap >= 50e6) return 'Small Cap ($50M-$300M)';
    return 'Micro Cap (<$50M)';
  };

  const getSupplyType = (supply: number): string => {
    if (supply >= 1e12) return 'High Supply';
    if (supply >= 1e9) return 'Medium Supply';
    if (supply >= 1e6) return 'Low Supply';
    return 'Ultra Low Supply';
  };

  const setQuickValue = (field: 'marketCap' | 'tokenSupply', value: string) => {
    if (field === 'marketCap') {
      setMarketCap(value);
    } else {
      setCirculatingSupply(value);
    }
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
          <Calculator className="h-6 w-6 text-blue-400" />
          <h2 className="text-2xl font-bold">Token Price Calculator</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Market Cap ($)</label>
              <input
                type="text"
                value={marketCap}
                onChange={(e) => setMarketCap(e.target.value)}
                placeholder="Enter current market cap"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {/* For the quick selection button container, reduce margin-top and remove extra padding/border-radius if present */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['10M', '100M', '1B', '10B', '1T'].map((value) => (
                  <button
                    key={value}
                    onClick={() => setQuickValue('marketCap', value)}
                    className="h-7 w-11 min-w-[2.75rem] md:w-14 md:min-w-[3.5rem] px-0 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors flex items-center justify-center"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Circulating Supply</label>
              <input
                type="text"
                value={circulatingSupply}
                onChange={(e) => setCirculatingSupply(e.target.value)}
                placeholder="Enter circulating supply"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {/* For the quick selection button container, reduce margin-top and remove extra padding/border-radius if present */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['10M', '100M', '1B', '10B', '1T'].map((value) => (
                  <button
                    key={value}
                    onClick={() => setQuickValue('tokenSupply', value)}
                    className="h-7 w-11 min-w-[2.75rem] md:w-14 md:min-w-[3.5rem] px-0 bg-green-600 hover:bg-green-700 text-white text-xs rounded transition-colors flex items-center justify-center"
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Max Supply</label>
              <input
                type="text"
                value={maxSupply}
                onChange={(e) => setMaxSupply(e.target.value)}
                placeholder="Enter max supply"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Target Market Cap ($) - Optional</label>
              <input
                type="text"
                value={targetMarketCap}
                onChange={(e) => setTargetMarketCap(e.target.value)}
                placeholder="Enter target market cap"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

              {/* Calculator Buttons */}
              <CalculatorButtons
                onCalculate={handleCalculate}
                onClear={clearInputs}
                isCalculating={isCalculating}
                className="mb-6"
              />
            </div>



          {/* Results Section */}
          <div id="results-section" className={`space-y-6 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
            {/* Price Analysis */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-400" />
                <span>Price Analysis</span>
              </h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Current Price</span>
                  <span className="text-green-400 font-semibold text-sm">
                    ${trimZeros(results.currentPrice, 8)}
                  </span>
                </div>

                {results.targetPrice > 0 && (
                  <>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Target Price</span>
                      <span className="text-blue-400 font-semibold text-sm">
                        ${trimZeros(results.targetPrice, 8)} (<span className={`font-semibold ${results.roi >= 0 ? 'text-green-400' : 'text-red-400'}`}>{results.roi >= 0 ? '+' : ''}{trimZeros(Math.abs(results.roi), 2)}%</span>)
                      </span>
                    </div>
                  </>
                )}



                {results.dilutedMarketCap > 0 && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-700">
                    <span className="text-gray-400">Diluted MC</span>
                    <span className="text-yellow-400 font-semibold text-sm">
                      ${formatNumber(results.dilutedMarketCap)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Market Cap Tiers */}
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Market Analysis</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800 rounded-lg p-4">
                  <div className="text-sm text-gray-400 mb-1">Market Cap Tier</div>
                  <div className="text-sm font-bold text-purple-400">{results.marketCapTier}</div>
                </div>
                
                {/* Removed Supply Type display */}
              </div>

              <div className="mt-4 space-y-2 text-sm text-gray-400">
                <div className="flex justify-between">
                  <span>Micro Cap:</span>
                  <span>&lt;$50M</span>
                </div>
                <div className="flex justify-between">
                  <span>Small Cap:</span>
                  <span>$50M - $300M</span>
                </div>
                <div className="flex justify-between">
                  <span>Mid Cap:</span>
                  <span>$300M - $2B</span>
                </div>
                <div className="flex justify-between">
                  <span>Large Cap:</span>
                  <span>$2B - $10B</span>
                </div>
                <div className="flex justify-between">
                  <span>Mega Cap:</span>
                  <span>&gt;$10B</span>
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

export default TokenPriceCalculator;
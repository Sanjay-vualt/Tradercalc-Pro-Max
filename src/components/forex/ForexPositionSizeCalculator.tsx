import { useState } from 'react';
import { Calculator, Info, AlertTriangle, RotateCcw } from 'lucide-react';
import CalculatorButtons from '../CalculatorButtons';

export default function ForexPositionSizeCalculator() {
  const [accountBalance, setAccountBalance] = useState('');
  const [riskPercentage, setRiskPercentage] = useState('');
  const [stopLossPips, setStopLossPips] = useState('');
  const [pipValue, setPipValue] = useState('');
  const [lotSize, setLotSize] = useState('');
  const [isCalculating, setIsCalculating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const calculatePositionSize = () => {
    if (!accountBalance || !riskPercentage || !stopLossPips || !pipValue) {
      return;
    }

    setIsCalculating(true);
    
    // Simulate calculation delay for better UX
    setTimeout(() => {
      const balance = parseFloat(accountBalance);
      const risk = parseFloat(riskPercentage) / 100;
      const stopLoss = parseFloat(stopLossPips);
      const pipVal = parseFloat(pipValue);

      // Calculate risk amount in dollars
      const riskAmount = balance * risk;
      
      // Calculate position size in lots
      const positionSize = riskAmount / (stopLoss * pipVal);
      
      setLotSize(positionSize.toFixed(2));
      setShowResults(true);
      setIsCalculating(false);
    }, 500);
  };

  const resetCalculator = () => {
    setAccountBalance('');
    setRiskPercentage('');
    setStopLossPips('');
    setPipValue('');
    setLotSize('');
    setShowResults(false);
  };

  const formatNumber = (num: number): string => {
    if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  const trimZeros = (num: number, decimals: number = 8) => {
    if (isNaN(num)) return '0';
    let str = num.toFixed(decimals);
    str = str.replace(/\.0+$|(?<=\.[0-9]*[1-9])0+$/, '');
    if (str.endsWith('.')) str = str.slice(0, -1);
    return str;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <Calculator className="h-8 w-8 text-blue-400" />
          <h1 className="text-2xl font-bold text-white">Forex Position Size Calculator</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Position Parameters</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Account Balance ($)
                  </label>
                  <input
                    type="number"
                    value={accountBalance}
                    onChange={(e) => setAccountBalance(e.target.value)}
                    placeholder="10000"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Risk Percentage (%)
                  </label>
                  <input
                    type="number"
                    value={riskPercentage}
                    onChange={(e) => setRiskPercentage(e.target.value)}
                    placeholder="2"
                    step="0.1"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Stop Loss (Pips)
                  </label>
                  <input
                    type="number"
                    value={stopLossPips}
                    onChange={(e) => setStopLossPips(e.target.value)}
                    placeholder="50"
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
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
                    className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Calculator Buttons */}
            <CalculatorButtons
              onCalculate={calculatePositionSize}
              onClear={resetCalculator}
              isCalculating={isCalculating}
              className="mb-6"
            />
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Position Size Results */}
            <div className={`bg-gray-800 rounded-lg p-6 border border-gray-600 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
              <h3 className="text-lg font-semibold text-white mb-4">Position Size Results</h3>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Risk Amount:</span>
                  <span className="text-white font-semibold">
                    ${accountBalance && riskPercentage ? formatNumber(parseFloat(accountBalance) * parseFloat(riskPercentage) / 100) : '0.00'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Position Size:</span>
                  <span className="text-blue-400 font-bold text-xl">
                    {lotSize ? `${lotSize} lots` : '0.00 lots'}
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

            {/* Info Section */}
            <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border border-blue-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-200/80">
                  <p className="font-medium mb-2">How to use:</p>
                  <ul className="space-y-1 text-blue-100/80">
                    <li>• Enter your account balance</li>
                    <li>• Set your risk percentage (1-2% recommended)</li>
                    <li>• Input your stop loss in pips</li>
                    <li>• Enter the pip value for your currency pair</li>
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
                    This calculator helps manage risk but doesn't guarantee profits. 
                    Always use proper risk management and consider consulting a financial advisor.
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

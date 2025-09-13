import React, { useState } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Plus, X } from 'lucide-react';

interface CryptoData {
  id: string;
  name: string;
  marketCap: number;
  price: number;
  change24h: number;
  symbol: string;
}

const MarketCapComparison: React.FC = () => {
  const [cryptoList, setCryptoList] = useState<CryptoData[]>([
    { id: '1', name: 'Bitcoin', symbol: 'BTC', marketCap: 800000000000, price: 45000, change24h: 2.5 },
    { id: '2', name: 'Ethereum', symbol: 'ETH', marketCap: 300000000000, price: 2500, change24h: -1.2 },
    { id: '3', name: 'Solana', symbol: 'SOL', marketCap: 50000000000, price: 120, change24h: 5.8 },
  ]);

  const [newCrypto, setNewCrypto] = useState({
    name: '',
    symbol: '',
    marketCap: '',
    price: '',
    change24h: ''
  });

  const [showAddForm, setShowAddForm] = useState(false);

  const addCrypto = () => {
    if (newCrypto.name && newCrypto.marketCap && newCrypto.price) {
      const crypto: CryptoData = {
        id: Date.now().toString(),
        name: newCrypto.name,
        symbol: newCrypto.symbol.toUpperCase(),
        marketCap: parseFloat(newCrypto.marketCap),
        price: parseFloat(newCrypto.price),
        change24h: parseFloat(newCrypto.change24h) || 0
      };
      
      setCryptoList([...cryptoList, crypto]);
      setNewCrypto({ name: '', symbol: '', marketCap: '', price: '', change24h: '' });
      setShowAddForm(false);
    }
  };

  const removeCrypto = (id: string) => {
    setCryptoList(cryptoList.filter(crypto => crypto.id !== id));
  };

  const formatMarketCap = (mcap: number): string => {
    if (mcap >= 1e12) return `$${(mcap / 1e12).toFixed(2)}T`;
    if (mcap >= 1e9) return `$${(mcap / 1e9).toFixed(2)}B`;
    if (mcap >= 1e6) return `$${(mcap / 1e6).toFixed(2)}M`;
    return `$${mcap.toFixed(2)}`;
  };

  const formatPrice = (price: number): string => {
    if (price >= 1000) return `$${price.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    if (price >= 1) return `$${price.toFixed(2)}`;
    if (price >= 0.01) return `$${price.toFixed(4)}`;
    return `$${price.toFixed(8)}`;
  };

  const maxMarketCap = Math.max(...cryptoList.map(c => c.marketCap));
  const sortedCryptos = [...cryptoList].sort((a, b) => b.marketCap - a.marketCap);

  const calculateROI = (currentPrice: number, targetMarketCap: number, currentMarketCap: number) => {
    const targetPrice = (currentPrice * targetMarketCap) / currentMarketCap;
    return ((targetPrice - currentPrice) / currentPrice) * 100;
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <BarChart3 className="h-6 w-6 text-purple-400" />
            <h2 className="text-2xl font-bold">Market Cap Comparison</h2>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Crypto</span>
          </button>
        </div>

        {/* Add Crypto Form */}
        {showAddForm && (
          <div className="bg-gray-900 rounded-lg p-4 mb-6 border border-gray-600">
            <h3 className="font-semibold mb-4">Add New Cryptocurrency</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <input
                type="text"
                placeholder="Name (e.g., Bitcoin)"
                value={newCrypto.name}
                onChange={(e) => setNewCrypto({ ...newCrypto, name: e.target.value })}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Symbol (e.g., BTC)"
                value={newCrypto.symbol}
                onChange={(e) => setNewCrypto({ ...newCrypto, symbol: e.target.value })}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Market Cap"
                value={newCrypto.marketCap}
                onChange={(e) => setNewCrypto({ ...newCrypto, marketCap: e.target.value })}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="Price"
                value={newCrypto.price}
                onChange={(e) => setNewCrypto({ ...newCrypto, price: e.target.value })}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="number"
                placeholder="24h Change %"
                value={newCrypto.change24h}
                onChange={(e) => setNewCrypto({ ...newCrypto, change24h: e.target.value })}
                className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex space-x-3 mt-4">
              <button
                onClick={addCrypto}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Market Cap Chart */}
        <div className="bg-gray-900 rounded-lg p-6 mb-6 border border-gray-600">
          <h3 className="text-lg font-semibold mb-4">Market Cap Visualization</h3>
          <div className="space-y-4">
            {sortedCryptos.map((crypto, index) => (
              <div key={crypto.id} className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg font-bold text-gray-300">#{index + 1}</span>
                    <div>
                      <span className="font-semibold">{crypto.name}</span>
                      <span className="text-gray-400 ml-2">({crypto.symbol})</span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeCrypto(crypto.id)}
                    className="text-red-400 hover:text-red-300 p-1"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                
                <div className="bg-gray-800 rounded-full h-8 relative overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-600 to-blue-600 rounded-full transition-all duration-300"
                    style={{ width: `${(crypto.marketCap / maxMarketCap) * 100}%` }}
                  />
                  <div className="absolute inset-0 flex items-center justify-between px-4 text-sm">
                    <span className="font-medium">{formatMarketCap(crypto.marketCap)}</span>
                    <span className="font-medium">{formatPrice(crypto.price)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-2 text-sm text-gray-400">
                  <div className="flex items-center space-x-4">
                    <span>24h Change:</span>
                    <span className={`flex items-center space-x-1 ${
                      crypto.change24h >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {crypto.change24h >= 0 ? 
                        <TrendingUp className="h-3 w-3" /> : 
                        <TrendingDown className="h-3 w-3" />
                      }
                      <span>{crypto.change24h >= 0 ? '+' : ''}{crypto.change24h.toFixed(2)}%</span>
                    </span>
                  </div>
                  <div className="text-right">
                    <span>Market Dominance: {((crypto.marketCap / maxMarketCap) * 100).toFixed(1)}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ROI Comparison Matrix */}
        <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
          <h3 className="text-lg font-semibold mb-4">ROI Potential Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-2 px-3">Asset</th>
                  <th className="text-right py-2 px-3">Current MCap</th>
                  <th className="text-right py-2 px-3">If reaches BTC MCap</th>
                  <th className="text-right py-2 px-3">If reaches ETH MCap</th>
                  <th className="text-right py-2 px-3">10x Current MCap</th>
                </tr>
              </thead>
              <tbody>
                {cryptoList.map((crypto) => (
                  <tr key={crypto.id} className="border-b border-gray-700/50">
                    <td className="py-3 px-3 font-medium">
                      {crypto.name} ({crypto.symbol})
                    </td>
                    <td className="text-right py-3 px-3">{formatMarketCap(crypto.marketCap)}</td>
                    <td className="text-right py-3 px-3">
                      {crypto.marketCap < 800000000000 ? (
                        <span className="text-green-400">
                          +{calculateROI(crypto.price, 800000000000, crypto.marketCap).toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="text-right py-3 px-3">
                      {crypto.marketCap < 300000000000 ? (
                        <span className="text-blue-400">
                          +{calculateROI(crypto.price, 300000000000, crypto.marketCap).toFixed(0)}%
                        </span>
                      ) : (
                        <span className="text-gray-500">-</span>
                      )}
                    </td>
                    <td className="text-right py-3 px-3">
                      <span className="text-yellow-400">
                        +{calculateROI(crypto.price, crypto.marketCap * 10, crypto.marketCap).toFixed(0)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarketCapComparison;
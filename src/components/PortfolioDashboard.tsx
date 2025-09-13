import React, { useState } from 'react';
import { PieChart, TrendingUp, TrendingDown, DollarSign, Plus, Edit, Trash2 } from 'lucide-react';

interface Holding {
  id: string;
  symbol: string;
  name: string;
  amount: number;
  averagePrice: number;
  currentPrice: number;
  allocation: number;
}

const PortfolioDashboard: React.FC = () => {
  const [holdings, setHoldings] = useState<Holding[]>([
    { id: '1', symbol: 'BTC', name: 'Bitcoin', amount: 0.5, averagePrice: 42000, currentPrice: 45000, allocation: 50 },
    { id: '2', symbol: 'ETH', name: 'Ethereum', amount: 8, averagePrice: 2300, currentPrice: 2500, allocation: 30 },
    { id: '3', symbol: 'SOL', name: 'Solana', amount: 50, averagePrice: 100, currentPrice: 120, allocation: 20 },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newHolding, setNewHolding] = useState({
    symbol: '',
    name: '',
    amount: '',
    averagePrice: '',
    currentPrice: '',
    allocation: ''
  });

  const totalValue = holdings.reduce((sum, holding) => sum + (holding.amount * holding.currentPrice), 0);
  const totalCost = holdings.reduce((sum, holding) => sum + (holding.amount * holding.averagePrice), 0);
  const totalPnL = totalValue - totalCost;
  const totalPnLPercentage = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0;

  const addOrUpdateHolding = () => {
    if (newHolding.symbol && newHolding.amount && newHolding.currentPrice) {
      const holding: Holding = {
        id: editingId || Date.now().toString(),
        symbol: newHolding.symbol.toUpperCase(),
        name: newHolding.name || newHolding.symbol.toUpperCase(),
        amount: parseFloat(newHolding.amount),
        averagePrice: parseFloat(newHolding.averagePrice) || parseFloat(newHolding.currentPrice),
        currentPrice: parseFloat(newHolding.currentPrice),
        allocation: parseFloat(newHolding.allocation) || 0
      };

      if (editingId) {
        setHoldings(holdings.map(h => h.id === editingId ? holding : h));
        setEditingId(null);
      } else {
        setHoldings([...holdings, holding]);
      }

      setNewHolding({ symbol: '', name: '', amount: '', averagePrice: '', currentPrice: '', allocation: '' });
      setShowAddForm(false);
    }
  };

  const editHolding = (holding: Holding) => {
    setNewHolding({
      symbol: holding.symbol,
      name: holding.name,
      amount: holding.amount.toString(),
      averagePrice: holding.averagePrice.toString(),
      currentPrice: holding.currentPrice.toString(),
      allocation: holding.allocation.toString()
    });
    setEditingId(holding.id);
    setShowAddForm(true);
  };

  const deleteHolding = (id: string) => {
    setHoldings(holdings.filter(h => h.id !== id));
  };

  const getColorForIndex = (index: number) => {
    const colors = ['bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-yellow-500', 'bg-red-500', 'bg-indigo-500'];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <PieChart className="h-6 w-6 text-blue-400" />
            <h2 className="text-2xl font-bold">Portfolio Dashboard</h2>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{editingId ? 'Edit' : 'Add'} Position</span>
          </button>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
            <div className="flex items-center space-x-3 mb-2">
              <DollarSign className="h-5 w-5 text-green-400" />
              <span className="text-gray-400 text-sm">Total Value</span>
            </div>
            <div className="text-2xl font-bold text-white">
              ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
            <div className="flex items-center space-x-3 mb-2">
              <DollarSign className="h-5 w-5 text-blue-400" />
              <span className="text-gray-400 text-sm">Total Cost</span>
            </div>
            <div className="text-2xl font-bold text-white">
              ${totalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
            <div className="flex items-center space-x-3 mb-2">
              {totalPnL >= 0 ? 
                <TrendingUp className="h-5 w-5 text-green-400" /> : 
                <TrendingDown className="h-5 w-5 text-red-400" />
              }
              <span className="text-gray-400 text-sm">Total P&L</span>
            </div>
            <div className={`text-2xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`text-sm ${totalPnL >= 0 ? 'text-green-300' : 'text-red-300'}`}>
              {totalPnL >= 0 ? '+' : ''}{totalPnLPercentage.toFixed(2)}%
            </div>
          </div>

          <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
            <div className="flex items-center space-x-3 mb-2">
              <PieChart className="h-5 w-5 text-purple-400" />
              <span className="text-gray-400 text-sm">Positions</span>
            </div>
            <div className="text-2xl font-bold text-white">{holdings.length}</div>
            <div className="text-sm text-gray-400">Active assets</div>
          </div>
        </div>

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6 border border-gray-600">
            <h3 className="font-semibold mb-4">{editingId ? 'Edit' : 'Add New'} Position</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Symbol</label>
                <input
                  type="text"
                  placeholder="BTC"
                  value={newHolding.symbol}
                  onChange={(e) => setNewHolding({ ...newHolding, symbol: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Name (optional)</label>
                <input
                  type="text"
                  placeholder="Bitcoin"
                  value={newHolding.name}
                  onChange={(e) => setNewHolding({ ...newHolding, name: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Amount</label>
                <input
                  type="number"
                  step="any"
                  placeholder="0.5"
                  value={newHolding.amount}
                  onChange={(e) => setNewHolding({ ...newHolding, amount: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Average Price</label>
                <input
                  type="number"
                  step="any"
                  placeholder="42000"
                  value={newHolding.averagePrice}
                  onChange={(e) => setNewHolding({ ...newHolding, averagePrice: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Current Price</label>
                <input
                  type="number"
                  step="any"
                  placeholder="45000"
                  value={newHolding.currentPrice}
                  onChange={(e) => setNewHolding({ ...newHolding, currentPrice: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Target Allocation %</label>
                <input
                  type="number"
                  placeholder="25"
                  value={newHolding.allocation}
                  onChange={(e) => setNewHolding({ ...newHolding, allocation: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-4">
              <button
                onClick={addOrUpdateHolding}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                {editingId ? 'Update' : 'Add'}
              </button>
              <button
                onClick={() => {
                  setShowAddForm(false);
                  setEditingId(null);
                  setNewHolding({ symbol: '', name: '', amount: '', averagePrice: '', currentPrice: '', allocation: '' });
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Holdings Table */}
        <div className="bg-gray-900 rounded-lg border border-gray-600 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-700">
            <h3 className="text-lg font-semibold">Current Holdings</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800">
                <tr>
                  <th className="text-left py-3 px-6 font-medium">Asset</th>
                  <th className="text-right py-3 px-4 font-medium">Amount</th>
                  <th className="text-right py-3 px-4 font-medium">Avg Price</th>
                  <th className="text-right py-3 px-4 font-medium">Current Price</th>
                  <th className="text-right py-3 px-4 font-medium">Value</th>
                  <th className="text-right py-3 px-4 font-medium">P&L</th>
                  <th className="text-right py-3 px-4 font-medium">Allocation</th>
                  <th className="text-center py-3 px-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding, index) => {
                  const value = holding.amount * holding.currentPrice;
                  const cost = holding.amount * holding.averagePrice;
                  const pnl = value - cost;
                  const pnlPercentage = cost > 0 ? (pnl / cost) * 100 : 0;
                  const currentAllocation = totalValue > 0 ? (value / totalValue) * 100 : 0;

                  return (
                    <tr key={holding.id} className="border-b border-gray-700/50 hover:bg-gray-800/50">
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full ${getColorForIndex(index)} flex items-center justify-center text-white text-sm font-bold`}>
                            {holding.symbol.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold">{holding.symbol}</div>
                            <div className="text-sm text-gray-400">{holding.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="text-right py-4 px-4">{holding.amount.toFixed(6)}</td>
                      <td className="text-right py-4 px-4">${holding.averagePrice.toLocaleString()}</td>
                      <td className="text-right py-4 px-4">${holding.currentPrice.toLocaleString()}</td>
                      <td className="text-right py-4 px-4 font-semibold">${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      <td className={`text-right py-4 px-4 font-semibold ${pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                        <div>{pnl >= 0 ? '+' : ''}${pnl.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div className="text-sm">({pnl >= 0 ? '+' : ''}{pnlPercentage.toFixed(2)}%)</div>
                      </td>
                      <td className="text-right py-4 px-4">
                        <div className="text-right">
                          <div className="text-sm text-gray-400">Target: {holding.allocation}%</div>
                          <div className="text-sm">Current: {currentAllocation.toFixed(1)}%</div>
                        </div>
                      </td>
                      <td className="text-center py-4 px-4">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => editHolding(holding)}
                            className="text-blue-400 hover:text-blue-300 p-1"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => deleteHolding(holding.id)}
                            className="text-red-400 hover:text-red-300 p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortfolioDashboard;
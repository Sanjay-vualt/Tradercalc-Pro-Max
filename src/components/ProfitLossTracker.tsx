import React, { useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, Calendar, DollarSign, BarChart3, Plus, Filter } from 'lucide-react';

interface Transaction {
  id: string;
  date: string;
  type: 'buy' | 'sell';
  asset: string;
  amount: number;
  price: number;
  value: number;
  fees: number;
}

const ProfitLossTracker: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([
    { id: '1', date: '2024-01-15', type: 'buy', asset: 'BTC', amount: 0.5, price: 42000, value: 21000, fees: 50 },
    { id: '2', date: '2024-01-20', type: 'buy', asset: 'ETH', amount: 8, price: 2300, value: 18400, fees: 30 },
    { id: '3', date: '2024-01-25', type: 'sell', asset: 'BTC', amount: 0.2, price: 45000, value: 9000, fees: 25 },
    { id: '4', date: '2024-02-01', type: 'buy', asset: 'SOL', amount: 50, price: 100, value: 5000, fees: 15 },
    { id: '5', date: '2024-02-10', type: 'sell', asset: 'ETH', amount: 3, price: 2600, value: 7800, fees: 20 },
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'buy' | 'sell'>('all');
  const [dateRange, setDateRange] = useState('30');

  const [newTransaction, setNewTransaction] = useState({
    date: new Date().toISOString().split('T')[0],
    type: 'buy' as 'buy' | 'sell',
    asset: '',
    amount: '',
    price: '',
    fees: ''
  });

  const addTransaction = () => {
    if (newTransaction.asset && newTransaction.amount && newTransaction.price) {
      const amount = parseFloat(newTransaction.amount);
      const price = parseFloat(newTransaction.price);
      const fees = parseFloat(newTransaction.fees) || 0;
      const value = amount * price;

      const transaction: Transaction = {
        id: Date.now().toString(),
        date: newTransaction.date,
        type: newTransaction.type,
        asset: newTransaction.asset.toUpperCase(),
        amount,
        price,
        value,
        fees
      };

      setTransactions([transaction, ...transactions]);
      setNewTransaction({
        date: new Date().toISOString().split('T')[0],
        type: 'buy',
        asset: '',
        amount: '',
        price: '',
        fees: ''
      });
      setShowAddForm(false);
    }
  };

  const filteredTransactions = transactions.filter(tx => {
    if (filter !== 'all' && tx.type !== filter) return false;
    
    const txDate = new Date(tx.date);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - parseInt(dateRange));
    
    return txDate >= cutoffDate;
  });

  // Calculate totals
  const totalBought = transactions
    .filter(tx => tx.type === 'buy')
    .reduce((sum, tx) => sum + tx.value + tx.fees, 0);

  const totalSold = transactions
    .filter(tx => tx.type === 'sell')
    .reduce((sum, tx) => sum + tx.value - tx.fees, 0);

  const totalFees = transactions.reduce((sum, tx) => sum + tx.fees, 0);
  const realizedPnL = totalSold - totalBought;

  // Asset breakdown
  const assetStats = transactions.reduce((acc, tx) => {
    if (!acc[tx.asset]) {
      acc[tx.asset] = { bought: 0, sold: 0, amount: 0, fees: 0 };
    }
    
    if (tx.type === 'buy') {
      acc[tx.asset].bought += tx.value;
      acc[tx.asset].amount += tx.amount;
    } else {
      acc[tx.asset].sold += tx.value;
      acc[tx.asset].amount -= tx.amount;
    }
    acc[tx.asset].fees += tx.fees;
    
    return acc;
  }, {} as Record<string, { bought: number; sold: number; amount: number; fees: number }>);

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Wallet className="h-6 w-6 text-green-400" />
            <h2 className="text-2xl font-bold">Profit & Loss Tracker</h2>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Add Transaction</span>
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-green-900/30 to-green-800/30 border border-green-600/30 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-2">
              <TrendingUp className="h-5 w-5 text-green-400" />
              <span className="text-green-300 text-sm">Total Bought</span>
            </div>
            <div className="text-2xl font-bold text-green-400">
              ${totalBought.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/30 border border-blue-600/30 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-2">
              <TrendingDown className="h-5 w-5 text-blue-400" />
              <span className="text-blue-300 text-sm">Total Sold</span>
            </div>
            <div className="text-2xl font-bold text-blue-400">
              ${totalSold.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>

          <div className={`bg-gradient-to-br ${realizedPnL >= 0 ? 'from-green-900/30 to-green-800/30 border-green-600/30' : 'from-red-900/30 to-red-800/30 border-red-600/30'} border rounded-lg p-6`}>
            <div className="flex items-center space-x-3 mb-2">
              {realizedPnL >= 0 ? 
                <TrendingUp className="h-5 w-5 text-green-400" /> : 
                <TrendingDown className="h-5 w-5 text-red-400" />
              }
              <span className={`${realizedPnL >= 0 ? 'text-green-300' : 'text-red-300'} text-sm`}>Realized P&L</span>
            </div>
            <div className={`text-2xl font-bold ${realizedPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {realizedPnL >= 0 ? '+' : ''}${realizedPnL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className={`text-sm ${realizedPnL >= 0 ? 'text-green-300' : 'text-red-300'}`}>
              {totalBought > 0 ? `${realizedPnL >= 0 ? '+' : ''}${((realizedPnL / totalBought) * 100).toFixed(2)}%` : '0%'}
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-900/30 to-yellow-800/30 border border-yellow-600/30 rounded-lg p-6">
            <div className="flex items-center space-x-3 mb-2">
              <DollarSign className="h-5 w-5 text-yellow-400" />
              <span className="text-yellow-300 text-sm">Total Fees</span>
            </div>
            <div className="text-2xl font-bold text-yellow-400">
              ${totalFees.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>

        {/* Add Transaction Form */}
        {showAddForm && (
          <div className="bg-gray-900 rounded-lg p-6 mb-6 border border-gray-600">
            <h3 className="font-semibold mb-4">Add New Transaction</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Date</label>
                <input
                  type="date"
                  value={newTransaction.date}
                  onChange={(e) => setNewTransaction({ ...newTransaction, date: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select
                  value={newTransaction.type}
                  onChange={(e) => setNewTransaction({ ...newTransaction, type: e.target.value as 'buy' | 'sell' })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                >
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Asset</label>
                <input
                  type="text"
                  placeholder="BTC"
                  value={newTransaction.asset}
                  onChange={(e) => setNewTransaction({ ...newTransaction, asset: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Amount</label>
                <input
                  type="number"
                  step="any"
                  placeholder="0.5"
                  value={newTransaction.amount}
                  onChange={(e) => setNewTransaction({ ...newTransaction, amount: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Price</label>
                <input
                  type="number"
                  step="any"
                  placeholder="45000"
                  value={newTransaction.price}
                  onChange={(e) => setNewTransaction({ ...newTransaction, price: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Fees</label>
                <input
                  type="number"
                  step="any"
                  placeholder="25"
                  value={newTransaction.fees}
                  onChange={(e) => setNewTransaction({ ...newTransaction, fees: e.target.value })}
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-4">
              <button
                onClick={addTransaction}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Add Transaction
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transaction History */}
          <div className="lg:col-span-2 bg-gray-900 rounded-lg border border-gray-600">
            <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
              <h3 className="text-lg font-semibold flex items-center space-x-2">
                <Calendar className="h-5 w-5" />
                <span>Transaction History</span>
              </h3>
              <div className="flex items-center space-x-3">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as 'all' | 'buy' | 'sell')}
                  className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                >
                  <option value="all">All</option>
                  <option value="buy">Buy</option>
                  <option value="sell">Sell</option>
                </select>
                <select
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm"
                >
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                  <option value="365">Last year</option>
                </select>
              </div>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {filteredTransactions.map((tx) => (
                <div key={tx.id} className="px-6 py-4 border-b border-gray-700/50 hover:bg-gray-800/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        tx.type === 'buy' ? 'bg-green-600' : 'bg-red-600'
                      }`}>
                        {tx.type === 'buy' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                      </div>
                      <div>
                        <div className="font-semibold flex items-center space-x-2">
                          <span className={tx.type === 'buy' ? 'text-green-400' : 'text-red-400'}>
                            {tx.type.toUpperCase()}
                          </span>
                          <span>{tx.asset}</span>
                        </div>
                        <div className="text-sm text-gray-400">{tx.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold">
                        {tx.amount.toFixed(6)} @ ${tx.price.toLocaleString()}
                      </div>
                      <div className="text-sm text-gray-400">
                        ${tx.value.toLocaleString()} {tx.fees > 0 && `(+$${tx.fees} fees)`}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Asset Breakdown */}
          <div className="bg-gray-900 rounded-lg border border-gray-600">
            <div className="px-6 py-4 border-b border-gray-700">
              <h3 className="text-lg font-semibold flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Asset Breakdown</span>
              </h3>
            </div>
            <div className="p-6 space-y-4">
              {Object.entries(assetStats).map(([asset, stats]) => {
                const netSpent = stats.bought - stats.sold + stats.fees;
                const pnl = stats.sold - stats.bought - stats.fees;
                
                return (
                  <div key={asset} className="bg-gray-800 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold text-lg">{asset}</span>
                      <span className="text-sm text-gray-400">
                        {stats.amount.toFixed(6)} units
                      </span>
                    </div>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Bought:</span>
                        <span className="text-green-400">${stats.bought.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Sold:</span>
                        <span className="text-blue-400">${stats.sold.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Fees:</span>
                        <span className="text-yellow-400">${stats.fees.toLocaleString()}</span>
                      </div>
                      {stats.sold > 0 && (
                        <div className="flex justify-between border-t border-gray-700 pt-1">
                          <span className="text-gray-400">Realized P&L:</span>
                          <span className={pnl >= 0 ? 'text-green-400' : 'text-red-400'}>
                            {pnl >= 0 ? '+' : ''}${pnl.toLocaleString()}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfitLossTracker;
import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, TrendingDown, Plus, X, Info, DollarSign, Hash } from 'lucide-react';
import CalculatorButtons from './CalculatorButtons';
import AnimatedNumber from './AnimatedNumber';
import RangeSlider from './RangeSlider';
import { smoothScrollToResults } from '../utils/smoothScroll';

// 1. Update DCAEntry interface for both spot and futures
interface DCAEntry {
  id: string;
  price: string;
  quantity: string;
  cost: string;
  positionSize?: string; // string for consistency
  percent?: string; // string for consistency
}

interface Fees {
  taker: number;
  maker?: number; // Added maker fee
}

const TradeCalculator: React.FC = () => {
  const [marketType, setMarketType] = useState<'spot' | 'futures'>('spot');
  
  // Spot Trading States
  const [spotEntries, setSpotEntries] = useState<DCAEntry[]>([
    { id: Date.now().toString(), price: '', quantity: '', cost: '' }
  ]);
  const [spotInputType, setSpotInputType] = useState<'quantity' | 'cost'>('quantity');
  const [spotExits, setSpotExits] = useState<DCAEntry[]>([
    { id: (Date.now() + 1).toString(), price: '', quantity: '', cost: '' }
  ]);
  const [spotFeeType, setSpotFeeType] = useState<'taker' | 'maker'>('taker');
  
  // Futures Trading States
  const [futuresEntries, setFuturesEntries] = useState<DCAEntry[]>([]);
  const [futuresExits, setFuturesExits] = useState<DCAEntry[]>([]);
  const [futuresPosition, setFuturesPosition] = useState<'long' | 'short'>('long');
  const [futuresInputType, setFuturesInputType] = useState<'quantity' | 'cost'>('quantity');
  const [futuresEntryPrice, setFuturesEntryPrice] = useState<string>('');
  const [futuresPositionSize, setFuturesPositionSize] = useState<string>('');
  const [futuresQuantity, setFuturesQuantity] = useState<string>('');
  const [futuresExitPrice, setFuturesExitPrice] = useState<string>('');
  const [futuresExitPositionSize, setFuturesExitPositionSize] = useState<string>('');
  const [futuresExitQuantity, setFuturesExitQuantity] = useState<string>('');
  const [futuresDcaEntries, setFuturesDcaEntries] = useState<DCAEntry[]>([]);
  
  // Fees
  const [fees, setFees] = useState<Fees>({ taker: 0.1, maker: 0.05 });

  // Add leverage state
  const [leverage, setLeverage] = useState<number>(10);

  // Add state for futures exit mode
  const [futuresExitMode, setFuturesExitMode] = useState<'quantity' | 'percent'>('quantity');

  // Add new state for spot exit input type
  const [spotExitInputType, setSpotExitInputType] = useState<'quantity' | 'cost'>('quantity');

  const [results, setResults] = useState({
    totalCost: 0,
    totalRevenue: 0,
    profitLoss: 0,
    profitLossPercentage: 0,
    averageEntryPrice: 0,
    averageExitPrice: 0,
    totalQuantity: 0,
    totalFees: 0,
    netProfitLoss: 0,
    netROI: 0,
    initialMargin: 0,
    liquidationPrice: 0,
    remainingBalance: 0,
    positionSize: 0,
    openPositionQty: 0,
    openPositionValue: 0,
    closedPositionQty: 0,
    closedPositionValue: 0,
    releasedMargin: 0,
    lockedMargin: 0
  });

  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);

  // 2. Add safeParse function at the top of the component
  const safeParse = (val: string | undefined) => {
    const num = parseFloat(val || '');
    return isNaN(num) ? 0 : num;
  };

  const calculateResults = () => {
    setIsCalculating(true);
    try {
      if (marketType === 'spot') {
        calculateSpotResults();
      } else {
        calculateFuturesResults();
      }
      setShowResults(true);
      // Smooth scroll to results
      setTimeout(() => {
        smoothScrollToResults();
      }, 100);
    } finally {
      setIsCalculating(false);
    }
  };

  const calculateSpotResults = () => {
    let totalCost = 0;
    let totalQuantity = 0;
    let totalExitQuantity = 0;
    let profitLoss = 0;
    let entryPrice = 0;
    let exitPrice = 0;
    let marginUsed = 0;

    // Entry calculation
    spotEntries.forEach(entry => {
      let quantity = 0;
      if (safeParse(entry.quantity) > 0) {
        quantity = safeParse(entry.quantity);
      } else if (safeParse(entry.cost) > 0 && safeParse(entry.price) > 0) {
        quantity = safeParse(entry.cost) / safeParse(entry.price);
      }
      if (safeParse(entry.price) > 0 && quantity > 0) {
        const cost = safeParse(entry.price) * quantity;
        totalCost += cost;
        totalQuantity += quantity;
        entryPrice = safeParse(entry.price); // Use the first entry price for calculation
      }
    });
    marginUsed = totalCost;

    // Exit calculation
    spotExits.forEach(exit => {
      let quantity = 0;
      if (safeParse(exit.quantity) > 0) {
        quantity = safeParse(exit.quantity);
      } else if (safeParse(exit.cost) > 0 && safeParse(exit.price) > 0) {
        quantity = safeParse(exit.cost) / safeParse(exit.price);
      }
      if (safeParse(exit.price) > 0 && quantity > 0) {
        exitPrice = safeParse(exit.price); // Use the first exit price for calculation
        profitLoss += (exitPrice - entryPrice) * quantity;
        totalExitQuantity += quantity;
      }
    });

    // Calculate fees for spot: maker fee for entries, taker fee for exits
    const makerFee = fees.maker || 0;
    const takerFee = fees.taker || 0;
    
    // Calculate total entry cost and total exit cost for fee calculation
    let totalEntryCost = 0;
    let totalExitCost = 0;
    
    // Sum up all entry costs
    spotEntries.forEach(entry => {
      if (safeParse(entry.cost) > 0) {
        totalEntryCost += safeParse(entry.cost);
      } else if (safeParse(entry.price) > 0 && safeParse(entry.quantity) > 0) {
        totalEntryCost += safeParse(entry.price) * safeParse(entry.quantity);
      }
    });
    
    // Sum up all exit costs
    spotExits.forEach(exit => {
      if (safeParse(exit.cost) > 0) {
        totalExitCost += safeParse(exit.cost);
      } else if (safeParse(exit.price) > 0 && safeParse(exit.quantity) > 0) {
        totalExitCost += safeParse(exit.price) * safeParse(exit.quantity);
      }
    });
    
    // Apply maker fee to total entry cost, taker fee to total exit cost
    const entryFees = totalEntryCost * (makerFee / 100);
    const exitFees = totalExitCost * (takerFee / 100);
    const totalFees = entryFees + exitFees;

    // Calculate total revenue
    const totalRevenue = marginUsed + profitLoss;

    // Net P&L
    const netProfitLoss = profitLoss - totalFees;
    const profitLossPercentage = totalCost > 0 ? (profitLoss / totalCost) * 100 : 0;
    const netROI = totalCost > 0 ? (netProfitLoss / totalCost) * 100 : 0;

    const averageEntryPrice = entryPrice;
    const averageExitPrice = exitPrice;
    const remainingBalance = Math.max(0, totalQuantity - totalExitQuantity);

    console.log('SPOT DEBUG:', {
      totalCost,
      totalRevenue,
      profitLoss,
      profitLossPercentage,
      averageEntryPrice,
      averageExitPrice,
      totalQuantity: totalExitQuantity,
      totalFees,
      netProfitLoss,
      netROI,
      remainingBalance
    });

    setResults({
      totalCost,
      totalRevenue,
      profitLoss,
      profitLossPercentage,
      averageEntryPrice,
      averageExitPrice,
      totalQuantity: totalExitQuantity,
      totalFees,
      netProfitLoss,
      netROI,
      remainingBalance,
      positionSize: 0,
      openPositionQty: 0,
      openPositionValue: 0,
      closedPositionQty: 0,
      closedPositionValue: 0,
      releasedMargin: 0,
      lockedMargin: 0,
      initialMargin: 0,
      liquidationPrice: 0
    });
  };

  // --- Futures Calculation Logic ---
  function calculateFuturesResults() {
    let entryCost = 0;
    let totalEntryQty = 0;
    let marginUsed = 0;
    let totalPositionSize = 0; // Add this to track total position size
    
    futuresEntries.forEach(entry => {
      let qty = 0;
      let posSize = 0;
      if (futuresInputType === 'cost' && safeParse(entry.cost) > 0 && safeParse(entry.price) > 0) {
        // Cost mode: cost is margin used, position size = cost * leverage
        marginUsed += safeParse(entry.cost);
        posSize = safeParse(entry.cost) * leverage;
        qty = posSize / safeParse(entry.price);
        entryCost += posSize;
        totalEntryQty += qty;
        totalPositionSize += posSize; // Add to total position size
      } else if (safeParse(entry.price) > 0 && safeParse(entry.quantity) > 0) {
        // Quantity mode
        posSize = safeParse(entry.price) * safeParse(entry.quantity);
        qty = safeParse(entry.quantity);
        entryCost += posSize;
        totalEntryQty += qty;
        marginUsed += posSize / leverage;
        totalPositionSize += posSize; // Add to total position size
      }
    });
    // 2. Average Entry Price
    const avgEntryPrice = totalEntryQty > 0 ? entryCost / totalEntryQty : 0;
    // 3. Total Exit Revenue and Quantity
    let exitRevenue = 0;
    let totalExitQty = 0;
    futuresExits.forEach(exit => {
      let qty = 0;
      if (futuresExitMode === 'percent' && typeof exit.percent === 'string' && safeParse(exit.percent) > 0) {
        qty = totalEntryQty * (safeParse(exit.percent) / 100);
      } else if (typeof exit.quantity === 'string' && safeParse(exit.quantity) > 0) {
        qty = safeParse(exit.quantity);
      } else if (typeof exit.positionSize === 'string' && safeParse(exit.positionSize) > 0) {
        qty = safeParse(exit.positionSize) / safeParse(exit.price);
      }
      if (safeParse(exit.price) > 0 && qty > 0) {
        exitRevenue += safeParse(exit.price) * qty;
        totalExitQty += qty;
      }
    });
    // 4. Remaining Balance
    const remainingQty = totalEntryQty - totalExitQty;
    // 5. Average Exit Price
    const avgExitPrice = totalExitQty > 0 ? exitRevenue / totalExitQty : 0;
    // 6. Gross PnL
    let pnl = 0;
    if (futuresPosition === 'long') {
      pnl = exitRevenue - (avgEntryPrice * totalExitQty);
    } else {
      pnl = (avgEntryPrice * totalExitQty) - exitRevenue;
    }
    // 7. Fees (entry = maker, exit = taker)
    const makerFee = safeParse(fees.maker || '0');
    const takerFee = safeParse(fees.taker || '0');
    const entryFees = entryCost * (makerFee / 100);
    const exitFees = exitRevenue * (takerFee / 100);
    const totalFees = entryFees + exitFees;
    // 8. Net PnL
    const netPnl = pnl - totalFees;
    // 9. Margin Used (already calculated above)
    // 10. Liquidation Price (realistic maintenance margin)
    const mmr = 0.005;
    let liqPrice = 0;
    if (avgEntryPrice > 0 && leverage > 0) {
      if (futuresPosition === 'long') {
        liqPrice = avgEntryPrice * (1 - (1 / leverage) + mmr);
      } else {
        liqPrice = avgEntryPrice * (1 + (1 / leverage) - mmr);
      }
    }
    setResults({
      totalCost: marginUsed,
      totalRevenue: marginUsed + pnl,
      profitLoss: pnl,
      profitLossPercentage: marginUsed > 0 ? (pnl / marginUsed) * 100 : 0,
      averageEntryPrice: avgEntryPrice,
      averageExitPrice: avgExitPrice,
      totalQuantity: totalExitQty,
      totalFees: totalFees,
      netProfitLoss: netPnl,
      netROI: marginUsed > 0 ? (netPnl / marginUsed) * 100 : 0,
      initialMargin: marginUsed,
      liquidationPrice: liqPrice,
      remainingBalance: remainingQty,
      positionSize: totalPositionSize, // Set the calculated position size
      openPositionQty: 0,
      openPositionValue: 0,
      closedPositionQty: 0,
      closedPositionValue: 0,
      releasedMargin: 0,
      lockedMargin: 0
    });
  }

  const clearInputs = () => {
    // Clear spot states
    setSpotEntries([{ id: Date.now().toString(), price: '', quantity: '', cost: '' }]);
    setSpotExits([{ id: (Date.now() + 1).toString(), price: '', quantity: '', cost: '' }]);
    setSpotInputType('quantity');
    setSpotFeeType('taker');
    
    // Clear futures states
    setFuturesEntries([]);
    setFuturesExits([]);
    setFuturesPosition('long');
    setFuturesInputType('quantity');
    setFuturesEntryPrice('');
    setFuturesPositionSize('');
    setFuturesQuantity('');
    setFuturesExitPrice('');
    setFuturesExitPositionSize('');
    setFuturesExitQuantity('');
    setFuturesDcaEntries([]);
    
    // Reset results
    setResults({
      totalCost: 0,
      totalRevenue: 0,
      profitLoss: 0,
      profitLossPercentage: 0,
      averageEntryPrice: 0,
      averageExitPrice: 0,
      totalQuantity: 0,
      totalFees: 0,
      netProfitLoss: 0,
      netROI: 0,
      initialMargin: 0,
      liquidationPrice: 0,
      remainingBalance: 0,
      positionSize: 0,
      openPositionQty: 0,
      openPositionValue: 0,
      closedPositionQty: 0,
      closedPositionValue: 0,
      releasedMargin: 0,
      lockedMargin: 0
    });
    
    // Reset UI states
    setShowResults(false);
    setMarketType('spot');
  };

  const formatNumber = (num: number): string => {
    if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  // Helper to trim unnecessary trailing zeros and decimal points
  const trimZeros = (num: number, decimals: number = 8) => {
    if (isNaN(num)) return '0';
    let str = num.toFixed(decimals);
    str = str.replace(/\.0+$|(?<=\.[0-9]*[1-9])0+$/, '');
    if (str.endsWith('.')) str = str.slice(0, -1);
    return str;
  };

  const addDcaEntry = () => {
    const newEntry: DCAEntry = {
      id: Date.now().toString(),
      price: '',
      quantity: '',
      cost: ''
    };
    
    if (marketType === 'spot') {
      setSpotEntries([...spotEntries, newEntry]);
    } else {
      setFuturesDcaEntries([...futuresDcaEntries, newEntry]);
    }
  };

  const updateDcaEntry = (id: string, field: 'price' | 'quantity' | 'cost', value: string) => {
    const updateEntries = (entries: DCAEntry[]) => {
      return entries.map(entry => {
        if (entry.id === id) {
          const updatedEntry = { ...entry, [field]: value };
          
          // Auto-calculate missing field
          if (field === 'price' && safeParse(updatedEntry.quantity) > 0) {
            updatedEntry.cost = (safeParse(updatedEntry.price) * safeParse(updatedEntry.quantity)).toString();
          } else if (field === 'quantity' && safeParse(updatedEntry.price) > 0) {
            updatedEntry.cost = (safeParse(updatedEntry.cost) / safeParse(updatedEntry.price)).toString();
          } else if (field === 'cost' && safeParse(updatedEntry.price) > 0) {
            updatedEntry.quantity = (safeParse(updatedEntry.cost) / safeParse(updatedEntry.price)).toString();
          }
          
          return updatedEntry;
        }
        return entry;
      });
    };

    if (marketType === 'spot') {
      setSpotEntries(updateEntries(spotEntries));
    } else {
      setFuturesDcaEntries(updateEntries(futuresDcaEntries));
    }
  };

  const removeDcaEntry = (id: string) => {
    if (marketType === 'spot') {
      setSpotEntries(spotEntries.filter(entry => entry.id !== id));
    } else {
      setFuturesDcaEntries(futuresDcaEntries.filter(entry => entry.id !== id));
    }
  };

  // Auto-calculate for spot trading
  const handleSpotEntryChange = (field: 'price' | 'quantity' | 'cost', value: string) => {
    const price = safeParse(field === 'price' ? value : spotEntries.find(entry => entry.id === field)?.price || '');
    const quantity = safeParse(value);
    const cost = safeParse(field === 'cost' ? value : spotEntries.find(entry => entry.id === field)?.cost || '');

    const updated = [...spotEntries];
    updated[spotEntries.findIndex(entry => entry.id === field)].price = value;
    if (field === 'quantity') {
      updated[spotEntries.findIndex(entry => entry.id === field)].cost = (price * quantity).toString();
    } else if (field === 'cost') {
      updated[spotEntries.findIndex(entry => entry.id === field)].quantity = (cost / price).toString();
    }
    setSpotEntries(updated);
  };

  const handleSpotExitChange = (field: 'price' | 'quantity' | 'cost', value: string) => {
    const price = safeParse(field === 'price' ? value : spotExits.find(exit => exit.id === field)?.price || '');
    const quantity = safeParse(value);
    const cost = safeParse(field === 'cost' ? value : spotExits.find(exit => exit.id === field)?.cost || '');

    const updated = [...spotExits];
    updated[spotExits.findIndex(exit => exit.id === field)].price = value;
    if (field === 'quantity') {
      updated[spotExits.findIndex(exit => exit.id === field)].cost = (price * quantity).toString();
    } else if (field === 'cost') {
      updated[spotExits.findIndex(exit => exit.id === field)].quantity = (cost / price).toString();
    }
    setSpotExits(updated);
  };

  // Auto-calculate for futures trading
  const handleFuturesEntryChange = (field: 'price' | 'positionSize' | 'quantity', value: string) => {
    if (field === 'price') setFuturesEntryPrice(value);
    else if (field === 'positionSize') setFuturesPositionSize(value);
    else if (field === 'quantity') setFuturesQuantity(value);

    // Auto-calculate the other field
    const price = safeParse(field === 'price' ? value : futuresEntryPrice);
    if (field === 'positionSize' && price > 0) {
      const positionSize = safeParse(value);
      setFuturesQuantity((positionSize / price).toString());
    } else if (field === 'quantity' && price > 0) {
      const quantity = safeParse(value);
      setFuturesPositionSize((price * quantity).toString());
    }
  };

  const handleFuturesExitChange = (field: 'price' | 'positionSize' | 'quantity', value: string) => {
    if (field === 'price') setFuturesExitPrice(value);
    else if (field === 'positionSize') setFuturesExitPositionSize(value);
    else if (field === 'quantity') setFuturesExitQuantity(value);

    // Auto-calculate the other field
    const price = safeParse(field === 'price' ? value : futuresExitPrice);
    if (field === 'positionSize' && price > 0) {
      const positionSize = safeParse(value);
      setFuturesExitQuantity((positionSize / price).toString());
    } else if (field === 'quantity' && price > 0) {
      const quantity = safeParse(value);
      setFuturesExitPositionSize((price * quantity).toString());
    }
  };

  const currentDcaEntries = marketType === 'spot' ? spotEntries : futuresDcaEntries;

  return (
    <div className="space-y-6">
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <div className="flex items-center space-x-3 mb-6">
          <BarChart3 className="h-6 w-6 text-purple-400" />
          <h2 className="text-2xl font-bold">Trade Calculator</h2>
        </div>

        {/* Market Type Selection */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Market Type</label>
          <div className="flex space-x-3">
            <button
              onClick={() => setMarketType('spot')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                marketType === 'spot'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Spot Trading
            </button>
            <button
              onClick={() => setMarketType('futures')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                marketType === 'futures'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              Futures Trading
            </button>
          </div>
        </div>

        {/* Fees Section */}
        {/* (Removed Trading Fees section with Taker/Maker toggle and input) */}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <div className="space-y-6">
            {marketType === 'spot' ? (
              /* Spot Trading Inputs */
              <>
                {/* Spot Entries */}
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-600 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-semibold">Entries</h4>
                      {/* Sleek Toggle for Quantity/Cost ($) */}
                      <div className="relative flex w-36 h-7 bg-gray-800 rounded-full shadow-inner border border-gray-700 text-xs overflow-hidden">
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${spotInputType === 'quantity' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setSpotInputType('quantity')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Quantity
                        </button>
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${spotInputType === 'cost' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setSpotInputType('cost')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Cost ($)
                        </button>
                        <span
                          className="absolute top-0 left-0 h-7 w-1/2 bg-blue-600 rounded-full shadow transition-all duration-300"
                          style={{
                            transform: spotInputType === 'quantity' ? 'translateX(0)' : 'translateX(100%)',
                          }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setSpotEntries([...spotEntries, { id: Date.now().toString(), price: '', quantity: '', cost: '' }])}
                      className="p-0 m-0 bg-transparent border-none shadow-none hover:text-blue-500 focus:outline-none"
                      title="Add Entry"
                      style={{ lineHeight: 1 }}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {spotEntries.map((entry, idx) => (
                      <div key={entry.id} className="flex space-x-2 items-end">
                        <div className="flex-1">
                          <label className="block text-xs font-medium mb-1">Entry Price ($)</label>
                          <input type="number" value={entry.price} onChange={e => {
                            const val = e.target.value;
                            const updated = [...spotEntries];
                            updated[idx].price = val;
                            if (spotInputType === 'quantity') updated[idx].cost = (safeParse(val) * safeParse(updated[idx].quantity || '')).toString();
                            else if (spotInputType === 'cost') updated[idx].quantity = (safeParse(updated[idx].cost || '') / safeParse(val || '1')).toString();
                            setSpotEntries(updated);
                          }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="45000" />
                        </div>
                        {spotInputType === 'quantity' ? (
                          <div className="flex-1">
                            <label className="block text-xs font-medium mb-1">Quantity</label>
                            <input type="number" value={entry.quantity} onChange={e => {
                              const val = e.target.value;
                              const updated = [...spotEntries];
                              updated[idx].quantity = val;
                              updated[idx].cost = (safeParse(updated[idx].price || '') * safeParse(val)).toString();
                              setSpotEntries(updated);
                            }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1.0" />
                          </div>
                        ) : (
                          <div className="flex-1">
                            <label className="block text-xs font-medium mb-1">Cost ($)</label>
                            <input type="number" value={entry.cost} onChange={e => {
                              const val = e.target.value;
                              const updated = [...spotEntries];
                              updated[idx].cost = val;
                              updated[idx].quantity = (safeParse(updated[idx].price || '') > 0 ? safeParse(val) / safeParse(updated[idx].price || 1) : 0).toString();
                              setSpotEntries(updated);
                            }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1000" />
                          </div>
                        )}
                        {spotEntries.length > 1 && (
                          <button onClick={() => setSpotEntries(spotEntries.filter((_, i) => i !== idx))} className="ml-2 text-red-400 hover:text-red-300"><X className="h-4 w-4" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {/* Spot Exits */}
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-600 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-semibold">Exits</h4>
                      {/* Sleek Toggle for Quantity/Cost ($) */}
                      <div className="relative flex w-36 h-7 bg-gray-800 rounded-full shadow-inner border border-gray-700 text-xs overflow-hidden">
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${spotExitInputType === 'quantity' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setSpotExitInputType('quantity')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Quantity
                        </button>
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${spotExitInputType === 'cost' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setSpotExitInputType('cost')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Cost ($)
                        </button>
                        <span
                          className="absolute top-0 left-0 h-7 w-1/2 bg-blue-600 rounded-full shadow transition-all duration-300"
                          style={{
                            transform: spotExitInputType === 'quantity' ? 'translateX(0)' : 'translateX(100%)',
                          }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setSpotExits([...spotExits, { id: Date.now().toString(), price: '', quantity: '', cost: '' }])}
                      className="p-0 m-0 bg-transparent border-none shadow-none hover:text-blue-500 focus:outline-none"
                      title="Add Exit"
                      style={{ lineHeight: 1 }}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {spotExits.map((exit, idx) => (
                      <div key={exit.id} className="flex space-x-2 items-end">
                        <div className="flex-1">
                          <label className="block text-xs font-medium mb-1">Exit Price ($)</label>
                          <input type="number" value={exit.price} onChange={e => {
                            const val = e.target.value;
                            const updated = [...spotExits];
                            updated[idx].price = val;
                            if (spotExitInputType === 'quantity') updated[idx].cost = (safeParse(val) * safeParse(updated[idx].quantity || '')).toString();
                            else if (spotExitInputType === 'cost') updated[idx].quantity = (safeParse(updated[idx].cost || '') / safeParse(val || '1')).toString();
                            setSpotExits(updated);
                          }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="50000" />
                        </div>
                        {spotExitInputType === 'quantity' ? (
                          <div className="flex-1">
                            <label className="block text-xs font-medium mb-1">Quantity</label>
                            <input type="number" value={exit.quantity} onChange={e => {
                              const val = e.target.value;
                              const updated = [...spotExits];
                              updated[idx].quantity = val;
                              updated[idx].cost = (safeParse(updated[idx].price || '') * safeParse(val)).toString();
                              setSpotExits(updated);
                            }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1.0" />
                          </div>
                        ) : (
                          <div className="flex-1">
                            <label className="block text-xs font-medium mb-1">Cost ($)</label>
                            <input type="number" value={exit.cost} onChange={e => {
                              const val = e.target.value;
                              const updated = [...spotExits];
                              updated[idx].cost = val;
                              updated[idx].quantity = (safeParse(updated[idx].price || '') > 0 ? safeParse(val) / safeParse(updated[idx].price || 1) : 0).toString();
                              setSpotExits(updated);
                            }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1000" />
                          </div>
                        )}
                        {spotExits.length > 1 && (
                          <button onClick={() => setSpotExits(spotExits.filter((_, i) => i !== idx))} className="ml-2 text-red-400 hover:text-red-300"><X className="h-4 w-4" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compact Fee Inputs (side-by-side, above Calculate button) */}
                <div className="flex items-center space-x-2 mt-4 mb-4 justify-end">
                  <label className="text-xs text-gray-400">Taker Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fees.taker}
                    onChange={e => setFees({ ...fees, taker: safeParse(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 text-xs rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.1"
                  />
                  <span className="text-xs text-gray-400">%</span>
                  <label className="text-xs text-gray-400 ml-3">Maker Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fees.maker}
                    onChange={e => setFees({ ...fees, maker: safeParse(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 text-xs rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.05"
                  />
                  <span className="text-xs text-gray-400">%</span>
                </div>

                {/* Calculator Buttons (only here, not duplicated) */}
                <CalculatorButtons
                  onCalculate={calculateResults}
                  onClear={clearInputs}
                  isCalculating={isCalculating}
                  className="mb-6"
                />
              </>
            ) : (
              /* Futures Trading Inputs */
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Position Type</label>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setFuturesPosition('long')}
                      className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                        futuresPosition === 'long'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <TrendingUp className="h-4 w-4" />
                      <span>Long</span>
                    </button>
                    <button
                      onClick={() => setFuturesPosition('short')}
                      className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${
                        futuresPosition === 'short'
                          ? 'bg-red-600 text-white'
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      <TrendingDown className="h-4 w-4" />
                      <span>Short</span>
                    </button>
                  </div>
                </div>

                {marketType === 'futures' && (
                  <div className="mb-4">
                    <RangeSlider
                      value={leverage}
                      onChange={setLeverage}
                      min={1}
                      max={125}
                      label="Leverage"
                      markers={[1, 10, 25, 50, 100, 125]}
                    />
                  </div>
                )}

                {/* Futures Entries */}
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-600 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-semibold">Entries</h4>
                      {/* Sleek Toggle for Quantity/Cost ($) */}
                      <div className="relative flex w-36 h-7 bg-gray-800 rounded-full shadow-inner border border-gray-700 text-xs overflow-hidden">
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${futuresInputType === 'quantity' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setFuturesInputType('quantity')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Quantity
                        </button>
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${futuresInputType === 'cost' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setFuturesInputType('cost')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Cost ($)
                        </button>
                        <span
                          className="absolute top-0 left-0 h-7 w-1/2 bg-blue-600 rounded-full shadow transition-all duration-300"
                          style={{
                            transform: futuresInputType === 'quantity' ? 'translateX(0)' : 'translateX(100%)',
                          }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setFuturesEntries([...futuresEntries, { id: Date.now().toString(), price: '', quantity: '', cost: '', positionSize: '', percent: '' }])}
                      className="p-0 m-0 bg-transparent border-none shadow-none hover:text-blue-500 focus:outline-none"
                      title="Add Entry"
                      style={{ lineHeight: 1 }}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {futuresEntries.map((entry, idx) => (
                      <div key={entry.id} className="flex space-x-2 items-end">
                        {futuresInputType === 'cost' ? (
                          <>
                            <div className="flex-1">
                              <label className="block text-xs font-medium mb-1">Entry Price ($)</label>
                              <input type="number" value={entry.price} onChange={e => {
                                const val = e.target.value;
                                const updated = [...futuresEntries];
                                updated[idx].price = val;
                                if (updated[idx].cost) {
                                  // cost is margin used, position size = cost * leverage
                                  updated[idx].positionSize = safeParse(updated[idx].cost) * leverage;
                                  updated[idx].quantity = safeParse(val) > 0 ? updated[idx].positionSize / safeParse(val) : 0;
                                }
                                setFuturesEntries(updated);
                              }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="45000" />
                            </div>
                            <div className="flex-1">
                              <label className="block text-xs font-medium mb-1">Cost ($) (Margin Used)</label>
                              <input type="number" value={entry.cost} onChange={e => {
                                const val = e.target.value;
                                const updated = [...futuresEntries];
                                updated[idx].cost = val;
                                updated[idx].positionSize = safeParse(val) * leverage;
                                updated[idx].quantity = (safeParse(updated[idx].price || '') > 0 ? safeParse(val) / safeParse(updated[idx].price || 1) : 0).toString();
                                setFuturesEntries(updated);
                              }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1000" />
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex-1">
                              <label className="block text-xs font-medium mb-1">Entry Price ($)</label>
                              <input type="number" value={entry.price} onChange={e => {
                                const val = e.target.value;
                                const updated = [...futuresEntries];
                                updated[idx].price = val;
                                if (updated[idx].quantity) {
                                  updated[idx].positionSize = safeParse(val) * safeParse(updated[idx].quantity);
                                  updated[idx].cost = updated[idx].positionSize.toString();
                                }
                                setFuturesEntries(updated);
                              }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="45000" />
                            </div>
                            <div className="flex-1">
                              <label className="block text-xs font-medium mb-1">Quantity</label>
                              <input type="number" value={entry.quantity} onChange={e => {
                                const val = e.target.value;
                                const updated = [...futuresEntries];
                                updated[idx].quantity = val;
                                updated[idx].positionSize = (safeParse(updated[idx].price || '') * safeParse(val)).toString();
                                updated[idx].cost = updated[idx].positionSize;
                                setFuturesEntries(updated);
                              }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1.0" />
                            </div>
                          </>
                        )}
                        {futuresEntries.length > 1 && (
                          <button onClick={() => setFuturesEntries(futuresEntries.filter((_, i) => i !== idx))} className="ml-2 text-red-400 hover:text-red-300"><X className="h-4 w-4" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                {/* Futures Exits */}
                <div className="bg-gray-900 rounded-lg p-4 border border-gray-600 mb-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-4">
                      <h4 className="font-semibold">Exits</h4>
                      {/* Sleek Toggle for Quantity/Position % */}
                      <div className="relative flex w-36 h-7 bg-gray-800 rounded-full shadow-inner border border-gray-700 text-xs overflow-hidden">
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${futuresExitMode === 'quantity' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setFuturesExitMode('quantity')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Quantity
                        </button>
                        <button
                          className={`flex-1 z-10 font-medium flex items-center justify-center rounded-full transition-colors duration-300 px-0 py-0 ${futuresExitMode === 'percent' ? 'text-white' : 'text-gray-400'}`}
                          onClick={() => setFuturesExitMode('percent')}
                          style={{ outline: 'none', minWidth: 0, minHeight: 0 }}
                        >
                          Position %
                        </button>
                        <span
                          className="absolute top-0 left-0 h-7 w-1/2 bg-blue-600 rounded-full shadow transition-all duration-300"
                          style={{
                            transform: futuresExitMode === 'quantity' ? 'translateX(0)' : 'translateX(100%)',
                          }}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => setFuturesExits([...futuresExits, { id: Date.now().toString(), price: '', quantity: '', cost: '', positionSize: '', percent: '' }])}
                      className="p-0 m-0 bg-transparent border-none shadow-none hover:text-blue-500 focus:outline-none"
                      title="Add Exit"
                      style={{ lineHeight: 1 }}
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {futuresExits.map((exit, idx) => (
                      <div key={exit.id} className="flex space-x-2 items-end">
                        <div className="flex-1">
                          <label className="block text-xs font-medium mb-1">Exit Price ($)</label>
                          <input type="number" value={exit.price} onChange={e => {
                            const val = e.target.value;
                            const updated = [...futuresExits];
                            updated[idx].price = val;
                            if (futuresInputType === 'positionSize') {
                              if (updated[idx].positionSize) {
                                updated[idx].quantity = safeParse(val) > 0 ? safeParse(updated[idx].positionSize) / safeParse(val) : 0;
                                updated[idx].cost = safeParse(updated[idx].positionSize).toString();
                              }
                            } else {
                              if (updated[idx].quantity) {
                                updated[idx].positionSize = safeParse(val) * safeParse(updated[idx].quantity);
                                updated[idx].cost = safeParse(updated[idx].positionSize).toString();
                              }
                            }
                            setFuturesExits(updated);
                          }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="50000" />
                        </div>
                        {futuresExitMode === 'quantity' ? (
                          <div className="flex-1">
                            <label className="block text-xs font-medium mb-1">Quantity</label>
                            <input type="number" value={exit.quantity} onChange={e => {
                              const val = e.target.value;
                              const updated = [...futuresExits];
                              updated[idx].quantity = val;
                              updated[idx].positionSize = (safeParse(updated[idx].price || '') * safeParse(val)).toString();
                              updated[idx].cost = updated[idx].positionSize;
                              setFuturesExits(updated);
                            }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="1.0" />
                          </div>
                        ) : (
                          <div className="flex-1">
                            <label className="block text-xs font-medium mb-1">Position %</label>
                            <input type="number" value={exit.percent || ''} min={0} max={100} onChange={e => {
                              const val = e.target.value;
                              const updated = [...futuresExits];
                              updated[idx].percent = val;
                              // Optionally, auto-calculate quantity if you know the open position size
                              setFuturesExits(updated);
                            }} className="w-full bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white" placeholder="%" />
                          </div>
                        )}
                        {futuresExits.length > 1 && (
                          <button onClick={() => setFuturesExits(futuresExits.filter((_, i) => i !== idx))} className="ml-2 text-red-400 hover:text-red-300"><X className="h-4 w-4" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Compact Fee Inputs (side-by-side, above Calculate button) */}
                <div className="flex items-center space-x-2 mt-4 mb-4 justify-end">
                  <label className="text-xs text-gray-400">Taker Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fees.taker}
                    onChange={e => setFees({ ...fees, taker: safeParse(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 text-xs rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.1"
                  />
                  <span className="text-xs text-gray-400">%</span>
                  <label className="text-xs text-gray-400 ml-3">Maker Fee</label>
                  <input
                    type="number"
                    step="0.01"
                    value={fees.maker}
                    onChange={e => setFees({ ...fees, maker: safeParse(e.target.value) || 0 })}
                    className="w-16 px-2 py-1 text-xs rounded bg-gray-700 border border-gray-600 text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.05"
                  />
                  <span className="text-xs text-gray-400">%</span>
                </div>

                {/* Calculator Buttons (only here, not duplicated) */}
                <CalculatorButtons
                  onCalculate={calculateResults}
                  onClear={clearInputs}
                  isCalculating={isCalculating}
                  className="mb-6"
                />
              </>
            )}
          </div>



          {/* Results Section */}
          <div id="results-section" className={`space-y-6 transition-all duration-500 ${showResults ? 'opacity-100 transform translate-y-0' : 'opacity-50 transform translate-y-4'}`}>
            <div className="bg-gray-900 rounded-lg p-6 border border-gray-600">
              <h3 className="text-lg font-semibold mb-4">Trade Results</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">{marketType === 'spot' ? 'Capital Used' : 'Margin Used'}</span>
                  <span className="text-white font-semibold">
                    ${trimZeros(results.totalCost, 2)}
                  </span>
                </div>
                {marketType === 'futures' && results.positionSize > 0 && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-700">
                    <span className="text-gray-400">Position Size</span>
                    <span className="text-blue-400 font-semibold">
                      ${trimZeros(results.positionSize, 2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">Total Fees</span>
                  <span className="text-red-400 font-semibold">
                    ${trimZeros(results.totalFees, 2)}
                  </span>
                </div>
                {(results.totalQuantity > 0 || results.totalCost > 0) ? (
                  <>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Total Revenue</span>
                      <span className="text-white font-semibold">
                        ${trimZeros(results.totalRevenue, 2)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">P&L</span>
                      <span className={`font-semibold ${(results.totalQuantity > 0) ? (results.profitLoss >= 0 ? 'text-green-400' : 'text-red-400') : 'text-gray-400'}`}>{results.profitLoss > 0 ? '+' : results.profitLoss < 0 ? '-' : ''}${trimZeros(Math.abs(results.profitLoss), 2)}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Net P&L</span>
                      <span className={`font-semibold ${(results.totalQuantity > 0) ? (results.netProfitLoss >= 0 ? 'text-green-400' : 'text-red-400') : 'text-gray-400'}`}>{results.netProfitLoss > 0 ? '+' : results.netProfitLoss < 0 ? '-' : ''}${trimZeros(Math.abs(results.netProfitLoss), 2)} (<span className={`font-semibold ${(results.totalQuantity > 0) ? (results.netROI >= 0 ? 'text-green-400' : 'text-red-400') : 'text-gray-400'}`}>{results.netROI > 0 ? '+' : results.netROI < 0 ? '-' : ''}{trimZeros(Math.abs(results.netROI), 2)}%</span>)</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-700">
                      <span className="text-gray-400">Balance</span>
                      <span className="text-yellow-400 font-semibold">
                        {trimZeros(results.remainingBalance, 6)} units
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center text-gray-500 py-8">No results yet.</div>
                )}
              </div>
            </div>

            {/* Information Notice */}
            <div className="bg-gradient-to-br from-blue-900/20 to-blue-800/20 border border-blue-600/30 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <Info className="h-5 w-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-blue-200/80">
                    ℹ️ The calculation results are for reference purposes only. Always consider fees and slippage in your actual trades.
                  </p>
                </div>
              </div>
            </div>

            {/* Trading Tips */}
            {/* Remove the Spot Trading Tips box from the results section (do not render it at all). */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradeCalculator;
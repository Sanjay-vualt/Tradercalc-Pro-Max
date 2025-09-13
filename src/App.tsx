import { useState, useEffect } from 'react';
import { Calculator, TrendingUp, Target, BarChart3, DollarSign, Shield, RefreshCw } from 'lucide-react';
import LiquidationCalculator from './components/LiquidationCalculator';
import RiskManagementCalculator from './components/RiskManagementCalculator';
import TokenPriceCalculator from './components/TokenPriceCalculator';
import TradeCalculator from './components/TradeCalculator';
import LaunchAnimation from './components/LaunchAnimation';
import HamburgerMenu from './components/HamburgerMenu';

// Import forex calculators
import ForexPositionSizeCalculator from './components/forex/ForexPositionSizeCalculator';
import ForexPipValueCalculator from './components/forex/ForexPipValueCalculator';
import ForexMarginCalculator from './components/forex/ForexMarginCalculator';
import ForexSwapCalculator from './components/forex/ForexSwapCalculator';
import ForexProfitLossCalculator from './components/forex/ForexProfitLossCalculator';

import ForexSpreadCalculator from './components/forex/ForexSpreadCalculator';
import ForexTradeCalculator from './components/forex/ForexTradeCalculator';

const tabs = [
  { id: 'trade-calculation', name: 'Trade Calculator', icon: BarChart3 },
  { id: 'risk-management', name: 'Risk Management Calculator', icon: Calculator },
  { id: 'liquidation', name: 'Liquidation Price Calculator', icon: Target },
  { id: 'token-price', name: 'Token Price Calculator', icon: TrendingUp },
  // Forex Calculators
  { id: 'forex-position', name: 'Position Size', icon: Calculator },
  { id: 'forex-pip', name: 'Pip Value', icon: TrendingUp },
  { id: 'forex-margin', name: 'Margin', icon: Shield },
  { id: 'forex-swap', name: 'Swap', icon: RefreshCw },
  { id: 'forex-pnl', name: 'Profit & Loss', icon: TrendingUp },

  { id: 'forex-spread', name: 'Spread', icon: TrendingUp },
  { id: 'forex-trade', name: 'Trade Calculator', icon: BarChart3 },
];

function App() {
  const [activeTab, setActiveTab] = useState('trade-calculation');
  const [loading, setLoading] = useState(true);

  const handleMenuItemClick = (itemId: string) => {
    // Map menu items to existing tabs
    const tabMapping: { [key: string]: string } = {
      'crypto-trade': 'trade-calculation',
      'crypto-risk': 'risk-management',
      'crypto-liquidation': 'liquidation',
      'crypto-token': 'token-price',
      'forex-position': 'forex-position',
      'forex-pip': 'forex-pip',
      'forex-margin': 'forex-margin',
      'forex-swap': 'forex-swap',
      'forex-risk': 'risk-management',
                        'forex-pnl': 'forex-pnl',

                  'forex-spread': 'forex-spread',
                  'forex-trade': 'forex-trade',
    };
    
    const targetTab = tabMapping[itemId];
    if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', true);
  }, []);

  useEffect(() => {
    // Loading is now controlled by the LaunchAnimation component
    // The default duration is 3 seconds
  }, []);

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'liquidation':
        return <LiquidationCalculator />;
      case 'risk-management':
        return <RiskManagementCalculator />;
      case 'token-price':
        return <TokenPriceCalculator />;
      case 'trade-calculation':
        return <TradeCalculator />;
      // Forex Calculators
      case 'forex-position':
        return <ForexPositionSizeCalculator />;
      case 'forex-pip':
        return <ForexPipValueCalculator />;
      case 'forex-margin':
        return <ForexMarginCalculator />;
      case 'forex-swap':
        return <ForexSwapCalculator />;
      case 'forex-pnl':
        return <ForexProfitLossCalculator />;

      case 'forex-spread':
        return <ForexSpreadCalculator />;
      case 'forex-trade':
        return <ForexTradeCalculator />;
      default:
        return <TradeCalculator />;
    }
  };

  if (loading) {
    return (
      <LaunchAnimation 
        onComplete={() => setLoading(false)}
        duration={3000}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <img src="/logo.svg" alt="TraderCalc Logo" className="h-10 w-10 rounded" />
              <span className="text-2xl font-bold text-white tracking-tight">TraderCalc</span>
            </div>
            <HamburgerMenu onMenuItemClick={handleMenuItemClick} />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 overflow-x-auto">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-400'
                      : 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-8 py-4 sm:py-8 calculator-container">
        {renderActiveComponent()}
      </div>

      {/* Settings Modal */}
      {/* Removed settings modal and related logic */}
    </div>
  );
}

export default App;
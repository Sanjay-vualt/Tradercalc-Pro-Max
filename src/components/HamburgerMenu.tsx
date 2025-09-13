import { useState, useRef, useEffect } from 'react';
import { Menu, X, ChevronDown, ChevronRight, Calculator, Shield, Target, Coins, DollarSign, TrendingUp, BarChart3 } from 'lucide-react';

interface Calculator {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface Category {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  calculators: Calculator[];
}

const categories: Category[] = [
  {
    id: 'crypto',
    name: 'Crypto Calculators',
    icon: Coins,
    calculators: [
      { id: 'crypto-trade', name: 'Trade Calculator', icon: Calculator },
      { id: 'crypto-risk', name: 'Risk Calculator', icon: Shield },
      { id: 'crypto-liquidation', name: 'Liquidation Calculator', icon: Target },
      { id: 'crypto-token', name: 'Token Price Calculator', icon: TrendingUp },
    ]
  },
  {
    id: 'forex',
    name: 'Forex Calculators',
    icon: DollarSign,
    calculators: [
      { id: 'forex-position', name: 'Position Size Calculator', icon: Calculator },
      { id: 'forex-pip', name: 'Pip Value Calculator', icon: TrendingUp },
      { id: 'forex-margin', name: 'Margin Calculator', icon: Shield },
      { id: 'forex-swap', name: 'Swap Calculator', icon: TrendingUp },
      { id: 'forex-risk', name: 'Risk Management', icon: Shield },
                      { id: 'forex-pnl', name: 'Profit & Loss', icon: TrendingUp },
                
                { id: 'forex-spread', name: 'Spread Calculator', icon: TrendingUp },
                { id: 'forex-trade', name: 'Trade Calculator', icon: BarChart3 },
    ]
  },
  {
    id: 'futures',
    name: 'Futures Calculators',
    icon: TrendingUp,
    calculators: [
      { id: 'futures-placeholder', name: 'Coming Soon', icon: Calculator },
    ]
  },
  {
    id: 'options',
    name: 'Options Calculators',
    icon: Target,
    calculators: [
      { id: 'options-placeholder', name: 'Coming Soon', icon: Calculator },
    ]
  }
];

interface HamburgerMenuProps {
  onMenuItemClick?: (itemId: string) => void;
}

export default function HamburgerMenu({ onMenuItemClick }: HamburgerMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev => {
      // If the category is already expanded, close it
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      }
      // If opening a new category, close all others (only one open at a time)
      return [categoryId];
    });
  };

  const handleCalculatorClick = (calculatorId: string) => {
    if (onMenuItemClick) {
      onMenuItemClick(calculatorId);
    }
    console.log(`Calculator clicked: ${calculatorId}`);
    // Close menu after calculator selection
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      {/* Hamburger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
        aria-label="Toggle menu"
      >
        {isOpen ? (
          <X className="h-6 w-6 text-gray-300" />
        ) : (
          <Menu className="h-6 w-6 text-gray-300" />
        )}
      </button>

      {/* Menu Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm">
          {/* Menu Panel */}
          <div className={`absolute right-0 top-0 h-full bg-gray-900 border-l border-gray-700 shadow-2xl transform transition-transform duration-300 ease-in-out ${
            isOpen ? 'translate-x-0' : 'translate-x-full'
          } w-80 max-w-[90vw] sm:max-w-[300px]`}>
            {/* Menu Header */}
            <div className="p-6 border-b border-gray-700">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h2 className="text-xl font-bold text-white">Calculator Tools</h2>
                  <p className="text-gray-400 text-sm">Access all trading calculators</p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-lg hover:bg-gray-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5 text-gray-400 hover:text-white" />
                </button>
              </div>
            </div>

            {/* Menu Content */}
            <div className="flex-1 overflow-y-auto">
              {/* Calculator Categories */}
              <div className="p-4 space-y-4">
                {categories.map((category) => (
                  <div key={category.id} className="space-y-2">
                    <button
                      onClick={() => toggleCategory(category.id)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all duration-200 group"
                    >
                      <div className="flex items-center space-x-3">
                        <category.icon className="h-5 w-5 text-gray-300 group-hover:text-blue-400" />
                        <span className="font-medium text-white group-hover:text-blue-400">
                          {category.name}
                        </span>
                      </div>
                      {expandedCategories.includes(category.id) ? (
                        <ChevronDown className="h-5 w-5 text-gray-400 group-hover:text-blue-400 transition-transform duration-200" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-400 transition-transform duration-200" />
                      )}
                    </button>
                    
                    {/* Dropdown Calculators */}
                    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      expandedCategories.includes(category.id) ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                    }`}>
                      <div className="ml-8 space-y-1">
                        {category.calculators.map((calculator) => (
                          <button
                            key={calculator.id}
                            onClick={() => handleCalculatorClick(calculator.id)}
                            className="w-full flex items-center space-x-3 p-2 rounded-md hover:bg-gray-700 transition-colors duration-200 group"
                          >
                            <calculator.icon className="h-4 w-4 text-gray-400 group-hover:text-blue-400" />
                            <span className="text-sm text-gray-300 group-hover:text-blue-400">
                              {calculator.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>


            </div>
          </div>
        </div>
      )}
    </div>
  );
}

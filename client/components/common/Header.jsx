'use client';

import { useState } from 'react';
import { Search, ShoppingCart, User, Menu, X } from 'lucide-react';
import useCartStore from '../../store/cartStore';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const totalItems = useCartStore((state) => state.totalItems);

  const navigationItems = [
    'Cleanser',
    'Face Toner', 
    'Serum',
    'Moisturiser',
    'Sunscreen',
    'Night cream',
    'Body wash',
    'Soap'
  ];

  return (
    <header className="bg-white shadow-sm relative">
      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <div className="flex-shrink-0">
            <div className="text-2xl md:text-3xl font-bold">
              <span className="text-teal-500">rabt</span>
              <div className="text-xs md:text-sm text-teal-500 font-light tracking-wider uppercase">
                NATURALS
              </div>
            </div>
          </div>

          {/* Center - Know Your Skin Button (Hidden on mobile) */}
          <div className="hidden md:flex flex-1 justify-center">
            <button className="bg-teal-100 hover:bg-teal-200 text-teal-700 px-8 py-2 rounded-full text-sm font-medium transition-colors duration-200">
              Know Your Skin
            </button>
          </div>

          {/* Right Side - Search, Cart, User */}
          <div className="flex items-center space-x-4">
            {/* Search Bar - Desktop */}
            <div className="hidden md:flex items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search.."
                  className="w-64 pl-4 pr-12 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                />
                <button className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Search className="h-5 w-5 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Search Icon - Mobile */}
            <button 
              className="md:hidden p-2"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
            >
              <Search className="h-6 w-6 text-gray-600" />
            </button>

            {/* Cart Icon with Badge */}
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200 relative">
              <ShoppingCart className="h-6 w-6 text-gray-600" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-teal-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </button>

            {/* User Icon */}
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200">
              <User className="h-6 w-6 text-gray-600" />
            </button>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? (
                <X className="h-6 w-6 text-gray-600" />
              ) : (
                <Menu className="h-6 w-6 text-gray-600" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="md:hidden pb-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search.."
                className="w-full pl-4 pr-12 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
              />
              <button className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Search className="h-5 w-5 text-gray-400" />
              </button>
            </div>
          </div>
        )}

        {/* Know Your Skin Button - Mobile */}
        <div className="md:hidden pb-4">
          <button className="w-full bg-teal-100 hover:bg-teal-200 text-teal-700 px-8 py-3 rounded-full text-sm font-medium transition-colors duration-200">
            Know Your Skin
          </button>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className={`border-t border-gray-100 ${isMenuOpen ? 'block' : 'hidden md:block'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center space-x-8 py-4">
            {navigationItems.map((item, index) => (
              <button
                key={index}
                className="text-gray-700 hover:text-teal-600 text-sm font-medium transition-colors duration-200 relative group"
              >
                {item}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-teal-500 transition-all duration-200 group-hover:w-full"></span>
              </button>
            ))}
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden py-4 space-y-2">
            {navigationItems.map((item, index) => (
              <button
                key={index}
                className="block w-full text-left px-4 py-3 text-gray-700 hover:text-teal-600 hover:bg-teal-50 rounded-lg text-sm font-medium transition-colors duration-200"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Header; 
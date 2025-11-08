import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const StickyHeader = ({ title, subtitle, onMenuClick, children }) => {
  const [isSticky, setIsSticky] = useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 20);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div 
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isSticky 
          ? 'bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-md py-3' 
          : 'bg-transparent py-0'
      }`}
      style={{
        backdropFilter: isSticky ? 'blur(20px)' : 'none',
        WebkitBackdropFilter: isSticky ? 'blur(20px)' : 'none'
      }}
    >
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Left side - Menu button + Title */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onMenuClick}
              className="lg:hidden w-10 h-10 flex items-center justify-center
                         rounded-xl shadow-md
                         bg-white/40 dark:bg-gray-800/40 backdrop-blur-xl 
                         border border-white/50 dark:border-gray-700/50
                         hover:bg-white/50 dark:hover:bg-gray-800/50 
                         transition-all duration-300"
              style={{
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)'
              }}
              aria-label="Open menu"
            >
              <Menu size={18} className="text-gray-800 dark:text-gray-100" />
            </button>

            <div className={`transition-all duration-300 ${isSticky ? 'space-y-0' : 'space-y-2'}`}>
              <h1 className={`font-bold text-gray-800 dark:text-white leading-tight transition-all duration-300 ${
                isSticky ? 'text-xl' : 'text-3xl'
              }`}>
                {title}
              </h1>
              <AnimatePresence>
                {!isSticky && subtitle && (
                  <motion.p
                    initial={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="text-gray-600 dark:text-gray-400 leading-relaxed"
                  >
                    {subtitle}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right side - Optional action buttons */}
          {children && (
            <div className="flex items-center space-x-2">
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StickyHeader;

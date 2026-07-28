import React, { memo } from 'react';
import AppImage from '../Image/Image';
import govt_logo from '../../assets/images/public/logo/emblem-dark.png'
import { Moon, Sun, Menu } from 'lucide-react';
import { useTheme } from '../../context/themeContext';

interface TopbarProps {
  onToggleSidebar?: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ onToggleSidebar }) => {
    const {
    toggleTheme,
    toggleFontSize,
  } = useTheme();
  return (
    <div className="w-full bg-slate-50 text-slate-800 font-sans antialiased">
      {/* --- Top Bar: Government of Assam Branding & Accessibility --- */}
      <div className="w-full bg-slate-900 text-slate-300 border-b border-slate-800 px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-xs font-medium tracking-wide">
          <div className="flex items-center space-x-3">
            {onToggleSidebar && (
              <button onClick={onToggleSidebar} className="mr-2 text-slate-300 hover:text-white" aria-label="Toggle Sidebar">
                <Menu size={20} />
              </button>
            )}
            <a href="/" title="Home" className="flex items-center transition-opacity hover:opacity-80">
              <AppImage
                src={govt_logo}
                alt="National Emblem"
                className="h-5 w-auto object-contain brightness-0 invert"
                loading='eager'
              />
            </a>
            <span className="text-slate-200 font-semibold">
              <a href="https://india.gov.in/hi" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">
                অসম চৰকাৰ
              </a>
            </span>
            <span className="text-slate-600 font-light">|</span>
            <span className="text-slate-200 font-semibold">
              <a href="https://india.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-400 transition-colors">
                Government of Assam
              </a>
            </span>
          </div>
          

          <div className="flex items-center space-x-4 text-slate-400">

            {/* Font Size Controls */}
            <div className="flex items-center space-x-3 border-r border-slate-700 pr-4">
              <button
                type="button"
                title="Increase font size"
                onClick={()=>toggleFontSize('lg')}
                className="text-xl font-bold transition-colors hover:text-white"
              >
                A+
              </button>

              <button
                type="button"
                title="Reset font size"
                onClick={()=>toggleFontSize('md')}
                className="text-lg font-semibold transition-colors hover:text-white"
              >
                A
              </button>

              <button
                type="button"
                title="Decrease font size"
                onClick={()=>toggleFontSize('sm')}
                className="text-base font-medium transition-colors hover:text-white"
              >
                A-
              </button>
            </div>

            {/* Theme Controls */}
            <div className="flex items-center space-x-3">
              <button
                type="button"
                title="Dark Mode"
                aria-label="Dark Mode"
                onClick={()=>toggleTheme('dark')}
                className="rounded-md p-1 transition-colors hover:text-indigo-400"
              >
                <Moon size={18} />
              </button>

              <button
                type="button"
                title="Light Mode"
                aria-label="Light Mode"
                onClick={()=>toggleTheme('light')}
                className="rounded-md p-1 transition-colors hover:text-amber-400"
              >
                <Sun size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(Topbar);
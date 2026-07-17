import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Moon, Sun, Camera, Video, Image, Home, LayoutGrid } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleDarkMode } = useTheme();

  const navItems = [
    { path: '/', label: 'Home', icon: <Home size={20} /> },
    { path: '/image', label: 'Image', icon: <Image size={20} /> },
    { path: '/video', label: 'Video', icon: <Video size={20} /> },
    { path: '/gallery', label: 'Gallery', icon: <LayoutGrid size={20} /> },
  ];

  return (
    <div className={`min-h-screen flex flex-col ${darkMode ? 'dark bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'}`}>
      <header className={`py-4 px-6 md:px-10 border-b ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'} sticky top-0 z-10`}>
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Camera className="text-blue-500" size={28} />
            <h1 className="text-xl md:text-2xl font-bold">RoadSign AI</h1>
          </div>
          <button 
            onClick={toggleDarkMode}
            className={`p-2 rounded-full ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200'} transition-colors`}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      <div className="flex flex-col md:flex-row flex-1">
        <nav className={`md:w-64 md:min-h-[calc(100vh-64px)] md:sticky md:top-16 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r`}>
          <ul className="flex md:flex-col overflow-x-auto md:overflow-visible p-2 md:p-4 gap-1">
            {navItems.map((item) => (
              <li key={item.path} className="w-full">
                <button
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-3 w-full p-3 rounded-lg transition-colors ${
                    location.pathname === item.path
                      ? darkMode 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-blue-100 text-blue-700'
                      : darkMode
                        ? 'hover:bg-gray-700'
                        : 'hover:bg-gray-100'
                  }`}
                >
                  {item.icon}
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <main className="flex-1 p-4 md:p-8">
          {children}
        </main>
      </div>
      
      <footer className={`py-4 px-6 text-center text-sm ${darkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'} border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
        <div className="container mx-auto">
          <p>© {new Date().getFullYear()} RoadSign AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
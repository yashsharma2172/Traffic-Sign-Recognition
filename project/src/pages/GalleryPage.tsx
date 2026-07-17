import React, { useState, useEffect } from 'react';
import { Trash2, Download, Search, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { SignPrediction } from '../components/ResultsDisplay';
import toast from 'react-hot-toast';

interface GalleryItem {
  timestamp: string;
  image_path: string;
  predictions: SignPrediction[];
}

const GalleryPage: React.FC = () => {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const { darkMode } = useTheme();

  useEffect(() => {
    fetchGalleryItems();
  }, []);

  const fetchGalleryItems = async () => {
    try {
      const response = await fetch('http://localhost:5000/gallery');
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      setItems(data.items || []);
    } catch (error) {
      console.error('Error fetching gallery items:', error);
      toast.error('Failed to load gallery items');
    }
  };

  const handleDelete = async (imagePath: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // In a real app, you would implement deletion on the backend
    setItems(prev => prev.filter(item => item.image_path !== imagePath));
    
    if (selectedItem?.image_path === imagePath) {
      setSelectedItem(null);
    }
  };

  const handleDownload = async (item: GalleryItem, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const response = await fetch(`http://localhost:5000/gallery/${item.image_path}`);
      const blob = await response.blob();
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = item.image_path;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading image:', error);
      toast.error('Failed to download image');
    }
  };

  const filteredItems = searchTerm
    ? items.filter(item => 
        item.predictions.some(pred => 
          pred.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      )
    : items;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Recognition Gallery</h1>
        
        <div className={`relative ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by sign type..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`pl-10 pr-10 py-2 rounded-lg border w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              darkMode 
                ? 'bg-gray-800 border-gray-700 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            }`}
          />
          {searchTerm && (
            <button
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
              onClick={() => setSearchTerm('')}
            >
              <X size={18} className="text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className={`text-center py-12 ${darkMode ? 'bg-gray-800' : 'bg-gray-50'} rounded-lg`}>
          <p className="text-lg">
            {searchTerm 
              ? 'No matching results found. Try a different search term.' 
              : 'No saved recognition results yet.'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <div 
              key={index}
              onClick={() => setSelectedItem(item)}
              className={`rounded-lg overflow-hidden shadow hover:shadow-md transition-all cursor-pointer transform hover:-translate-y-1 ${
                darkMode ? 'bg-gray-800' : 'bg-white'
              }`}
            >
              <div className="aspect-video relative">
                <img 
                  src={`http://localhost:5000/gallery/${item.image_path}`}
                  alt={`Detected ${item.predictions[0]?.label}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end p-4 text-white">
                  <h3 className="text-xl font-bold">{item.predictions[0]?.label}</h3>
                  <p className="text-sm opacity-80">{item.timestamp}</p>
                </div>
                <div className="absolute top-2 right-2 flex gap-2">
                  <button
                    onClick={(e) => handleDownload(item, e)}
                    className="p-2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full text-gray-700 transition-colors"
                    aria-label="Download image"
                  >
                    <Download size={18} />
                  </button>
                  <button
                    onClick={(e) => handleDelete(item.image_path, e)}
                    className="p-2 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full text-red-600 transition-colors"
                    aria-label="Delete result"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-center mb-3">
                  <p className="font-medium">Confidence:</p>
                  <span className={`font-bold ${
                    item.predictions[0]?.confidence >= 0.9 ? 'text-green-600 dark:text-green-400' :
                    item.predictions[0]?.confidence >= 0.7 ? 'text-blue-600 dark:text-blue-400' :
                    'text-yellow-600 dark:text-yellow-400'
                  }`}>
                    {(item.predictions[0]?.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  {item.predictions[0]?.description || 'No description available'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div 
            className={`max-w-3xl w-full rounded-lg overflow-hidden shadow-xl ${
              darkMode ? 'bg-gray-800' : 'bg-white'
            }`}
          >
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold">Recognition Details</h2>
              <button 
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <img 
                    src={`http://localhost:5000/gallery/${selectedItem.image_path}`}
                    alt={selectedItem.predictions[0]?.label}
                    className="w-full rounded-lg shadow"
                  />
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {selectedItem.timestamp}
                    </span>
                    <button
                      onClick={(e) => handleDownload(selectedItem, e)}
                      className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                    >
                      <Download size={16} />
                      <span>Download</span>
                    </button>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-4">Detected Signs</h3>
                  
                  <div className="space-y-4">
                    {selectedItem.predictions.map((pred, index) => (
                      <div 
                        key={index}
                        className={`p-4 rounded-lg ${
                          index === 0 
                            ? darkMode 
                              ? 'bg-blue-900/30 border border-blue-800' 
                              : 'bg-blue-50 border border-blue-100'
                            : darkMode 
                              ? 'bg-gray-700' 
                              : 'bg-gray-50'
                        }`}
                      >
                        <div className="flex justify-between mb-2">
                          <h4 className="font-bold">{pred.label}</h4>
                          <span className={`font-medium ${
                            pred.confidence >= 0.9 ? 'text-green-600 dark:text-green-400' :
                            pred.confidence >= 0.7 ? 'text-blue-600 dark:text-blue-400' :
                            pred.confidence >= 0.5 ? 'text-yellow-600 dark:text-yellow-400' :
                            'text-red-600 dark:text-red-400'
                          }`}>
                            {(pred.confidence * 100).toFixed(1)}%
                          </span>
                        </div>
                        {pred.description && (
                          <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                            {pred.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 text-right">
                    <button
                      onClick={() => handleDelete(selectedItem.image_path, {stopPropagation: () => {}} as React.MouseEvent)}
                      className="flex items-center gap-1 px-4 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded transition-colors ml-auto"
                    >
                      <Trash2 size={16} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
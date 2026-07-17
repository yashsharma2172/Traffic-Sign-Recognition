import React from 'react';
import { Download, Info, ArrowRight } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface SignPrediction {
  label: string;
  confidence: number;
  description?: string;
}

interface ResultsDisplayProps {
  predictions: SignPrediction[];
  imageUrl: string | null;
  timestamp?: string;
}

const ResultsDisplay: React.FC<ResultsDisplayProps> = ({ 
  predictions, 
  imageUrl,
  timestamp 
}) => {
  const { darkMode } = useTheme();

  if (!predictions.length) {
    return null;
  }

  // Sort predictions by confidence (descending)
  const sortedPredictions = [...predictions].sort((a, b) => b.confidence - a.confidence);
  const topPrediction = sortedPredictions[0];

  const handleDownload = () => {
    if (!imageUrl) return;
    
    // Create an anchor element and set the download attributes
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `sign-detection-${timestamp || Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 dark:text-green-400';
    if (confidence >= 0.7) return 'text-blue-600 dark:text-blue-400';
    if (confidence >= 0.5) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  return (
    <div className={`rounded-lg overflow-hidden shadow ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
      <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h3 className="text-lg font-medium">Recognition Results</h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {timestamp || new Date().toLocaleTimeString()}
          </span>
          {imageUrl && (
            <button 
              onClick={handleDownload}
              className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-full transition-colors"
              aria-label="Download result"
            >
              <Download size={18} />
            </button>
          )}
        </div>
      </div>
      
      <div className="p-5">
        <div className={`mb-6 p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-blue-50'}`}>
          <div className="flex items-center gap-3 mb-2">
            <div className={`p-2 rounded-full ${darkMode ? 'bg-blue-600' : 'bg-blue-100'}`}>
              <Info size={20} className={darkMode ? 'text-blue-100' : 'text-blue-600'} />
            </div>
            <h4 className="font-semibold">Top Prediction</h4>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xl font-bold mb-1">{topPrediction.label}</p>
              <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {topPrediction.description || 'No description available'}
              </p>
            </div>
            <div className={`text-lg font-bold ${getConfidenceColor(topPrediction.confidence)}`}>
              {(topPrediction.confidence * 100).toFixed(1)}%
            </div>
          </div>
        </div>
        
        {sortedPredictions.length > 1 && (
          <div>
            <h4 className="font-medium mb-3">Other Possibilities</h4>
            <div className="space-y-3">
              {sortedPredictions.slice(1, 4).map((prediction, index) => (
                <div 
                  key={index}
                  className={`p-3 rounded-lg flex justify-between items-center ${
                    darkMode ? 'bg-gray-700/50 hover:bg-gray-700' : 'bg-gray-50 hover:bg-gray-100'
                  } transition-colors`}
                >
                  <div className="flex items-center gap-2">
                    <ArrowRight size={16} className="text-gray-400" />
                    <p>{prediction.label}</p>
                  </div>
                  <div className={`font-medium ${getConfidenceColor(prediction.confidence)}`}>
                    {(prediction.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsDisplay;
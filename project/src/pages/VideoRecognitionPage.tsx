import React, { useState } from 'react';
import VideoProcessor from '../components/VideoProcessor';
import ResultsDisplay, { SignPrediction } from '../components/ResultsDisplay';
import { AlertCircle, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

interface HistoryItem {
  timestamp: string;
  imageData: string;
  predictions: SignPrediction[];
}

const VideoRecognitionPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPredictions, setCurrentPredictions] = useState<SignPrediction[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { darkMode } = useTheme();

  const handleVideoSelect = (file: File | null) => {
    setSelectedFile(file);
    setCurrentPredictions([]);
    setError(null);
    // Clear history when new video is selected
    setHistory([]);
  };

  const processFrame = async (imageData: string) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      // Create a blob from the data URL
      const blob = await fetch(imageData).then(r => r.blob());
      
      // Create FormData and append the blob as an image file
      const formData = new FormData();
      formData.append('image', blob, 'frame.jpg');
      
      // Send the frame to the backend API
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // If no predictions or confidence is low, don't update
      if (!data.predictions || data.predictions.length === 0) {
        // Skip storing empty results
        setIsProcessing(false);
        return;
      }
      
      // Update current predictions
      setCurrentPredictions(data.predictions);
      
      // Add to history if the top prediction is confident enough (> 70%)
      if (data.predictions[0].confidence > 0.7) {
        const timestamp = new Date().toLocaleTimeString();
        
        // Only add to history if different from the last entry
        setHistory(prev => {
          // If the last prediction is the same as the current one, don't add
          const lastEntry = prev[0];
          if (lastEntry && lastEntry.predictions[0].label === data.predictions[0].label) {
            return prev;
          }
          
          // Add to the beginning of the array, limit to 5 items
          return [{
            timestamp,
            imageData,
            predictions: data.predictions
          }, ...prev].slice(0, 5);
        });
      }
    } catch (err) {
      console.error('Error processing frame:', err);
      setError('Failed to process video frame. Please try again.');
      
      // For development purposes, show simulated results
      if (process.env.NODE_ENV === 'development') {
        const mockPredictions: SignPrediction[] = [
          {
            label: 'Stop',
            confidence: 0.89,
            description: 'Stop sign - vehicle must come to a complete stop'
          },
          {
            label: 'No Entry',
            confidence: 0.07,
            description: 'No entry for vehicular traffic'
          },
          {
            label: 'One Way',
            confidence: 0.03,
            description: 'One way traffic'
          }
        ];
        
        setCurrentPredictions(mockPredictions);
        
        const timestamp = new Date().toLocaleTimeString();
        setHistory(prev => [{
          timestamp,
          imageData,
          predictions: mockPredictions
        }, ...prev].slice(0, 5));
      }
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Video Recognition</h1>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <VideoProcessor 
            onVideoSelect={handleVideoSelect}
            onFrameCapture={processFrame}
            isProcessing={isProcessing}
          />
          
          {error && (
            <div className="mt-4 p-4 bg-red-100 border border-red-200 rounded-lg text-red-800 flex items-start gap-2 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300">
              <AlertCircle size={20} className="shrink-0 mt-1" />
              <p>{error}</p>
            </div>
          )}
        </div>
        
        <div>
          {currentPredictions.length > 0 && (
            <ResultsDisplay 
              predictions={currentPredictions} 
              imageUrl={history[0]?.imageData || null}
            />
          )}
        </div>
      </div>
      
      {history.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center gap-2 mb-4">
            <History size={20} />
            <h2 className="text-xl font-semibold">Detection History</h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {history.map((item, index) => (
              <div 
                key={index} 
                className={`rounded-lg overflow-hidden shadow ${darkMode ? 'bg-gray-800' : 'bg-white'} hover:shadow-md transition-shadow`}
              >
                <div className="aspect-video relative">
                  <img 
                    src={item.imageData} 
                    alt={`Detected ${item.predictions[0]?.label}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent text-white p-3">
                    <p className="font-bold text-lg">{item.predictions[0]?.label}</p>
                    <div className="flex justify-between text-sm">
                      <span>{(item.predictions[0]?.confidence * 100).toFixed(1)}% confidence</span>
                      <span>{item.timestamp}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">How Video Recognition Works</h2>
        <ol className="list-decimal ml-5 space-y-3">
          <li>Upload a video or use your camera to capture a live stream</li>
          <li>The system will analyze frames from the video in real-time</li>
          <li>When traffic signs are detected, they'll be shown with confidence scores</li>
          <li>The detection history will display the most recently recognized signs</li>
        </ol>
        
        <div className="mt-6 p-4 border rounded-lg bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 text-blue-800 dark:text-blue-200">
          <p className="font-medium">Tips for better recognition:</p>
          <ul className="mt-1 text-sm list-disc ml-5 space-y-1">
            <li>Keep the camera steady and avoid rapid movements</li>
            <li>Ensure good lighting conditions for better detection</li>
            <li>Try to center the sign in the frame when possible</li>
            <li>Allow a few seconds for each sign to be properly detected</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VideoRecognitionPage;
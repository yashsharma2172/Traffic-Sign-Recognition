import React, { useState } from 'react';
import ImageUploader from '../components/ImageUploader';
import ResultsDisplay, { SignPrediction } from '../components/ResultsDisplay';
import { AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ImageRecognitionPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [predictions, setPredictions] = useState<SignPrediction[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = async (file: File | null, imageUrl: string | null) => {
    setSelectedFile(file);
    setPreviewUrl(imageUrl);
    setPredictions([]);
    setError(null);
    
    if (file) {
      analyzeImage(file);
    }
  };

  const analyzeImage = async (file: File) => {
    setIsAnalyzing(true);
    setError(null);
    
    // Create FormData for the image
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      // Send the image to the backend API
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error(`Error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Simulating a prediction result
      setPredictions(data.predictions || []);
      
      if (data.predictions && data.predictions.length > 0) {
        toast.success(`Detected: ${data.predictions[0].label}`);
      } else {
        toast.info('No traffic signs detected in the image');
      }
    } catch (err) {
      console.error('Error analyzing image:', err);
      setError('Failed to analyze the image. Please try again.');
      toast.error('Error analyzing image');
      
      // For development purposes, show simulated results
      if (process.env.NODE_ENV === 'development') {
        const mockPredictions: SignPrediction[] = [
          {
            label: 'Speed Limit 30',
            confidence: 0.92,
            description: 'Speed limit of 30 kilometers per hour'
          },
          {
            label: 'Speed Limit 50',
            confidence: 0.05,
            description: 'Speed limit of 50 kilometers per hour'
          },
          {
            label: 'Yield',
            confidence: 0.02,
            description: 'Yield right of way to other vehicles'
          }
        ];
        setPredictions(mockPredictions);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Image Recognition</h1>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <ImageUploader 
            onImageSelect={handleImageSelect} 
            isLoading={isAnalyzing}
          />
          
          {error && (
            <div className="mt-4 p-4 bg-red-100 border border-red-200 rounded-lg text-red-800 flex items-start gap-2">
              <AlertCircle size={20} className="shrink-0 mt-1" />
              <p>{error}</p>
            </div>
          )}
        </div>
        
        {(predictions.length > 0 || isAnalyzing) && (
          <div>
            <ResultsDisplay 
              predictions={predictions} 
              imageUrl={previewUrl}
            />
          </div>
        )}
      </div>
      
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">How It Works</h2>
        <ol className="list-decimal ml-5 space-y-3">
          <li>Upload an image or take a photo of a traffic sign</li>
          <li>Our AI model will analyze the image and detect any traffic signs present</li>
          <li>View the results showing the type of sign, confidence level, and description</li>
          <li>You can download the results or continue analyzing other images</li>
        </ol>
        
        <div className="mt-6 p-4 border rounded-lg bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200">
          <p className="font-medium">Note about accuracy:</p>
          <p className="mt-1 text-sm">
            The model works best with clear, well-lit images of traffic signs. Poor lighting, extreme angles, or partial
            visibility may reduce accuracy. For optimal results, ensure the sign is clearly visible in the image.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImageRecognitionPage;
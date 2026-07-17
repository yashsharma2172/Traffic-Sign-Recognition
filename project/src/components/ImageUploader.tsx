import React, { useState, useRef } from 'react';
import { Upload, Camera, X, Loader2, Download } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

interface ImageUploaderProps {
  onImageSelect: (file: File | null, imageUrl: string | null) => void;
  processedImageUrl: string | null;
  isLoading?: boolean;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  onImageSelect, 
  processedImageUrl,
  isLoading = false 
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { darkMode } = useTheme();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      const imageUrl = URL.createObjectURL(file);
      setPreviewUrl(imageUrl);
      onImageSelect(file, imageUrl);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (!file.type.startsWith('image/')) {
        toast.error('Please drop an image file');
        return;
      }
      
      const imageUrl = URL.createObjectURL(file);
      setPreviewUrl(imageUrl);
      onImageSelect(file, imageUrl);
    }
  };

  const startCamera = async () => {
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Could not access camera. Please check permissions.');
      setCameraActive(false);
    }
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], "captured-image.jpg", { type: "image/jpeg" });
          const imageUrl = URL.createObjectURL(blob);
          setPreviewUrl(imageUrl);
          onImageSelect(file, imageUrl);
          stopCamera();
        }
      }, 'image/jpeg', 0.95);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const clearImage = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onImageSelect(null, null);
  };

  const handleDownload = () => {
    if (processedImageUrl) {
      window.location.href = `http://localhost:5000/download/${processedImageUrl}`;
    }
  };

  return (
    <div className={`rounded-lg overflow-hidden shadow ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
      <div className="p-5 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium">Upload Traffic Sign Image</h3>
      </div>
      
      {cameraActive ? (
        <div className="relative">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-auto" 
          />
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            <button
              onClick={captureImage}
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-3 transition-colors"
              aria-label="Take photo"
            >
              <Camera size={24} />
            </button>
            <button
              onClick={stopCamera}
              className="bg-red-600 hover:bg-red-700 text-white rounded-full p-3 transition-colors"
              aria-label="Cancel"
            >
              <X size={24} />
            </button>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : previewUrl ? (
        <div className="relative">
          <img 
            src={processedImageUrl ? `data:image/jpeg;base64,${processedImageUrl}` : previewUrl} 
            alt="Preview" 
            className="w-full h-auto max-h-[500px] object-contain" 
          />
          {isLoading && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <div className="flex flex-col items-center text-white">
                <Loader2 className="animate-spin h-8 w-8 mb-2" />
                <span>Analyzing image...</span>
              </div>
            </div>
          )}
          <div className="absolute top-2 right-2 flex gap-2">
            {processedImageUrl && (
              <button
                onClick={handleDownload}
                className="bg-green-600 hover:bg-green-700 text-white rounded-full p-2 shadow-md transition-colors"
                aria-label="Download processed image"
              >
                <Download size={20} />
              </button>
            )}
            <button
              onClick={clearImage}
              className="bg-white hover:bg-gray-100 text-gray-800 rounded-full p-2 shadow-md transition-colors"
              aria-label="Remove image"
              disabled={isLoading}
            >
              <X size={20} />
            </button>
          </div>
        </div>
      ) : (
        <div 
          className={`flex flex-col items-center justify-center p-10 h-64 border-2 border-dashed rounded-md ${
            darkMode 
              ? 'border-gray-600 hover:border-gray-500' 
              : 'border-gray-300 hover:border-gray-400'
          } transition-colors cursor-pointer`}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
        >
          <Upload size={38} className={`mb-3 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
          <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            <span className="font-medium text-blue-600">Click to upload</span> or drag and drop
          </p>
          <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            PNG, JPG, or WEBP (max. 10MB)
          </p>
          <div className="flex gap-2 mt-5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
            >
              Browse Files
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                startCamera();
              }}
              className="px-4 py-2 text-sm bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
            >
              Use Camera
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
import React, { useState, useRef, useEffect } from 'react';
import { Upload, Camera, X, Loader2, Play, Pause, Square } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

interface VideoProcessorProps {
  onVideoSelect: (file: File | null) => void;
  onFrameCapture: (imageData: string) => void;
  isProcessing: boolean;
}

const VideoProcessor: React.FC<VideoProcessorProps> = ({ 
  onVideoSelect, 
  onFrameCapture,
  isProcessing 
}) => {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [captureInterval, setCaptureInterval] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { darkMode } = useTheme();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        toast.error('Please select a video file');
        return;
      }
      
      const videoUrl = URL.createObjectURL(file);
      setVideoUrl(videoUrl);
      onVideoSelect(file);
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
      if (!file.type.startsWith('video/')) {
        toast.error('Please drop a video file');
        return;
      }
      
      const videoUrl = URL.createObjectURL(file);
      setVideoUrl(videoUrl);
      onVideoSelect(file);
    }
  };

  const startCamera = async () => {
    if (isProcessing) return;
    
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

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    stopCapture();
  };

  const clearVideo = () => {
    setVideoUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    onVideoSelect(null);
    stopCapture();
  };

  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = canvas.toDataURL('image/jpeg', 0.8);
      onFrameCapture(imageData);
    }
  };

  const startCapture = () => {
    if (isProcessing) return;
    
    setIsPlaying(true);
    if (videoRef.current) {
      videoRef.current.play();
    }
    
    // Capture frames every 500ms
    const interval = window.setInterval(() => {
      captureFrame();
    }, 500);
    
    setCaptureInterval(interval);
  };

  const stopCapture = () => {
    setIsPlaying(false);
    if (videoRef.current) {
      videoRef.current.pause();
    }
    
    if (captureInterval !== null) {
      clearInterval(captureInterval);
      setCaptureInterval(null);
    }
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      stopCapture();
    } else {
      startCapture();
    }
  };

  useEffect(() => {
    return () => {
      // Clean up on component unmount
      if (captureInterval !== null) {
        clearInterval(captureInterval);
      }
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
      }
    };
  }, [captureInterval]);

  return (
    <div className={`rounded-lg overflow-hidden shadow ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>
      <div className="p-5 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-medium">Traffic Sign Video Analysis</h3>
      </div>
      
      {cameraActive || videoUrl ? (
        <div className="relative">
          <video 
            ref={videoRef} 
            src={cameraActive ? undefined : videoUrl || undefined}
            autoPlay={cameraActive}
            playsInline 
            loop={!cameraActive}
            muted
            className="w-full h-auto" 
          />
          
          {isProcessing && (
            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
              <div className="flex flex-col items-center text-white">
                <Loader2 className="animate-spin h-8 w-8 mb-2" />
                <span>Processing video...</span>
              </div>
            </div>
          )}
          
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
            {cameraActive ? (
              <>
                <button
                  onClick={togglePlayPause}
                  disabled={isProcessing}
                  className={`text-white rounded-full p-3 transition-colors ${
                    isPlaying 
                      ? 'bg-yellow-600 hover:bg-yellow-700' 
                      : 'bg-green-600 hover:bg-green-700'
                  } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                  aria-label={isPlaying ? "Pause" : "Start"}
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button
                  onClick={stopCamera}
                  disabled={isProcessing}
                  className={`bg-red-600 hover:bg-red-700 text-white rounded-full p-3 transition-colors ${
                    isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  aria-label="Stop camera"
                >
                  <Square size={24} />
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={togglePlayPause}
                  disabled={isProcessing}
                  className={`text-white rounded-full p-3 transition-colors ${
                    isPlaying 
                      ? 'bg-yellow-600 hover:bg-yellow-700' 
                      : 'bg-green-600 hover:bg-green-700'
                  } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                  aria-label={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                </button>
                <button
                  onClick={clearVideo}
                  disabled={isProcessing}
                  className={`bg-red-600 hover:bg-red-700 text-white rounded-full p-3 transition-colors ${
                    isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  aria-label="Remove video"
                >
                  <X size={24} />
                </button>
              </>
            )}
          </div>
          
          <canvas ref={canvasRef} className="hidden" />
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
            MP4, WebM, or OGG (max. 100MB)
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
              className="px-4 py-2 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded transition-colors"
            >
              Use Camera
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="video/*"
            onChange={handleFileChange}
          />
        </div>
      )}
    </div>
  );
};

export default VideoProcessor;
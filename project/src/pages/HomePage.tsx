import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Image, Video, Info, AlertTriangle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { darkMode } = useTheme();

  return (
    <div className="max-w-6xl mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">Traffic Sign Recognition</h1>
        <p className="text-lg max-w-3xl mx-auto">
          Upload images or use your camera to identify traffic signs with our advanced AI model.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-16">
        <div 
          className={`rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer group ${
            darkMode ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
          }`}
          onClick={() => navigate('/image')}
        >
          <div className="p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Image size={32} />
            </div>
            <h2 className="text-xl font-semibold mb-3">Image Recognition</h2>
            <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Upload an image or take a photo to identify traffic signs instantly.
            </p>
            <button 
              className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/image');
              }}
            >
              Start Now
            </button>
          </div>
        </div>

        <div 
          className={`rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer group ${
            darkMode ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'
          }`}
          onClick={() => navigate('/video')}
        >
          <div className="p-6 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Video size={32} />
            </div>
            <h2 className="text-xl font-semibold mb-3">Video Recognition</h2>
            <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Analyze video streams or uploaded videos to detect traffic signs in real-time.
            </p>
            <button 
              className="mt-6 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                navigate('/video');
              }}
            >
              Start Now
            </button>
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-6 mb-12 ${darkMode ? 'bg-gray-800' : 'bg-blue-50'}`}>
        <div className="flex items-start gap-4">
          <div className={`mt-1 p-2 rounded-full ${darkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>
            <Info size={24} />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">How It Works</h3>
            <p className="mb-4">
              Our traffic sign recognition system uses a state-of-the-art deep learning model to identify
              and classify road signs from images and videos with high accuracy.
            </p>
            <ol className={`list-decimal ml-5 space-y-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              <li>Upload an image or video, or use your camera</li>
              <li>Our AI analyzes the content in real-time</li>
              <li>View detailed results showing detected signs with confidence scores</li>
              <li>Save and share your results</li>
            </ol>
          </div>
        </div>
      </div>

      <div className={`rounded-xl p-6 ${darkMode ? 'bg-amber-900/20 text-amber-200' : 'bg-amber-50 text-amber-800'}`}>
        <div className="flex items-start gap-4">
          <div className={`mt-1 p-2 rounded-full ${darkMode ? 'bg-amber-900/40 text-amber-300' : 'bg-amber-100 text-amber-700'}`}>
            <AlertTriangle size={24} />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">Important Note</h3>
            <p>
              This system is designed as an assistive tool and should not be solely relied upon for driving decisions.
              Always follow the traffic rules and use your judgment when on the road.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
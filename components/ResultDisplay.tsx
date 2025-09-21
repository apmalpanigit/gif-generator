
import React from 'react';

interface ResultDisplayProps {
  videoUrl: string;
  onReset: () => void;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ videoUrl, onReset }) => {
  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="text-2xl font-bold text-center">Your GIF is Ready!</h2>
      <div className="w-full aspect-square bg-gray-900 rounded-lg overflow-hidden border border-gray-700">
        <video
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-contain"
        >
          Your browser does not support the video tag.
        </video>
      </div>
      <div className="flex flex-col sm:flex-row gap-4 w-full">
        <a
          href={videoUrl}
          download="generated-gif.mp4"
          className="flex-1 text-center py-3 px-6 text-lg font-semibold rounded-lg transition-all duration-300 ease-in-out bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white transform hover:scale-105"
        >
          Download
        </a>
        <button
          onClick={onReset}
          className="flex-1 py-3 px-6 text-lg font-semibold rounded-lg transition-all duration-300 ease-in-out bg-gray-600 hover:bg-gray-500 text-white"
        >
          Create Another
        </button>
      </div>
    </div>
  );
};

export default ResultDisplay;

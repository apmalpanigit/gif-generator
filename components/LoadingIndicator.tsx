
import React from 'react';

interface LoadingIndicatorProps {
  message: string;
}

const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 min-h-[300px]">
      <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-purple-400"></div>
      <p className="text-gray-300 mt-6 text-center text-lg">{message}</p>
      <p className="text-gray-500 mt-2 text-sm">This can take a few minutes...</p>
    </div>
  );
};

export default LoadingIndicator;

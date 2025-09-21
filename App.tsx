
import React, { useState, useCallback, useEffect } from 'react';
import { generateGif } from './services/geminiService';
import { LOADING_MESSAGES } from './constants';
import ImageUploader from './components/ImageUploader';
import LoadingIndicator from './components/LoadingIndicator';
import ResultDisplay from './components/ResultDisplay';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>(LOADING_MESSAGES[0]);
  const [error, setError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    // Fix: Use ReturnType<typeof setTimeout> for browser compatibility instead of NodeJS.Timeout
    let interval: ReturnType<typeof setTimeout> | null = null;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingMessage(prev => {
          const currentIndex = LOADING_MESSAGES.indexOf(prev);
          const nextIndex = (currentIndex + 1) % LOADING_MESSAGES.length;
          return LOADING_MESSAGES[nextIndex];
        });
      }, 3000);
    } else if (interval) {
      clearInterval(interval);
    }

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isLoading]);

  const handleImageUpload = (file: File, base64: string) => {
    setImageFile(file);
    setImageBase64(base64);
    setError(null);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!prompt || !imageBase64 || !imageFile) {
      setError('Please provide both an image and a text prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedVideoUrl(null);

    try {
      // remove the "data:image/...;base64," prefix
      const pureBase64 = imageBase64.split(',')[1];
      const videoUrl = await generateGif(prompt, pureBase64, imageFile.type);
      setGeneratedVideoUrl(videoUrl);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during GIF generation.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, imageBase64, imageFile]);
  
  const handleReset = () => {
    setPrompt('');
    setImageFile(null);
    setImageBase64(null);
    setGeneratedVideoUrl(null);
    setError(null);
    setIsLoading(false);
  };

  const isButtonDisabled = isLoading || !prompt || !imageFile;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-600">
            AI GIF Generator
          </h1>
          <p className="text-gray-400 mt-2">Turn any image into an animated GIF with a simple prompt.</p>
        </header>

        <main className="bg-gray-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl shadow-indigo-900/20 border border-gray-700">
          {generatedVideoUrl ? (
            <ResultDisplay videoUrl={generatedVideoUrl} onReset={handleReset} />
          ) : isLoading ? (
            <LoadingIndicator message={loadingMessage} />
          ) : (
            <div className="flex flex-col gap-6">
              <ImageUploader onImageUpload={handleImageUpload} currentImage={imageBase64} />
              
              <div>
                <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
                  Animation Prompt
                </label>
                <textarea
                  id="prompt"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., a neon hologram of the subject driving a car at top speed"
                  rows={3}
                  className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 resize-none"
                />
              </div>

              {error && <p className="text-red-400 text-sm text-center">{error}</p>}

              <button
                onClick={handleGenerateClick}
                disabled={isButtonDisabled}
                className={`w-full py-3 px-6 text-lg font-semibold rounded-lg transition-all duration-300 ease-in-out
                  ${isButtonDisabled 
                    ? 'bg-gray-600 cursor-not-allowed text-gray-400' 
                    : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500/50'
                  }`}
              >
                Generate GIF
              </button>
            </div>
          )}
        </main>
      </div>
       <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
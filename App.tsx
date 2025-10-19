
import React, { useState, useCallback } from 'react';
import { analyzeImage, generateImageVariation } from './services/geminiService';
import type { GeneratedImage } from './types';
import { ImageUploader } from './components/ImageUploader';
import { GeneratedImageCard } from './components/GeneratedImageCard';
import { Spinner } from './components/Spinner';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<File | null>(null);
  const [originalImagePreview, setOriginalImagePreview] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [fullScreenImage, setFullScreenImage] = useState<GeneratedImage | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // remove data url prefix: data:image/png;base64,
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageUpload = (file: File) => {
    setOriginalImage(file);
    setOriginalImagePreview(URL.createObjectURL(file));
    setGeneratedImages([]);
    setError(null);
  };

  const handleGenerateClick = useCallback(async () => {
    if (!originalImage) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      setLoadingStep('Converting image...');
      const imageBase64 = await fileToBase64(originalImage);

      setLoadingStep('Analyzing product and creating concepts...');
      const prompts = await analyzeImage(imageBase64, originalImage.type);
      
      if(prompts.length === 0) {
        throw new Error("AI could not generate photoshoot concepts. Please try another image.");
      }

      setLoadingStep(`Generating ${prompts.length} variations...`);
      const imagePromises = prompts.map((prompt, index) =>
        generateImageVariation(imageBase64, originalImage.type, prompt).then(newImageBase64 => ({
          id: index,
          src: `data:image/jpeg;base64,${newImageBase64}`,
          prompt: prompt,
        }))
      );

      const newImages = await Promise.all(imagePromises);
      setGeneratedImages(newImages);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  }, [originalImage]);

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            AI Product Shoot
          </h1>
          <p className="text-gray-300 mt-3 text-lg">A product by Astex AI</p>
          <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
            Upload a product photo, and our AI will generate six professional, high-quality photoshoot variations for you.
          </p>
        </header>

        <main>
          <div className="flex flex-col items-center gap-6 mb-12">
            <div className="w-full max-w-md">
              <ImageUploader onImageUpload={handleImageUpload} preview={originalImagePreview} />
            </div>
            <div className="w-full max-w-md text-center">
              <button
                onClick={handleGenerateClick}
                disabled={!originalImage || isLoading}
                className="w-full max-w-xs px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
              >
                {isLoading ? 'Generating...' : 'Generate Photoshoots'}
              </button>
              {error && <p className="text-red-400 mt-4 text-center">{error}</p>}
            </div>
          </div>

          {isLoading && (
            <div className="text-center my-10">
              <Spinner />
              <p className="text-lg text-gray-300 mt-4 animate-pulse">{loadingStep}</p>
            </div>
          )}

          {generatedImages.length > 0 && (
            <div>
              <h2 className="text-3xl font-bold text-center mb-8">Generated Variations</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {generatedImages.map(image => (
                  <GeneratedImageCard
                    key={image.id}
                    image={image}
                    onViewFullScreen={() => setFullScreenImage(image)}
                  />
                ))}
              </div>
            </div>
          )}
        </main>

        {fullScreenImage && (
            <div 
              className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
              onClick={() => setFullScreenImage(null)}
            >
                <img 
                    src={fullScreenImage.src} 
                    alt={fullScreenImage.prompt} 
                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl" 
                    onClick={(e) => e.stopPropagation()}
                />
                <button
                    onClick={() => setFullScreenImage(null)}
                    className="absolute top-5 right-5 text-white bg-black/50 rounded-full p-2 hover:bg-black/80 transition-colors"
                    aria-label="Close full screen view"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        )}

      </div>
    </div>
  );
};

export default App;

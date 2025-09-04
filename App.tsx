
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ImageDisplay from './components/ImageDisplay';
import Spinner from './components/Spinner';
import { generateArtisticPortrait } from './services/geminiService';
import { DownloadIcon } from './components/icons/DownloadIcon';

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File) => {
    setOriginalImageFile(file);
    setGeneratedImage(null);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGeneration = useCallback(async () => {
    if (!originalImageFile) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setGeneratedImage(null);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(originalImageFile);
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(',')[1];
        if (!base64Data) {
            setError('Could not process the image file.');
            setIsLoading(false);
            return;
        }

        const result = await generateArtisticPortrait(base64Data, originalImageFile.type);
        if (result.image) {
            setGeneratedImage(`data:image/png;base64,${result.image}`);
        } else {
            setError(result.text || 'Failed to generate image. The model may have returned only text.');
        }
        setIsLoading(false);
      };
      reader.onerror = () => {
        setError('Failed to read the uploaded file.');
        setIsLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setIsLoading(false);
    }
  }, [originalImageFile]);
  
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `artistic-portrait-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-gray-400 mb-8">
            Upload a photo to transform it into a high-resolution, black and white artistic portrait.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-semibold text-center text-cyan-400">Original Image</h2>
              <ImageUploader onFileSelect={handleFileSelect} imageUrl={originalImage} />
            </div>
            
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-semibold text-center text-purple-400">Artistic Portrait</h2>
              <ImageDisplay imageUrl={generatedImage} isLoading={isLoading} />
            </div>
          </div>
          
          {error && (
            <div className="mt-8 text-center bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded-lg" role="alert">
              <strong className="font-bold">Error: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}

          <div className="mt-8 flex flex-col items-center justify-center gap-4">
            {originalImage && !isLoading && (
              <button
                onClick={handleGeneration}
                disabled={isLoading}
                className="w-full md:w-1/2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out text-lg shadow-lg shadow-cyan-900/50 transform hover:scale-105"
              >
                {isLoading ? 'Generating...' : 'Generate Artistic Portrait'}
              </button>
            )}
            {generatedImage && !isLoading && (
                <button
                    onClick={handleDownload}
                    className="w-full md:w-1/2 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 ease-in-out text-lg shadow-lg shadow-purple-900/50 flex items-center justify-center gap-2 transform hover:scale-105"
                >
                    <DownloadIcon />
                    Download Portrait
                </button>
            )}
            {isLoading && (
                <div className="flex flex-col items-center text-center text-gray-400 p-4 border border-gray-700 rounded-lg bg-gray-800/50">
                    <Spinner />
                    <p className="mt-4 text-lg">Generating your masterpiece...</p>
                    <p className="text-sm">This may take a moment. The AI is carefully crafting the light, texture, and mood.</p>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

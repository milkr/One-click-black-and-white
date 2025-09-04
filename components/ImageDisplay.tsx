
import React from 'react';
import Spinner from './Spinner';

interface ImageDisplayProps {
  imageUrl: string | null;
  isLoading: boolean;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ imageUrl, isLoading }) => {
  return (
    <div className="relative w-full aspect-square border-2 border-gray-700 bg-gray-800/50 rounded-lg flex items-center justify-center p-2">
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-900/80 rounded-lg">
          <Spinner />
        </div>
      )}
      {!isLoading && !imageUrl && (
        <div className="text-gray-500 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="mt-2">Your generated portrait will appear here.</p>
        </div>
      )}
      {imageUrl && !isLoading && (
        <img src={imageUrl} alt="Generated artistic portrait" className="max-h-full max-w-full object-contain rounded-md" />
      )}
    </div>
  );
};

export default ImageDisplay;

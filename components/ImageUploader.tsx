
import React, { useRef, useState } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  imageUrl: string | null;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onFileSelect, imageUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFileName(file.name);
      onFileSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div
      className="relative w-full aspect-square border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center text-center p-4 cursor-pointer hover:border-cyan-500 hover:bg-gray-800/50 transition-all duration-300"
      onClick={handleClick}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      {imageUrl ? (
        <img src={imageUrl} alt="Original upload" className="max-h-full max-w-full object-contain rounded-md" />
      ) : (
        <div className="text-gray-400">
          <UploadIcon />
          <p className="mt-2 font-semibold">Click to upload an image</p>
          <p className="text-xs text-gray-500">PNG, JPG, or WEBP</p>
        </div>
      )}
       {fileName && !imageUrl && <p className="mt-2 text-sm text-gray-500">{fileName}</p>}
    </div>
  );
};

export default ImageUploader;

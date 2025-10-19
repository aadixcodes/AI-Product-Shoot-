
import React from 'react';
import type { GeneratedImage } from '../types';

interface GeneratedImageCardProps {
  image: GeneratedImage;
  onViewFullScreen: () => void;
}

export const GeneratedImageCard: React.FC<GeneratedImageCardProps> = ({ image, onViewFullScreen }) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.src;
    link.download = `ai-photoshoot-${image.id}.jpeg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="group relative bg-gray-800 rounded-2xl shadow-lg overflow-hidden aspect-square">
      <div className="w-full h-full overflow-hidden">
        <img
          src={image.src}
          alt={`Generated variation ${image.id}`}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="absolute inset-0 bg-black bg-opacity-60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
        <div className="flex justify-end gap-2">
            <ControlButton onClick={onViewFullScreen} aria-label="View Full Screen">
                <FullScreenIcon />
            </ControlButton>
            <ControlButton onClick={handleDownload} aria-label="Download Image">
                <DownloadIcon />
            </ControlButton>
        </div>
         <p className="text-sm text-gray-200 line-clamp-3">{image.prompt}</p>
      </div>
    </div>
  );
};

interface ControlButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
}

const ControlButton: React.FC<ControlButtonProps> = ({ children, ...props }) => (
    <button
        {...props}
        className="w-10 h-10 bg-gray-900 bg-opacity-70 text-white rounded-full flex items-center justify-center hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
    >
        {children}
    </button>
)

const FullScreenIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1v4m0 0h-4m4 0l-5-5M4 16v4m0 0h4m-4 0l5-5m11 1v-4m0 0h-4m4 0l-5 5" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

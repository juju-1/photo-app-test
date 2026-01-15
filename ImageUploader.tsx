import React, { useCallback, useState } from 'react';
import { UploadedImage } from '../types';
import { ImageEditor } from './ImageEditor';

interface ImageUploaderProps {
  onImageSelected: (image: UploadedImage | null) => void;
  selectedImage: UploadedImage | null;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, selectedImage }) => {
  const [dragActive, setDragActive] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      const mimeType = result.split(',')[0].split(':')[1].split(';')[0];

      onImageSelected({
        base64,
        mimeType,
        previewUrl: result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const removeImage = () => {
    onImageSelected(null);
  };

  const handleSaveEdit = (base64: string, mimeType: string) => {
    const previewUrl = `data:${mimeType};base64,${base64}`;
    onImageSelected({
      base64,
      mimeType,
      previewUrl
    });
    setIsEditing(false);
  };

  return (
    <div className="w-full mb-6">
      {isEditing && selectedImage && (
        <ImageEditor 
          imageUrl={selectedImage.previewUrl}
          onSave={handleSaveEdit}
          onCancel={() => setIsEditing(false)}
        />
      )}

      {selectedImage ? (
        <div className="relative group rounded-xl overflow-hidden border border-slate-700 bg-slate-800 shadow-md">
           <div className="aspect-video w-full relative bg-slate-900 flex items-center justify-center">
            <img 
              src={selectedImage.previewUrl} 
              alt="Reference" 
              className="max-h-64 object-contain" 
            />
           </div>
          
          <div className="absolute top-2 right-2 flex gap-2">
            <button 
              onClick={() => setIsEditing(true)}
              className="bg-slate-800/80 hover:bg-indigo-600 text-white p-2 rounded-lg shadow-lg transition-colors backdrop-blur-sm border border-slate-600 hover:border-indigo-500"
              title="Edit image"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
            <button 
              onClick={removeImage}
              className="bg-slate-800/80 hover:bg-red-600 text-white p-2 rounded-lg shadow-lg transition-colors backdrop-blur-sm border border-slate-600 hover:border-red-500"
              title="Remove image"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-sm p-2 text-xs text-white text-center">
            Using as reference image
          </div>
        </div>
      ) : (
        <div 
          className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer
            ${dragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-slate-700 hover:border-slate-500 bg-slate-800/50 hover:bg-slate-800'}
          `}
          onDragEnter={handleDrag} 
          onDragLeave={handleDrag} 
          onDragOver={handleDrag} 
          onDrop={handleDrop}
        >
          <input 
            type="file" 
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
            onChange={handleChange}
            accept="image/*"
          />
          <div className="bg-slate-700 p-3 rounded-full mb-3 text-indigo-400">
             <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
          <p className="text-slate-300 font-medium mb-1">Click or drag image to upload</p>
          <p className="text-slate-500 text-xs">Use a reference image for transformations (optional)</p>
        </div>
      )}
    </div>
  );
};
import React, { useRef } from 'react';
import { Upload, Loader2, ImagePlus } from 'lucide-react';

interface AvatarUploaderProps {
    apiKey?: string; // Kept for compat, but we might not need it if checking locally
    onUploadStart: () => void;
    onUploadComplete: (originalUrl: string) => void;
    onError: (msg: string) => void;
    isGenerating: boolean;
}

export const AvatarUploader: React.FC<AvatarUploaderProps> = ({
    onUploadStart,
    onUploadComplete,
    onError,
    isGenerating
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const resizeImage = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target?.result as string;
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 1024;
                    const MAX_HEIGHT = 1024;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', 0.8)); // Compress to JPEG 80%
                };
                img.onerror = (err) => reject(err);
            };
            reader.onerror = (err) => reject(err);
        });
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        onUploadStart();

        try {
            const resizedBase64 = await resizeImage(file);
            onUploadComplete(resizedBase64);
        } catch (error) {
            console.error("Image processing failed", error);
            onError("Failed to process image.");
        }
    };

    return (
        <div
            onClick={() => !isGenerating && fileInputRef.current?.click()}
            className={`
                group relative w-full aspect-square rounded-2xl border-2 border-dashed border-stone-200 
                flex flex-col items-center justify-center text-center cursor-pointer 
                hover:border-stone-400 hover:bg-stone-50 transition-all duration-300
                ${isGenerating ? 'pointer-events-none opacity-80' : ''}
            `}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
            />

            {isGenerating ? (
                <div className="flex flex-col items-center text-stone-500 animate-pulse">
                    <Loader2 className="animate-spin mb-3 text-indigo-500" size={32} />
                    <span className="text-sm font-medium">Aging in progress...</span>
                    <span className="text-[10px] text-stone-400 mt-1">Consulting the timeline</span>
                </div>
            ) : (
                <div className="flex flex-col items-center gap-3 text-stone-400 group-hover:text-stone-600 transition-colors">
                    <div className="p-4 bg-stone-100 rounded-full group-hover:scale-110 transition-transform duration-300 group-hover:bg-white group-hover:shadow-sm">
                        <ImagePlus size={28} />
                    </div>
                    <div>
                        <span className="block text-sm font-semibold text-stone-600">Upload Selfie</span>
                        <span className="block text-xs mt-1">JPG/PNG, Max 5MB</span>
                    </div>
                </div>
            )}
        </div>
    );
};

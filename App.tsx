
import React, { useState, useCallback } from 'react';
import { fileToBase64 } from './utils/fileUtils';
import { generateImageEdit, EditResult } from './services/geminiService';
import { UploadIcon, SparklesIcon, LoadingSpinner } from './components/icons';

// Component for the image upload area
const ImageUploader: React.FC<{ onImageSelect: (file: File) => void; imageUrl: string | null }> = ({ onImageSelect, imageUrl }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            onImageSelect(e.target.files[0]);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onImageSelect(e.dataTransfer.files[0]);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    return (
        <div className="w-full">
            <label 
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed border-slate-300 rounded-lg cursor-pointer bg-slate-50 hover:bg-slate-100 transition-colors"
            >
                {imageUrl ? (
                    <img src={imageUrl} alt="Uploaded preview" className="object-contain w-full h-full rounded-lg" />
                ) : (
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-slate-500">
                        <UploadIcon className="w-10 h-10 mb-3" />
                        <p className="mb-2 text-sm font-semibold">Click to upload or drag and drop</p>
                        <p className="text-xs">PNG, JPG, or WEBP</p>
                    </div>
                )}
                <input type="file" accept="image/png, image/jpeg, image/webp" className="hidden" onChange={handleFileChange} />
            </label>
        </div>
    );
};

// Component for displaying the AI-generated results
const ResultDisplay: React.FC<{ isLoading: boolean; result: EditResult | null; error: string | null }> = ({ isLoading, result, error }) => {
    return (
        <div className="w-full h-full min-h-[40rem] bg-white rounded-lg shadow-lg flex flex-col items-center justify-center p-6 text-center">
            {isLoading && (
                <div className="flex flex-col items-center text-slate-500">
                    <LoadingSpinner className="w-12 h-12 text-indigo-500"/>
                    <p className="mt-4 text-lg font-semibold animate-pulse">Scanning the skies...</p>
                    <p className="text-sm">Our AI is crafting your new image.</p>
                </div>
            )}
            {!isLoading && error && (
                <div className="text-red-500">
                    <h3 className="text-lg font-bold">An Error Occurred</h3>
                    <p className="text-sm">{error}</p>
                </div>
            )}
            {!isLoading && !error && !result && (
                <div className="flex flex-col items-center text-slate-400">
                    <SparklesIcon className="w-16 h-16 mb-4 text-indigo-300" />
                    <h3 className="text-xl font-bold">Your creation awaits</h3>
                    <p className="mt-2 max-w-sm">Upload an image and describe the changes you'd like to see. The generated image and suggestions will appear here.</p>
                </div>
            )}
            {!isLoading && !error && result && (
                <div className="flex flex-col items-center w-full h-full">
                    <h3 className="text-2xl font-bold text-slate-800 mb-4">Generated Image</h3>
                    {result.image ? (
                        <img src={`data:image/png;base64,${result.image}`} alt="Generated result" className="object-contain w-full h-80 rounded-lg shadow-md mb-6" />
                    ) : (
                        <div className="w-full h-80 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 mb-6">No image was generated.</div>
                    )}
                    <div className="w-full text-left p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <h4 className="text-lg font-semibold text-slate-700 mb-2">AI Suggestions:</h4>
                        <p className="text-slate-600 whitespace-pre-wrap">{result.text || "No text suggestions were provided."}</p>
                    </div>
                </div>
            )}
        </div>
    );
};


export default function App() {
    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
    const [prompt, setPrompt] = useState<string>('');
    const [result, setResult] = useState<EditResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageSelect = useCallback((file: File) => {
        setOriginalFile(file);
        setOriginalImageUrl(URL.createObjectURL(file));
        setResult(null);
        setError(null);
    }, []);

    const handleSubmit = async () => {
        if (!originalFile || !prompt.trim()) {
            setError("Please upload an image and provide a description of the changes.");
            return;
        }

        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const base64Image = await fileToBase64(originalFile);
            const apiResult = await generateImageEdit(base64Image, originalFile.type, prompt);
            setResult(apiResult);
        } catch (e: any) {
            setError(e.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-100 via-indigo-100 to-violet-200 p-4 sm:p-6 lg:p-8">
            <div className="max-w-7xl mx-auto">
                <header className="text-center mb-10">
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-800 tracking-tight">
                        Sky Scanner AI
                    </h1>
                    <p className="mt-3 text-lg text-slate-600 max-w-2xl mx-auto">
                        Transform your images with a touch of AI magic. Describe your vision, and we'll bring it to life.
                    </p>
                </header>

                <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="flex flex-col space-y-6">
                        <div className="bg-white/70 backdrop-blur-sm p-6 rounded-lg shadow-lg">
                           <h2 className="text-2xl font-bold text-slate-700 mb-4">1. Upload Your Image</h2>
                            <ImageUploader onImageSelect={handleImageSelect} imageUrl={originalImageUrl} />
                        </div>
                         <div className="bg-white/70 backdrop-blur-sm p-6 rounded-lg shadow-lg">
                            <h2 className="text-2xl font-bold text-slate-700 mb-4">2. Describe Your Edit</h2>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="e.g., 'add a majestic castle in the background', 'make the sky look like a vibrant sunset', 'turn the person into a cartoon character'..."
                                className="w-full h-32 p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                                disabled={isLoading}
                            />
                        </div>
                        <button
                            onClick={handleSubmit}
                            disabled={isLoading || !originalFile || !prompt.trim()}
                            className="w-full flex items-center justify-center py-4 px-6 text-lg font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all transform hover:scale-105"
                        >
                            {isLoading ? (
                                <>
                                    <LoadingSpinner className="w-6 h-6 mr-3"/>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <SparklesIcon className="w-6 h-6 mr-3" />
                                    Generate Changes
                                </>
                            )}
                        </button>
                    </div>

                    <div className="row-start-1 lg:row-start-auto">
                        <ResultDisplay isLoading={isLoading} result={result} error={error} />
                    </div>
                </main>
            </div>
        </div>
    );
}

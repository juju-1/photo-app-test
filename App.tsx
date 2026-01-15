import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ResultViewer } from './components/ResultViewer';
import { Spinner } from './components/Spinner';
import { Tooltip } from './components/Tooltip';
import { HistoryList } from './components/HistoryList';
import { PromptHistory } from './components/PromptHistory';
import { generateImageContent } from './services/geminiService';
import { AppStatus, GeneratedImage, UploadedImage } from './types';

const PROMPT_CATEGORIES: Record<string, string[]> = {
  "Fantasy": [
    "A majestic dragon perched on a crystal spire at sunset, epic scale, detailed texture",
    "A hidden elf village inside a giant ancient tree, glowing with bioluminescence",
    "A wizard casting a spell in a dusty library filled with floating books",
    "A floating island with waterfalls cascading into the clouds below"
  ],
  "Sci-Fi": [
    "A futuristic cyberpunk city with neon lights and flying cars in rain, cinematic composition",
    "A sleek spaceship landing on a red dusty planet with two moons",
    "A cyborg mechanic repairing a droid in a high-tech workshop, sparks flying",
    "An astronaut exploring a crystalline cave on an alien world"
  ],
  "Abstract": [
    "Swirling patterns of liquid gold and obsidian marble, 8k resolution",
    "Geometric shapes floating in a void, illuminated by colorful laser beams",
    "A visual representation of jazz music using colorful sound waves",
    "Fractal patterns resembling a mechanical flower blooming"
  ],
  "Portraits": [
    "A portrait of an old sea captain with a weathered face and a pipe, photorealistic",
    "A close-up of a futuristic warrior with a cybernetic eye",
    "A renaissance style painting of a cat wearing royal robes",
    "A profile view of a woman made entirely of flowers and vines"
  ],
  "Nature": [
    "A serene lake reflecting snowy mountains under a starry night sky",
    "A macro shot of a dew drop on a spider web in the morning light",
    "A dense jungle with sunlight streaming through the canopy",
    "A lonely lighthouse standing against crashing waves during a storm"
  ]
};

function App() {
  const [prompt, setPrompt] = useState('');
  const [selectedImage, setSelectedImage] = useState<UploadedImage | null>(null);
  const [generatedImage, setGeneratedImage] = useState<GeneratedImage | null>(null);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load persistence
  useEffect(() => {
    try {
      const savedPrompts = localStorage.getItem('pixelForge_prompts');
      if (savedPrompts) {
        setPromptHistory(JSON.parse(savedPrompts));
      }
      // Note: We avoid persisting image history to localStorage due to quota limits with base64 images
    } catch (e) {
      console.warn("Failed to load history", e);
    }
  }, []);

  // Save persistence
  useEffect(() => {
    try {
      localStorage.setItem('pixelForge_prompts', JSON.stringify(promptHistory));
    } catch (e) {
      console.warn("Failed to save history", e);
    }
  }, [promptHistory]);

  const handleGenerate = async () => {
    if (!prompt.trim() && !selectedImage) {
      setErrorMsg("Please enter a prompt or upload an image to start.");
      return;
    }

    // Add to prompt history if prompt exists
    if (prompt.trim()) {
      setPromptHistory(prev => {
        const newPrompt = prompt.trim();
        // Remove duplicates and move to top, keep max 20
        const filtered = prev.filter(p => p !== newPrompt);
        return [newPrompt, ...filtered].slice(0, 20);
      });
    }

    setStatus(AppStatus.GENERATING);
    setErrorMsg(null);
    setGeneratedImage(null);

    try {
      const imageUrl = await generateImageContent(prompt, selectedImage);
      
      const newImage: GeneratedImage = {
        url: imageUrl,
        prompt: prompt || (selectedImage ? 'Variation of uploaded image' : 'Generated image'),
        timestamp: Date.now()
      };

      setGeneratedImage(newImage);
      setHistory(prev => [newImage, ...prev]);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    }
  };

  const handleDownload = async () => {
    if (!generatedImage) return;

    try {
      // Fetch the image data as a blob (more reliable than data URIs for large files/mobile)
      const response = await fetch(generatedImage.url);
      const blob = await response.blob();
      const filename = `pixel-forge-${Date.now()}.png`;

      // 1. Try Web Share API (Mobile preferred)
      if (navigator.share) {
        const file = new File([blob], filename, { type: blob.type });
        // Check if we can share this file
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'PixelForge AI Art',
            text: `Created with PixelForge AI: "${generatedImage.prompt}"`
          });
          return; // Successfully handed off to share sheet
        }
      }

      // 2. Fallback: Create a Blob URL and download (Works better than data-uri on mobile)
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);

    } catch (err) {
      console.error("Download failed:", err);
      // 3. Final Fallback: Direct Data URI download
      // If blob creation failed for some reason, try the original method
      const link = document.createElement('a');
      link.href = generatedImage.url;
      link.download = `pixel-forge-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleSurpriseMe = () => {
    const allPrompts = Object.values(PROMPT_CATEGORIES).flat();
    const randomPrompt = allPrompts[Math.floor(Math.random() * allPrompts.length)];
    setPrompt(randomPrompt);
  };

  const handleCategorySelect = (category: string) => {
    const prompts = PROMPT_CATEGORIES[category];
    const randomPrompt = prompts[Math.floor(Math.random() * prompts.length)];
    setPrompt(randomPrompt);
  };

  const handleHistorySelect = (image: GeneratedImage) => {
    setGeneratedImage(image);
    setStatus(AppStatus.SUCCESS); 
  };

  const handleReusePrompt = (text: string) => {
    setPrompt(text);
    // Focus the textarea and scroll it into view so the user sees the change
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear your generation history?")) {
      setHistory([]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Controls Section */}
          <div className="space-y-6">
            <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                Create
              </h2>

              {/* Image Input */}
              <div>
                <div className="flex items-center mb-2">
                  <label className="text-sm font-medium text-slate-300">Reference Image <span className="text-slate-500 font-normal">(Optional)</span></label>
                  <Tooltip content="Upload an image to guide the AI. It can be used for style transfer, variations, or as a structural reference." />
                </div>
                <ImageUploader 
                  selectedImage={selectedImage} 
                  onImageSelected={setSelectedImage} 
                />
              </div>

              {/* Text Input */}
              <div className="mb-6">
                <div className="flex items-center mb-2">
                  <label className="block text-sm font-medium text-slate-300">
                    Prompt
                  </label>
                  <Tooltip content="Describe your vision in detail. Include the subject, setting, art style (e.g., 'oil painting'), lighting, and mood." />
                </div>
                <textarea
                  ref={textareaRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={selectedImage ? "Describe how to change the image (e.g., 'Make it look like a sketch')" : "Describe the image you want to generate..."}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none h-32 placeholder-slate-600"
                />
                
                {/* Expanded Sample Prompts */}
                {!selectedImage && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-3">
                       <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Inspiration</span>
                       <button
                          onClick={handleSurpriseMe}
                          className="group flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded-full transition-all text-xs font-medium border border-indigo-500/20"
                       >
                          <svg className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                          Surprise Me
                       </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {Object.keys(PROMPT_CATEGORIES).map((category) => (
                        <button 
                          key={category}
                          onClick={() => handleCategorySelect(category)}
                          className="text-xs bg-slate-700/50 hover:bg-slate-700 hover:text-white text-slate-300 px-3 py-1.5 rounded-full transition-all border border-slate-600/50 hover:border-slate-500 hover:shadow-sm"
                        >
                          {category}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                <PromptHistory 
                  prompts={promptHistory}
                  onSelect={setPrompt}
                  onClear={() => setPromptHistory([])}
                />
              </div>

              {/* Generate Button */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handleGenerate}
                  disabled={status === AppStatus.GENERATING}
                  className={`flex-grow py-4 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98]
                    ${status === AppStatus.GENERATING 
                      ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
                      : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white'}
                  `}
                >
                  {status === AppStatus.GENERATING ? (
                    <>
                      <Spinner />
                      <span className="ml-2">Dreaming...</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      Generate Image
                    </>
                  )}
                </button>
                <div className="flex-shrink-0">
                  <Tooltip content="Initiates the generation process. This uses the Gemini API and usually takes about 5-10 seconds to complete." />
                </div>
              </div>

              {errorMsg && (
                <div className="mt-4 p-3 bg-red-900/30 border border-red-800 text-red-200 rounded-lg text-sm flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  {errorMsg}
                </div>
              )}
            </div>

            <div className="bg-slate-800/50 rounded-xl p-4 border border-slate-700/50">
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Tips</h4>
              <ul className="text-sm text-slate-400 space-y-2 list-disc pl-4">
                <li>Be specific about lighting (e.g., "cinematic lighting", "golden hour").</li>
                <li>Mention the style (e.g., "pixel art", "oil painting", "photorealistic").</li>
                <li>Upload an image to guide the composition or style.</li>
              </ul>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:sticky lg:top-24">
            <div className="space-y-0">
              {status === AppStatus.IDLE && !generatedImage && (
                  <div className="h-[500px] border-2 border-dashed border-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-600">
                    <svg className="w-20 h-20 mb-4 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p>Your creation will appear here</p>
                  </div>
              )}

              {status === AppStatus.GENERATING && (
                  <div className="h-[500px] bg-slate-800 rounded-2xl border border-slate-700 flex flex-col items-center justify-center">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center mb-4">
                          <div className="w-8 h-8 border-t-2 border-indigo-400 rounded-full animate-spin"></div>
                        </div>
                        <p className="text-indigo-300 font-medium">AI is painting pixels...</p>
                        <p className="text-slate-500 text-xs mt-2">This may take a few seconds</p>
                    </div>
                  </div>
              )}
              
              <ResultViewer 
                image={generatedImage} 
                onDownload={handleDownload} 
                onReusePrompt={handleReusePrompt}
              />

              <HistoryList 
                history={history} 
                onSelect={handleHistorySelect} 
                onClear={handleClearHistory}
              />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

export default App;
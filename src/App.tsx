import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';
import { Image as ImageIcon, Loader2, Download, Sparkles, Layout, AlertCircle } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const ASPECT_RATIOS = [
  { label: 'Square', value: '1:1', w: 'w-4', h: 'h-4' },
  { label: 'Portrait', value: '3:4', w: 'w-3', h: 'h-4' },
  { label: 'Landscape', value: '4:3', w: 'w-4', h: 'h-3' },
  { label: 'Story', value: '9:16', w: 'w-[10px]', h: 'h-4' },
  { label: 'Wide', value: '16:9', w: 'w-4', h: 'h-[10px]' },
];

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any,
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const imagePart = parts.find((part) => part.inlineData);

      if (imagePart && imagePart.inlineData) {
        const base64EncodeString = imagePart.inlineData.data;
        setGeneratedImage(`data:image/png;base64,${base64EncodeString}`);
      } else {
        setError('No image was generated. Please try a different prompt.');
      }
    } catch (err: any) {
      console.error('Generation error:', err);
      setError(err.message || 'Failed to generate image. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImage) return;
    const a = document.createElement('a');
    a.href = generatedImage;
    a.download = `lumina-generated-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 flex flex-col md:flex-row font-sans selection:bg-neutral-800">
      {/* Left Panel - Controls */}
      <div className="w-full md:w-[400px] lg:w-[480px] p-6 md:p-8 border-b md:border-b-0 md:border-r border-neutral-800/50 flex flex-col gap-8 overflow-y-auto bg-neutral-950 z-20 shadow-2xl">
        <div>
          <div className="inline-flex items-center justify-center p-2 bg-neutral-900 rounded-xl mb-4 ring-1 ring-white/5">
            <Sparkles className="w-5 h-5 text-neutral-100" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Lumina
          </h1>
          <p className="text-neutral-400 text-sm mt-2 leading-relaxed">
            High-quality, free image generation powered by Gemini 2.5 Flash. No API key required.
          </p>
        </div>

        <div className="flex flex-col gap-6 flex-1">
          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium text-neutral-300 flex items-center justify-between">
              <span>Prompt</span>
              <span className="text-xs text-neutral-600 font-normal">{prompt.length} chars</span>
            </label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A neon hologram of a cat driving at top speed through a futuristic city..."
              className="w-full h-32 bg-neutral-900/50 border border-neutral-800 rounded-xl p-4 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-neutral-500 transition-all placeholder:text-neutral-600 leading-relaxed"
            />
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium text-neutral-300 flex items-center gap-2">
              <Layout className="w-4 h-4 text-neutral-500" />
              Aspect Ratio
            </label>
            <div className="grid grid-cols-3 gap-2">
              {ASPECT_RATIOS.map((ratio) => (
                <button
                  key={ratio.value}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`py-3 px-2 rounded-xl text-xs font-medium transition-all border flex flex-col items-center gap-2 ${
                    aspectRatio === ratio.value 
                      ? 'bg-neutral-100 text-neutral-900 border-neutral-100 shadow-sm' 
                      : 'bg-neutral-900/30 text-neutral-400 border-neutral-800 hover:bg-neutral-800 hover:text-neutral-200'
                  }`}
                >
                  <div className={`border-[1.5px] rounded-[2px] flex items-center justify-center ${aspectRatio === ratio.value ? 'border-neutral-900' : 'border-neutral-500'} ${ratio.w} ${ratio.h}`} />
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full bg-neutral-100 text-neutral-950 py-3.5 rounded-xl font-medium text-sm hover:bg-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-white/5"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Image
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Panel - Preview */}
      <div className="flex-1 bg-neutral-900/30 p-6 md:p-8 flex items-center justify-center relative overflow-hidden min-h-[500px]">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        
        <div className="w-full h-full max-w-4xl flex items-center justify-center relative z-10">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center gap-6 text-neutral-400"
              >
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-neutral-800 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-neutral-300 rounded-full border-t-transparent animate-spin"></div>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <p className="text-sm font-medium text-neutral-200">Crafting your vision...</p>
                  <p className="text-xs text-neutral-500">This usually takes a few seconds</p>
                </div>
              </motion.div>
            ) : generatedImage ? (
              <motion.div 
                key="image"
                initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="relative group w-full h-full flex items-center justify-center"
              >
                <img 
                  src={generatedImage} 
                  alt={prompt}
                  className="max-w-full max-h-full rounded-2xl shadow-2xl object-contain ring-1 ring-white/10"
                />
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button 
                    onClick={handleDownload}
                    className="bg-neutral-900/80 backdrop-blur-md text-white p-3 rounded-full hover:bg-neutral-800 transition-colors ring-1 ring-white/20 shadow-xl flex items-center gap-2"
                    title="Download Image"
                  >
                    <Download className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center gap-5 text-neutral-500 max-w-sm text-center"
              >
                <div className="w-20 h-20 rounded-2xl bg-neutral-800/30 flex items-center justify-center mb-2 ring-1 ring-white/5 shadow-inner">
                  <ImageIcon className="w-8 h-8 text-neutral-600" />
                </div>
                <div className="space-y-2">
                  <p className="text-base font-medium text-neutral-300">No image generated yet</p>
                  <p className="text-sm text-neutral-500 leading-relaxed">
                    Enter a descriptive prompt and select an aspect ratio to create your first image.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {error && !isGenerating && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-red-500/10 text-red-400 px-4 py-3 rounded-xl text-sm border border-red-500/20 backdrop-blur-md max-w-md text-center flex items-center gap-3 shadow-2xl"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="text-left">{error}</span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

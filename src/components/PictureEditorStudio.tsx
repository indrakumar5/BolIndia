import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Crosshair,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Sparkles,
  Upload,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { Language } from '../data/servicesKnowledgeBase';

interface SampleImage {
  id: string;
  labelEn: string;
  labelHi: string;
  src: string;
  suggestedPromptEn: string;
  suggestedPromptHi: string;
}

const SAMPLE_IMAGES: SampleImage[] = [
  {
    id: 'kirana',
    labelEn: 'Kirana Storefront',
    labelHi: 'किराना दुकान',
    src: '/src/assets/images/sample_kirana_shop_1796054715491.jpg',
    suggestedPromptEn: 'Repaint the blue wall here to warm terracotta ochre',
    suggestedPromptHi: 'यहाँ की नीली दीवार को हल्के गेरुआ रंग में बदल दें',
  },
  {
    id: 'courtyard',
    labelEn: 'Town Courtyard',
    labelHi: 'मोहल्ला चौक',
    src: '/src/assets/images/sample_community_board_1796054715861.jpg',
    suggestedPromptEn: 'Add fresh yellow marigold flowers around this clay pot',
    suggestedPromptHi: 'इस मिट्टी के गमले के चारों ओर ताज़े गेंदे के फूल जोड़ दें',
  },
];

interface PointMarker {
  xPercent: number;
  yPercent: number;
  radiusPercent: number;
}

interface PictureEditorStudioProps {
  language: Language;
  geminiConfigured: boolean | null;
}

function pcmFloat32ToBase64(float32: Float32Array): string {
  const int16 = new Int16Array(float32.length);
  for (let i = 0; i < float32.length; i += 1) {
    const s = Math.max(-1, Math.min(1, float32[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(int16.buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToFloat32Pcm(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(new ArrayBuffer(int16.length * 4));
  for (let i = 0; i < int16.length; i += 1) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export const PictureEditorStudio: React.FC<PictureEditorStudioProps> = ({
  language,
  geminiConfigured,
}) => {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_IMAGES[0].id);
  const [baseImageUrl, setBaseImageUrl] = useState<string>(SAMPLE_IMAGES[0].src);
  const [history, setHistory] = useState<string[]>([]);
  const [viewOriginal, setViewOriginal] = useState(false);

  const [point, setPoint] = useState<PointMarker>({
    xPercent: 22,
    yPercent: 45,
    radiusPercent: 12,
  });

  const [instruction, setInstruction] = useState<string>(
    SAMPLE_IMAGES[0].suggestedPromptEn
  );
  const [isEditing, setIsEditing] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);
  const [editNote, setEditNote] = useState<string | null>(null);
  const [highQuality, setHighQuality] = useState(false);

  // Live API state
  const [liveConnected, setLiveConnected] = useState(false);
  const [liveConnecting, setLiveConnecting] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState('');
  const [liveReplyTranscript, setLiveReplyTranscript] = useState('');

  // Browser speech fallback for speaking edit instructions
  const [browserListening, setBrowserListening] = useState(false);

  const imageContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const liveWsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const frameIntervalRef = useRef<number | null>(null);
  const nextPlaybackTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  const pointRef = useRef(point);
  const baseImageUrlRef = useRef(baseImageUrl);

  useEffect(() => {
    pointRef.current = point;
  }, [point]);

  useEffect(() => {
    baseImageUrlRef.current = baseImageUrl;
  }, [baseImageUrl]);

  const currentDisplayImage =
    history.length > 0 && !viewOriginal ? history[history.length - 1] : baseImageUrl;

  const renderImageToDataUrl = useCallback(
    async (src: string, withMarker: PointMarker | null): Promise<string> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          const maxDim = 1280;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const width = Math.round(img.width * scale);
          const height = Math.round(img.height * scale);

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context unavailable'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);

          if (withMarker) {
            const cx = (withMarker.xPercent / 100) * width;
            const cy = (withMarker.yPercent / 100) * height;
            const radius = (withMarker.radiusPercent / 100) * width;

            ctx.save();
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = Math.max(3, width * 0.005);
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.stroke();

            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(cx, cy, Math.max(6, width * 0.01), 0, Math.PI * 2);
            ctx.fillStyle = '#DC2626';
            ctx.fill();
            ctx.restore();
          }

          resolve(canvas.toDataURL('image/jpeg', 0.9));
        };
        img.onerror = () => reject(new Error('Unable to load image for editing.'));
        img.src = src;
      });
    },
    []
  );

  const handleApplyEdit = useCallback(
    async (customInstruction?: string) => {
      const promptText = (customInstruction ?? instruction).trim();
      if (!promptText) {
        setEditError(
          language === 'hi'
            ? 'कृपया बताएँ कि चुने हुए हिस्से में क्या बदलना है।'
            : 'Please say or type what you want to change at the pointed spot.'
        );
        return;
      }

      setIsEditing(true);
      setEditError(null);
      setEditNote(null);

      try {
        const activeSrc =
          history.length > 0 ? history[history.length - 1] : baseImageUrlRef.current;
        const cleanDataUrl = await renderImageToDataUrl(activeSrc, null);
        const markedDataUrl = await renderImageToDataUrl(activeSrc, pointRef.current);

        const response = await fetch('/api/edit-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageDataUrl: cleanDataUrl,
            markedImageDataUrl: markedDataUrl,
            instruction: promptText,
            pointX: pointRef.current.xPercent,
            pointY: pointRef.current.yPercent,
            radiusPercent: pointRef.current.radiusPercent,
            highQuality,
          }),
        });

        const data = (await response.json()) as {
          editedImageDataUrl?: string;
          note?: string;
          error?: string;
        };

        if (!response.ok || !data.editedImageDataUrl) {
          throw new Error(
            data.error || 'Nano Banana could not apply the requested image edit.'
          );
        }

        setHistory((prev) => [...prev, data.editedImageDataUrl!]);
        setViewOriginal(false);
        if (data.note) {
          setEditNote(data.note);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Image edit failed.';
        setEditError(msg);
      } finally {
        setIsEditing(false);
      }
    },
    [highQuality, history, instruction, language, renderImageToDataUrl]
  );

  const stopLiveSession = useCallback(() => {
    if (frameIntervalRef.current) {
      window.clearInterval(frameIntervalRef.current);
      frameIntervalRef.current = null;
    }
    activeSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // ignore
      }
    });
    activeSourcesRef.current = [];
    nextPlaybackTimeRef.current = 0;

    try {
      mediaStreamRef.current?.getTracks().forEach((track) => track.stop());
    } catch {
      // ignore
    }
    mediaStreamRef.current = null;

    try {
      inputAudioCtxRef.current?.close();
    } catch {
      // ignore
    }
    inputAudioCtxRef.current = null;

    try {
      outputAudioCtxRef.current?.close();
    } catch {
      // ignore
    }
    outputAudioCtxRef.current = null;

    try {
      liveWsRef.current?.close();
    } catch {
      // ignore
    }
    liveWsRef.current = null;

    setLiveConnected(false);
    setLiveConnecting(false);
  }, []);

  const playPcm24kChunk = useCallback((base64Audio: string) => {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    const floatData = base64ToFloat32Pcm(base64Audio);
    const buffer = ctx.createBuffer(1, floatData.length, 24000);
    buffer.copyToChannel(floatData, 0);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now, nextPlaybackTimeRef.current);
    source.start(startAt);
    nextPlaybackTimeRef.current = startAt + buffer.duration;
    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
    };
  }, []);

  const startLiveSession = useCallback(async () => {
    if (liveConnected || liveConnecting) {
      stopLiveSession();
      return;
    }

    setEditError(null);
    setLiveTranscript('');
    setLiveReplyTranscript('');
    setLiveConnecting(true);

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/api/live`);
      liveWsRef.current = ws;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data as string) as {
          ready?: boolean;
          error?: string;
          audio?: string;
          interrupted?: boolean;
          inputTranscript?: string;
          outputTranscript?: string;
          triggerEdit?: { instruction?: string; targetLabel?: string };
        };

        if (msg.error) {
          setEditError(msg.error);
          stopLiveSession();
          return;
        }

        if (msg.ready) {
          setLiveConnecting(false);
          setLiveConnected(true);

          const source = inputCtx.createMediaStreamSource(stream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          source.connect(processor);
          processor.connect(inputCtx.destination);

          processor.onaudioprocess = (e) => {
            if (ws.readyState !== WebSocket.OPEN) return;
            const base64 = pcmFloat32ToBase64(e.inputBuffer.getChannelData(0));
            ws.send(JSON.stringify({ audio: base64 }));
          };

          // Stream pointed picture frame at 1 FPS as required by Live API video rate rules
          const sendFrame = async () => {
            if (ws.readyState !== WebSocket.OPEN) return;
            try {
              const activeSrc =
                history.length > 0 ? history[history.length - 1] : baseImageUrlRef.current;
              const marked = await renderImageToDataUrl(activeSrc, pointRef.current);
              const base64Jpeg = marked.split(',')[1];
              if (base64Jpeg) {
                ws.send(JSON.stringify({ video: base64Jpeg }));
              }
            } catch {
              // ignore frame capture errors
            }
          };

          void sendFrame();
          frameIntervalRef.current = window.setInterval(() => {
            void sendFrame();
          }, 1000);
        }

        if (msg.audio) {
          playPcm24kChunk(msg.audio);
        }

        if (msg.interrupted) {
          activeSourcesRef.current.forEach((src) => {
            try {
              src.stop();
            } catch {
              // ignore
            }
          });
          activeSourcesRef.current = [];
          nextPlaybackTimeRef.current = 0;
        }

        if (msg.inputTranscript) {
          setLiveTranscript((prev) => `${prev} ${msg.inputTranscript}`.trim());
        }

        if (msg.outputTranscript) {
          setLiveReplyTranscript((prev) => `${prev} ${msg.outputTranscript}`.trim());
        }

        if (msg.triggerEdit?.instruction) {
          setInstruction(msg.triggerEdit.instruction);
          void handleApplyEdit(msg.triggerEdit.instruction);
        }
      };

      ws.onerror = () => {
        setEditError(
          language === 'hi'
            ? 'Gemini Live से कनेक्ट नहीं हो सका। सुनिश्चित करें कि सर्वर में GEMINI_API_KEY सेट है।'
            : 'Could not connect to Gemini Live session. Ensure GEMINI_API_KEY is configured on the server.'
        );
        stopLiveSession();
      };

      ws.onclose = () => {
        stopLiveSession();
      };
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Microphone or Live API connection failed.';
      setEditError(msg);
      stopLiveSession();
    }
  }, [
    handleApplyEdit,
    history,
    language,
    liveConnected,
    liveConnecting,
    playPcm24kChunk,
    renderImageToDataUrl,
    stopLiveSession,
  ]);

  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, [stopLiveSession]);

  const handleBrowserVoiceInstruction = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
        onerror: (() => void) | null;
        onend: (() => void) | null;
        start: () => void;
      };
    };

    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      setEditError(
        language === 'hi'
          ? 'इस ब्राउज़र में स्पीच रिकॉग्निशन उपलब्ध नहीं है — नीचे लिखकर बताएं।'
          : 'Browser speech recognition is unavailable here — type your change instruction below.'
      );
      return;
    }

    const rec = new Ctor();
    rec.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.interimResults = false;
    setBrowserListening(true);

    rec.onresult = (e) => {
      const spoken = e.results?.[0]?.[0]?.transcript;
      if (spoken) {
        setInstruction(spoken);
      }
    };
    rec.onerror = () => {
      setBrowserListening(false);
    };
    rec.onend = () => {
      setBrowserListening(false);
    };
    rec.start();
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = imageContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const xPercent = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const yPercent = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setPoint((prev) => ({
      ...prev,
      xPercent: Math.round(xPercent),
      yPercent: Math.round(yPercent),
    }));
  };

  const handleSampleChange = (sample: SampleImage) => {
    setSelectedSampleId(sample.id);
    setBaseImageUrl(sample.src);
    setHistory([]);
    setViewOriginal(false);
    setEditError(null);
    setEditNote(null);
    setInstruction(language === 'hi' ? sample.suggestedPromptHi : sample.suggestedPromptEn);
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelectedSampleId('custom');
        setBaseImageUrl(reader.result);
        setHistory([]);
        setViewOriginal(false);
        setEditError(null);
        setEditNote(null);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section
      id="picture-studio"
      aria-labelledby="picture-studio-heading"
      className="rounded-2xl border border-[#E5DEC9] bg-white p-6 md:p-8 shadow-xs"
    >
      <div className="flex flex-col gap-4 border-b border-[#EFE9D9] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#B45309]">
            {language === 'hi'
              ? 'वैकल्पिक विज़ुअल एडिटिंग · Gemini Live API + Nano Banana'
              : 'Optional Visual Studio · Gemini Live API + Nano Banana'}
          </p>
          <h2
            id="picture-studio-heading"
            className="mt-1.5 text-2xl font-bold tracking-tight text-[#141B29] md:text-3xl"
          >
            {language === 'hi'
              ? 'पॉइंट करें और बोलकर तस्वीर बदलें'
              : 'Point at part of a picture and say how to change it'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
            {language === 'hi'
              ? 'तस्वीर के किसी भी हिस्से पर क्लिक या टैप करें, फिर Gemini Live या वॉइस/टेक्स्ट से बताएँ कि उस जगह क्या बदलाव करना है।'
              : 'Click or tap directly on any part of the image to drop a target pin, then speak with Gemini Live API or type your instruction to edit that spot with Nano Banana.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {SAMPLE_IMAGES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSampleChange(sample)}
              className={`min-h-[40px] whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E] ${
                selectedSampleId === sample.id
                  ? 'bg-[#141B29] text-white'
                  : 'border border-[#E5DEC9] bg-[#FAF8F4] text-[#374151] hover:bg-[#F3EFE6]'
              }`}
            >
              {language === 'hi' ? sample.labelHi : sample.labelEn}
            </button>
          ))}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5DEC9] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#141B29] transition-colors hover:bg-[#F3EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            {language === 'hi' ? 'फ़ोटो अपलोड' : 'Upload photo'}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadFile}
            className="hidden"
            aria-label="Upload picture to edit"
          />
        </div>
      </div>

      {geminiConfigured === false && (
        <div
          role="note"
          className="mt-5 rounded-xl border border-[#F3D7B6] bg-[#FFF8EE] px-4 py-3 text-xs leading-relaxed text-[#7C3A0B]"
        >
          {language === 'hi'
            ? 'नोट: मुख्य BolIndia वॉइस असिस्टेंट बिना किसी API कुंजी के चलता है। इस स्टूडियो में Gemini Live और Nano Banana से तस्वीर एडिट करने के लिए सर्वर में GEMINI_API_KEY (पेड कुंजी) आवश्यक है।'
            : 'Note: BolIndia’s core citizen voice guide works with zero API keys. Server-side Gemini Live API and Nano Banana picture editing require a configured paid GEMINI_API_KEY in your environment.'}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Interactive Point Canvas */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 text-xs text-[#4B5563]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#141B29]">
              <Crosshair className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
              {language === 'hi'
                ? `चुना गया बिंदु: ${point.xPercent}% बाएँ, ${point.yPercent}% ऊपर`
                : `Pointed target: ${point.xPercent}% X · ${point.yPercent}% Y`}
            </span>

            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-xs font-medium text-[#4B5563]">
                <span>{language === 'hi' ? 'दायरा' : 'Radius'}</span>
                <input
                  type="range"
                  min={6}
                  max={28}
                  value={point.radiusPercent}
                  onChange={(e) =>
                    setPoint((prev) => ({
                      ...prev,
                      radiusPercent: Number(e.target.value),
                    }))
                  }
                  className="h-1.5 w-20 accent-[#E0631E]"
                />
              </label>

              {history.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setViewOriginal((v) => !v)}
                    className="whitespace-nowrap rounded-md border border-[#E5DEC9] px-2.5 py-1 text-xs font-semibold text-[#141B29] hover:bg-[#FAF8F4]"
                  >
                    {viewOriginal
                      ? language === 'hi'
                        ? 'बदली हुई देखें'
                        : 'Show edited'
                      : language === 'hi'
                        ? 'असली देखें'
                        : 'Compare original'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHistory((prev) => prev.slice(0, -1));
                      setViewOriginal(false);
                    }}
                    className="inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-[#E5DEC9] px-2.5 py-1 text-xs font-semibold text-[#141B29] hover:bg-[#FAF8F4]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    {language === 'hi' ? 'पूर्ववत' : 'Undo'}
                  </button>
                </>
              )}
            </div>
          </div>

          <div
            ref={imageContainerRef}
            onClick={handleImageClick}
            role="button"
            tabIndex={0}
            aria-label={
              language === 'hi'
                ? 'तस्वीर पर क्लिक करके बदलाव की जगह चुनें'
                : 'Click on the picture to point at the area you want to change'
            }
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                setPoint((p) => ({ ...p, xPercent: Math.min(100, p.xPercent + 3) }));
              } else if (e.key === 'ArrowLeft') {
                setPoint((p) => ({ ...p, xPercent: Math.max(0, p.xPercent - 3) }));
              } else if (e.key === 'ArrowUp') {
                setPoint((p) => ({ ...p, yPercent: Math.max(0, p.yPercent - 3) }));
              } else if (e.key === 'ArrowDown') {
                setPoint((p) => ({ ...p, yPercent: Math.min(100, p.yPercent + 3) }));
              }
            }}
            className="relative cursor-crosshair overflow-hidden rounded-xl border border-[#E5DEC9] bg-[#FAF8F4] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E]"
          >
            <img
              src={currentDisplayImage}
              alt={
                language === 'hi'
                  ? 'एडिट करने के लिए चुनी गई तस्वीर'
                  : 'Selected picture for point-and-speak editing'
              }
              referrerPolicy="no-referrer"
              className="block max-h-[440px] w-full object-cover"
            />

            {/* Target region indicator */}
            {!viewOriginal && (
              <div
                aria-hidden="true"
                style={{
                  left: `${point.xPercent}%`,
                  top: `${point.yPercent}%`,
                  width: `${point.radiusPercent * 2}%`,
                  aspectRatio: '1 / 1',
                }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-[#DC2626] bg-[#DC2626]/10 shadow-sm transition-[left,top,width] duration-150"
              >
                <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#DC2626]" />
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-[#6B7280]">
            {language === 'hi'
              ? 'तस्वीर के जिस हिस्से को बदलना है वहाँ टैप या क्लिक करें।'
              : 'Tap or click anywhere on the image to move the target circle.'}
          </p>
        </div>

        {/* Voice + Nano Banana Controls */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Live API Voice Box */}
          <div className="rounded-xl border border-[#E5DEC9] bg-[#FAF8F4] p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#141B29]">
                  {language === 'hi'
                    ? '1. Gemini Live API से बोलें'
                    : '1. Speak with Gemini Live API'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                  {language === 'hi'
                    ? 'माइक और चुनी गई तस्वीर को सीधे Gemini Live पर भेजें और बोलकर बदलाव कराएँ।'
                    : 'Streams your mic audio and pointed frame directly to Gemini Live; say what to change and it triggers Nano Banana.'}
                </p>
              </div>
              <Volume2 className="h-4 w-4 shrink-0 text-[#E0631E]" aria-hidden="true" />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={startLiveSession}
                disabled={liveConnecting}
                className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E] ${
                  liveConnected
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'bg-[#141B29] text-white hover:bg-[#1E293B]'
                }`}
              >
                {liveConnecting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : liveConnected ? (
                  <MicOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Mic className="h-4 w-4" aria-hidden="true" />
                )}
                {liveConnecting
                  ? language === 'hi'
                    ? 'जोड़ रहे हैं...'
                    : 'Connecting...'
                  : liveConnected
                    ? language === 'hi'
                      ? 'Live सत्र बंद करें'
                      : 'Stop Live session'
                    : language === 'hi'
                      ? 'Gemini Live शुरू करें'
                      : 'Start Gemini Live voice'}
              </button>

              <button
                type="button"
                onClick={handleBrowserVoiceInstruction}
                disabled={browserListening}
                className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5DEC9] bg-white px-3.5 py-2 text-xs font-semibold text-[#141B29] hover:bg-[#F3EFE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E0631E]"
              >
                <Mic className="h-3.5 w-3.5 text-[#E0631E]" aria-hidden="true" />
                {browserListening
                  ? language === 'hi'
                    ? 'सुन रहे हैं...'
                    : 'Listening...'
                  : language === 'hi'
                    ? 'ब्राउज़र माइक से लिखें'
                    : 'Dictate instruction'}
              </button>
            </div>

            {(liveTranscript || liveReplyTranscript) && (
              <div className="mt-3 space-y-1.5 border-t border-[#E5DEC9] pt-3 text-xs">
                {liveTranscript && (
                  <p className="text-[#141B29]">
                    <span className="font-semibold">You: </span>
                    {liveTranscript}
                  </p>
                )}
                {liveReplyTranscript && (
                  <p className="text-[#4B5563]">
                    <span className="font-semibold">Studio: </span>
                    {liveReplyTranscript}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Instruction + Nano Banana Action */}
          <div className="rounded-xl border border-[#E5DEC9] bg-white p-5">
            <label
              htmlFor="picture-edit-instruction"
              className="block text-sm font-bold text-[#141B29]"
            >
              {language === 'hi'
                ? '2. Nano Banana के लिए बदलाव निर्देश'
                : '2. Change instruction for Nano Banana'}
            </label>
            <textarea
              id="picture-edit-instruction"
              rows={3}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'जैसे: इस बिंदु पर दीवार का रंग टेराकोटा कर दें...'
                  : 'e.g., Repaint this wall to warm terracotta or add a brass lamp here...'
              }
              className="mt-2.5 w-full rounded-lg border border-[#D8D0BE] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#141B29] placeholder:text-[#6B7280] focus:border-[#E0631E] focus:bg-white focus:outline-none"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#4B5563]">
                <input
                  type="checkbox"
                  checked={highQuality}
                  onChange={(e) => setHighQuality(e.target.checked)}
                  className="h-4 w-4 rounded border-[#D8D0BE] accent-[#E0631E]"
                />
                <span>
                  {language === 'hi'
                    ? 'Nano Banana 2.1 हाई-क्वालिटी'
                    : 'Use Nano Banana 2.1 (High Quality)'}
                </span>
              </label>

              <button
                type="button"
                onClick={() => void handleApplyEdit()}
                disabled={isEditing}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#E0631E] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#C65213] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141B29]"
              >
                {isEditing ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Wand2 className="h-4 w-4" aria-hidden="true" />
                )}
                {isEditing
                  ? language === 'hi'
                    ? 'Nano Banana बदल रहा है...'
                    : 'Editing with Nano Banana...'
                  : language === 'hi'
                    ? 'Nano Banana से बदलें'
                    : 'Apply edit with Nano Banana'}
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="mt-4 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#991B1B]"
              >
                {editError}
              </div>
            )}

            {editNote && !editError && (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#D1FAE5] bg-[#ECFDF5] px-3.5 py-2.5 text-xs leading-relaxed text-[#065F46]">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{editNote}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language, LocalizedGuidance } from '../data/servicesKnowledgeBase';

export type AssistantVoiceState =
  | 'idle'
  | 'listening'
  | 'processing'
  | 'responding'
  | 'unsupported'
  | 'error';

export type SpeechErrorReason = 'unsupported' | 'not-allowed' | 'no-speech' | 'generic' | null;

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
}

export function useSpeechAssistant(
  language: Language,
  onFinalTranscript: (transcript: string) => void
) {
  const [voiceState, setVoiceState] = useState<AssistantVoiceState>('idle');
  const [errorReason, setErrorReason] = useState<SpeechErrorReason>(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [activeSpokenStep, setActiveSpokenStep] = useState<number | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onFinalRef = useRef(onFinalTranscript);
  const finalCapturedRef = useRef(false);
  const speechQueueAbortRef = useRef(false);

  useEffect(() => {
    onFinalRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  const getRecognitionConstructor = () => {
    if (typeof window === 'undefined') return undefined;
    const w = window as SpeechWindow;
    return w.SpeechRecognition || w.webkitSpeechRecognition;
  };

  const isRecognitionSupported = Boolean(getRecognitionConstructor());
  const isSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!isRecognitionSupported) {
      setVoiceState('unsupported');
      setErrorReason('unsupported');
    } else if (voiceState === 'unsupported') {
      setVoiceState('idle');
      setErrorReason(null);
    }
  }, [isRecognitionSupported, voiceState]);

  const stopSpeaking = useCallback(() => {
    speechQueueAbortRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
    setActiveSpokenStep(null);
  }, []);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors if already ended
    }
  }, []);

  const startListening = useCallback(() => {
    const RecognitionCtor = getRecognitionConstructor();
    if (!RecognitionCtor) {
      setVoiceState('unsupported');
      setErrorReason('unsupported');
      return;
    }

    stopSpeaking();
    setErrorReason(null);
    setInterimTranscript('');
    finalCapturedRef.current = false;

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore abort errors
    }

    const recognition = new RecognitionCtor();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = '';
      let finalText = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalText += transcript;
        } else {
          interim += transcript;
        }
      }

      if (interim) {
        setInterimTranscript(interim.trim());
      }

      if (finalText.trim()) {
        finalCapturedRef.current = true;
        setInterimTranscript(finalText.trim());
        setVoiceState('processing');
        setTimeout(() => {
          onFinalRef.current(finalText.trim());
          setVoiceState('responding');
        }, 220);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceState('error');
        setErrorReason('not-allowed');
      } else if (event.error === 'no-speech') {
        setVoiceState('error');
        setErrorReason('no-speech');
      } else if (event.error !== 'aborted') {
        setVoiceState('error');
        setErrorReason('generic');
      } else {
        setVoiceState('idle');
      }
    };

    recognition.onend = () => {
      if (!finalCapturedRef.current) {
        setVoiceState((prev) => (prev === 'listening' ? 'idle' : prev));
      }
    };

    recognitionRef.current = recognition;
    setVoiceState('listening');

    try {
      recognition.start();
    } catch {
      setVoiceState('error');
      setErrorReason('generic');
    }
  }, [language, stopSpeaking]);

  const pickVoice = useCallback(
    (langCode: string): SpeechSynthesisVoice | null => {
      if (!isSynthesisSupported) return null;
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return null;

      const prefix = langCode.split('-')[0];
      return (
        voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(prefix.toLowerCase())) ||
        null
      );
    },
    [isSynthesisSupported]
  );

  const speakGuidance = useCallback(
    (guidance: LocalizedGuidance, lang: Language) => {
      if (!isSynthesisSupported) return;

      stopSpeaking();
      speechQueueAbortRef.current = false;

      const langCode = lang === 'hi' ? 'hi-IN' : 'en-IN';
      const voice = pickVoice(langCode);

      const segments: Array<{ text: string; stepIndex: number | null }> = [
        {
          text: `${guidance.title}. ${guidance.summary}`,
          stepIndex: null,
        },
        ...guidance.steps.map((step, index) => ({
          text:
            lang === 'hi'
              ? `चरण ${index + 1}: ${step.title}. ${step.detail}`
              : `Step ${index + 1}: ${step.title}. ${step.detail}`,
          stepIndex: index,
        })),
      ];

      setIsSpeaking(true);
      setIsPaused(false);

      const speakIndex = (idx: number) => {
        if (speechQueueAbortRef.current || idx >= segments.length) {
          setIsSpeaking(false);
          setIsPaused(false);
          setActiveSpokenStep(null);
          return;
        }

        const seg = segments[idx];
        setActiveSpokenStep(seg.stepIndex);

        const utterance = new SpeechSynthesisUtterance(seg.text);
        utterance.lang = langCode;
        utterance.rate = lang === 'hi' ? 0.96 : 1.0;
        if (voice) {
          utterance.voice = voice;
        }

        utterance.onend = () => {
          if (!speechQueueAbortRef.current) {
            speakIndex(idx + 1);
          }
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          setIsPaused(false);
          setActiveSpokenStep(null);
        };

        window.speechSynthesis.speak(utterance);
      };

      speakIndex(0);
    },
    [isSynthesisSupported, pickVoice, stopSpeaking]
  );

  const togglePauseSpeaking = useCallback(() => {
    if (!isSynthesisSupported || !isSpeaking) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, [isSpeaking, isSynthesisSupported]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return {
    voiceState,
    setVoiceState,
    errorReason,
    setErrorReason,
    interimTranscript,
    setInterimTranscript,
    isRecognitionSupported,
    isSynthesisSupported,
    isSpeaking,
    isPaused,
    activeSpokenStep,
    startListening,
    stopListening,
    speakGuidance,
    togglePauseSpeaking,
    stopSpeaking,
  };
}

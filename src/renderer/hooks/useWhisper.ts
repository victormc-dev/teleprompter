import { useState, useRef, useCallback, useEffect } from 'react';

export interface UseWhisperOptions {
  model?: string;
  language?: string;
  onResult?: (text: string) => void;
  onError?: (error: Error) => void;
}

export interface UseWhisperReturn {
  isLoading: boolean;
  isModelLoaded: boolean;
  isRecording: boolean;
  transcript: string;
  error: string | null;
  downloadProgress: number;
  loadModel: () => Promise<void>;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
}

const MODEL_SIZES: Record<string, string> = {
  'whisper-tiny': 'Xenova/whisper-tiny',
  'whisper-base': 'Xenova/whisper-base',
  'whisper-small': 'Xenova/whisper-small',
  'whisper-medium': 'Xenova/whisper-medium',
  'whisper-large': 'Xenova/whisper-large-v2',
};

let cachedPipeline: any = null;

export function useWhisper(options: UseWhisperOptions = {}): UseWhisperReturn {
  const { model = 'whisper-base', onResult, onError } = options;
  
  const [isLoading, setIsLoading] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [downloadProgress, setDownloadProgress] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const loadModel = useCallback(async () => {
    if (cachedPipeline) {
      setIsModelLoaded(true);
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setDownloadProgress(0);
    
    try {
      const modelName = MODEL_SIZES[model] || MODEL_SIZES['whisper-base'];
      
      const { pipeline } = await import('@xenova/transformers');
      
      cachedPipeline = await pipeline('automatic-speech-recognition', modelName, {
        progress_callback: (progress: any) => {
          if (progress && typeof progress === 'object' && 'progress' in progress) {
            setDownloadProgress(Math.round(progress.progress * 100));
          }
        },
      });
      
      setIsModelLoaded(true);
    } catch (err) {
      console.error('Model load error:', err);
      setError('无法加载模型，请确保浏览器支持 WebGPU');
      onError?.(new Error('无法加载模型'));
    } finally {
      setIsLoading(false);
    }
  }, [model, onError]);

  const startRecording = useCallback(async () => {
    setError(null);
    audioChunksRef.current = [];
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });
      streamRef.current = stream;
      
      if (!cachedPipeline) {
        await loadModel();
      }
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus',
      });
      mediaRecorderRef.current = mediaRecorder;
      
      mediaRecorder.ondataavailable = async (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        if (audioChunksRef.current.length > 0 && cachedPipeline) {
          try {
            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            audioChunksRef.current = [];
            
            const reader = new FileReader();
            reader.onload = async () => {
              try {
                const result = await cachedPipeline(reader.result as ArrayBuffer);
                if (result && result.text) {
                  const text = result.text;
                  setTranscript(text);
                  onResult?.(text);
                }
              } catch (e) {
                console.error('Transcription error:', e);
              }
            };
            reader.readAsArrayBuffer(audioBlob);
          } catch (e) {
            console.error('Audio processing error:', e);
          }
        }
      };
      
      mediaRecorder.start(5000);
      setIsRecording(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to start recording';
      setError(errorMessage);
      onError?.(new Error(errorMessage));
    }
  }, [loadModel, onResult, onError]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, [isRecording]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return {
    isLoading,
    isModelLoaded,
    isRecording,
    transcript,
    error,
    downloadProgress,
    loadModel,
    startRecording,
    stopRecording,
  };
}

export function getModelInfo() {
  return [
    { id: 'whisper-tiny', name: 'Whisper Tiny', size: '39MB', description: '体积最小，速度最快' },
    { id: 'whisper-base', name: 'Whisper Base', size: '74MB', description: '平衡准确率和速度' },
    { id: 'whisper-small', name: 'Whisper Small', size: '244MB', description: '较高准确率' },
  ];
}

export function isWebGPUSupported(): boolean {
  return !!(navigator as any).gpu;
}

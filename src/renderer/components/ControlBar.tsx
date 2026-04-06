import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type PlayerState = 'idle' | 'recording' | 'paused';

interface ControlBarProps {
  playerState: PlayerState;
  onStart: () => void;
  onPause: () => void;
  onStop: () => void;
  onSettingsClick: () => void;
  statusText?: string;
}

function AudioWaveform({ active, audioLevel }: { active: boolean; audioLevel: number }) {
  const bars = 12;
  const [heights, setHeights] = useState<number[]>(Array(bars).fill(4));

  useEffect(() => {
    if (!active) {
      setHeights(Array(bars).fill(4));
      return;
    }

    const baseLevel = Math.max(audioLevel * 50, 5);
    
    const newHeights = Array(bars).fill(0).map(() => {
      const randomFactor = Math.random() * 0.5 + 0.5;
      return Math.min(baseLevel * randomFactor + 4, 48);
    });
    
    setHeights(newHeights);
  }, [active, audioLevel]);

  return (
    <div className="flex items-center gap-0.5 h-6">
      {heights.map((height, i) => (
        <motion.div
          key={i}
          className="w-1 bg-gradient-to-t from-green-400 to-green-600 rounded-full"
          animate={{ height }}
          transition={{ duration: 0.1, ease: "linear" }}
        />
      ))}
    </div>
  );
}

interface AudioAnalyzerProps {
  onLevelChange: (level: number) => void;
  active: boolean;
}

function AudioAnalyzer({ onLevelChange, active }: AudioAnalyzerProps) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startAudio = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
      
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      
      const updateLevel = () => {
        if (!analyserRef.current || !active) return;
        
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const average = dataArray.reduce((a, b) => a + b, 0) / dataArray.length;
        const normalizedLevel = average / 255;
        
        onLevelChange(normalizedLevel);
        
        if (active) {
          animationRef.current = requestAnimationFrame(updateLevel);
        }
      };
      
      updateLevel();
    } catch (error) {
      console.error('Failed to start audio analyzer:', error);
    }
  }, [active, onLevelChange]);

  const stopAudio = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    onLevelChange(0);
  }, [onLevelChange]);

  useEffect(() => {
    if (active) {
      startAudio();
    } else {
      stopAudio();
    }
    return () => stopAudio();
  }, [active, startAudio, stopAudio]);

  return null;
}

export function ControlBar({
  playerState,
  onStart,
  onPause,
  onStop,
  onSettingsClick,
  statusText = '就绪',
}: ControlBarProps) {
  const [audioLevel, setAudioLevel] = useState(0);

  const getDisplayText = () => {
    if (!statusText || statusText === '等待朗读') return '';
    return statusText.slice(-10);
  };

  const displayText = getDisplayText();
  const isRecording = playerState === 'recording';

  return (
    <>
      <AudioAnalyzer active={isRecording} onLevelChange={setAudioLevel} />
      <motion.div 
        className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-t border-gray-200/50 dark:border-gray-700/50 px-6 py-4"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {playerState === 'idle' && (
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: "0 8px 25px rgba(34, 197, 94, 0.4)" }}
                whileTap={{ scale: 0.98 }}
                onClick={onStart}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium shadow-lg shadow-green-500/25"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 10-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                </motion.div>
                开始朗读
              </motion.button>
            )}

            {playerState === 'recording' && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onPause}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-xl font-medium shadow-lg"
              >
                <motion.svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </motion.svg>
                暂停
              </motion.button>
            )}

            {playerState === 'paused' && (
              <>
                <motion.button
                  whileHover={{ scale: 1.02, boxShadow: "0 8px 25px rgba(34, 197, 94, 0.4)" }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onStart}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-medium shadow-lg shadow-green-500/25"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  继续
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onStop}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium shadow-lg shadow-red-500/25"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                  </svg>
                  停止
                </motion.button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            <motion.div 
              className="flex items-center gap-3 text-sm bg-gray-50 dark:bg-gray-700/50 px-4 py-2 rounded-xl"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              {isRecording && (
                <AudioWaveform active={isRecording} audioLevel={audioLevel} />
              )}
              {isRecording && (
                <motion.span
                  className="w-2.5 h-2.5 bg-red-500 rounded-full"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {isRecording ? '录音中' : playerState === 'paused' ? '已暂停' : '就绪'}
              </span>
              
              <AnimatePresence mode="wait">
                {displayText && isRecording && (
                  <motion.div
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="flex items-center gap-2 overflow-hidden"
                  >
                    <span className="text-gray-400">|</span>
                    <motion.span
                      className="text-blue-600 dark:text-blue-400 font-medium min-w-[60px]"
                      key={displayText}
                      initial={{ opacity: 0.5 }}
                      animate={{ opacity: 1 }}
                    >
                      {displayText}
                    </motion.span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </>
  );
}

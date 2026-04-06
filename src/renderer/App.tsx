import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { TextInput } from './components/TextInput';
import { TeleprompterView } from './components/TeleprompterView';
import { SettingsPanel } from './components/SettingsPanel';
import { ControlBar, PlayerState } from './components/ControlBar';
import { useSettingsStore, loadStoredSettings, getSystemTheme } from './store/settingsStore';

export default function App() {
  const [text, setText] = useState('');
  const [currentPosition, setCurrentPosition] = useState(0);
  const [playerState, setPlayerState] = useState<PlayerState>('idle');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [effectiveTheme, setEffectiveTheme] = useState<'light' | 'dark'>('light');
  
  const settings = useSettingsStore();
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    loadStoredSettings();
  }, []);

  useEffect(() => {
    const updateTheme = () => {
      const theme = settings.theme;
      if (theme === 'system') {
        setEffectiveTheme(getSystemTheme());
      } else {
        setEffectiveTheme(theme);
      }
    };
    
    updateTheme();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', updateTheme);
    return () => mediaQuery.removeEventListener('change', updateTheme);
  }, [settings.theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', effectiveTheme === 'dark');
  }, [effectiveTheme]);

  const startRecognition = useCallback(async () => {
    try {
      const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognitionAPI) {
        console.error('Speech Recognition API not supported');
        return;
      }

      const recognition = new SpeechRecognitionAPI();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = settings.language;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript;
          }
        }

        if (finalTranscript) {
          setRecognizedText(prev => prev + finalTranscript);
          const newPosition = currentPosition + finalTranscript.length;
          setCurrentPosition(newPosition);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        console.error('Speech recognition error:', event.error);
      };

      recognition.onend = () => {
        if (playerState === 'recording') {
          recognition.start();
        }
      };

      recognition.start();
      recognitionRef.current = recognition;
    } catch (error) {
      console.error('Failed to start recognition:', error);
    }
  }, [settings.language, currentPosition, playerState]);

  const stopRecognition = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
  }, []);

  const handleStart = useCallback(() => {
    if (!text.trim()) {
      return;
    }
    setPlayerState('recording');
    setCurrentPosition(0);
    setRecognizedText('');
    startRecognition();
  }, [text, startRecognition]);

  const handlePause = useCallback(() => {
    setPlayerState('paused');
    stopRecognition();
  }, [stopRecognition]);

  const handleStop = useCallback(() => {
    setPlayerState('idle');
    stopRecognition();
    setCurrentPosition(0);
    setRecognizedText('');
  }, [stopRecognition]);

  const handleTextChange = useCallback((newText: string) => {
    setText(newText);
    setCurrentPosition(0);
  }, []);

  const toggleTheme = () => {
    const themes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    settings.updateSettings({ theme: nextTheme });
  };

  const getThemeIcon = () => {
    if (settings.theme === 'light') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
        </svg>
      );
    } else if (settings.theme === 'dark') {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      );
    } else {
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489.804.804A1 1 0 0113 18H7a1 1 0 01-.707-1.711l.804-.804L7.78 17H5a2 2 0 01-2-2V5zm5.771 7H5a1 1 0 00-1 1v1.586l.293.293a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 0l-.707.707a1 1 0 001.414 1.414l.293-.293V6a1 1 0 001 1z" clipRule="evenodd" />
        </svg>
      );
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-800 dark:text-white">智能提词器</h1>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title={`主题: ${settings.theme === 'light' ? '浅色' : settings.theme === 'dark' ? '深色' : '跟随系统'}`}
          >
            {getThemeIcon()}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setSettingsOpen(true)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            title="设置"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </motion.button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {playerState === 'idle' ? (
          <div className="flex-1">
            <TextInput onTextChange={handleTextChange} initialText={text} />
          </div>
        ) : (
          <TeleprompterView
            text={text}
            currentPosition={currentPosition}
            isPlaying={playerState === 'recording'}
          />
        )}
      </main>

      <ControlBar
        playerState={playerState}
        onStart={handleStart}
        onPause={handlePause}
        onStop={handleStop}
        onSettingsClick={() => setSettingsOpen(true)}
        statusText={recognizedText ? `识别: ${recognizedText.slice(-20)}` : '等待朗读'}
      />

      <SettingsPanel isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettingsStore } from '../store/settingsStore';

interface TeleprompterViewProps {
  text: string;
  currentPosition: number;
  isPlaying: boolean;
}

interface WordToken {
  text: string;
  startIndex: number;
  endIndex: number;
  isRead: boolean;
}

export function TeleprompterView({ text, currentPosition, isPlaying }: TeleprompterViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const settings = useSettingsStore();
  
  const [processedWords, setProcessedWords] = useState<WordToken[]>([]);

  const processText = useCallback((inputText: string) => {
    const tokens: WordToken[] = [];
    let index = 0;
    const regex = /[\u4e00-\u9fa5a-zA-Z0-9]+|[^\u4e00-\u9fa5a-zA-Z0-9]+/g;
    let match;
    
    while ((match = regex.exec(inputText)) !== null) {
      tokens.push({
        text: match[0],
        startIndex: match.index,
        endIndex: match.index + match[0].length,
        isRead: false,
      });
    }
    
    setProcessedWords(tokens);
  }, []);

  useEffect(() => {
    if (text) {
      processText(text);
    }
  }, [text, processText]);

  useEffect(() => {
    if (!containerRef.current || !isPlaying || processedWords.length === 0) return;

    const newWords = processedWords.map((word) => ({
      ...word,
      isRead: word.endIndex <= currentPosition,
    }));
    setProcessedWords(newWords);
  }, [currentPosition, isPlaying, processedWords]);

  useEffect(() => {
    if (!contentRef.current || !containerRef.current || !isPlaying) return;

    const readWords = processedWords.filter(w => w.isRead);
    if (readWords.length === 0) return;

    const lastReadIndex = processedWords.findIndex(w => w.isRead && 
      (processedWords[readWords.length]?.isRead === false || readWords.length === processedWords.length));
    
    if (lastReadIndex === -1) return;

    const wordElements = contentRef.current.querySelectorAll('[data-word-index]');
    const targetElement = wordElements[lastReadIndex] as HTMLElement;
    
    if (targetElement) {
      const container = containerRef.current;
      const elementTop = targetElement.offsetTop - contentRef.current.offsetTop;
      const containerHeight = container.clientHeight;
      const scrollTarget = elementTop - containerHeight / 2 + targetElement.clientHeight / 2;
      
      container.scrollTo({
        top: scrollTarget,
        behavior: 'smooth',
      });
    }
  }, [currentPosition, isPlaying, processedWords]);

  return (
    <motion.div
      ref={containerRef}
      className="h-full w-full overflow-y-auto no-scrollbar relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        fontSize: `${settings.fontSize}px`,
        fontWeight: settings.fontWeight,
        color: settings.textColor,
        lineHeight: settings.lineHeight,
        textAlign: settings.textAlign,
      }}
    >
      <motion.div 
        ref={contentRef} 
        className="py-[50vh] px-8"
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <AnimatePresence mode="sync">
          {processedWords.map((word, index) => (
            <motion.span
              key={index}
              data-word-index={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ 
                opacity: word.isRead ? 1 : 0.4,
                scale: 1,
                color: word.isRead ? settings.highlightColor : undefined,
              }}
              transition={{ duration: 0.2 }}
              className="inline-block mx-0.5 transition-all duration-300"
            >
              {word.text}
            </motion.span>
          ))}
        </AnimatePresence>
        
        {!processedWords.length && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-gray-400 text-lg"
          >
            开始朗读以显示内容
          </motion.div>
        )}
      </motion.div>
      
      <motion.div 
        className="fixed left-0 top-1/2 w-1 h-16 bg-gradient-to-b from-transparent via-blue-500 to-transparent opacity-50"
        style={{ transform: 'translateY(-50%)' }}
        animate={{ height: [48, 64, 48] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.div>
  );
}

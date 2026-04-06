import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSettingsStore } from '../store/settingsStore';
import { useWhisper, getModelInfo, isWebGPUSupported } from '../hooks/useWhisper';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const panelVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0,
    transition: { type: "spring" as const, stiffness: 300, damping: 30 }
  },
  exit: { opacity: 0, scale: 0.9, y: 20 },
};

const sectionVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.1, duration: 0.3 }
  }),
};

export function SettingsPanel({ isOpen, onClose }: SettingsPanelProps) {
  const settings = useSettingsStore();
  const { isLoading, isModelLoaded, loadModel, downloadProgress } = useWhisper({
    model: settings.whisperModel,
  });

  const modelInfo = getModelInfo();
  const webGPUsupported = isWebGPUSupported();

  const handleDownloadModel = useCallback(async () => {
    settings.updateSettings({ modelDownloaded: false });
    await loadModel();
    settings.updateSettings({ modelDownloaded: true });
  }, [loadModel, settings]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={onClose}
        >
          <motion.div
            variants={panelVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-[520px] max-h-[85vh] overflow-hidden"
          >
            <motion.div 
              className="p-6 border-b border-gray-100 dark:border-gray-700"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <div className="flex items-center justify-between">
                <motion.h2 
                  className="text-xl font-bold text-gray-800 dark:text-white"
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                >
                  设置
                </motion.h2>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 dark:text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </motion.button>
              </div>
            </motion.div>

            <div className="p-6 overflow-y-auto max-h-[calc(85vh-180px)] space-y-6">
              <motion.div
                custom={-1}
                variants={sectionVariants}
                initial="hidden"
                animate="visible"
                className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-5"
              >
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" />
                  </svg>
                  主题设置
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-700 dark:text-gray-300 mb-3 block font-medium">选择主题</label>
                    <div className="flex gap-3">
                      {[
                        { id: 'light', name: '浅色', icon: '☀️' },
                        { id: 'dark', name: '深色', icon: '🌙' },
                        { id: 'system', name: '跟随系统', icon: '💻' },
                      ].map((themeOption) => (
                        <motion.button
                          key={themeOption.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => settings.updateSettings({ theme: themeOption.id as 'light' | 'dark' | 'system' })}
                          className={`flex-1 py-4 px-4 rounded-xl border-2 transition-all font-medium flex flex-col items-center gap-2 ${
                            settings.theme === themeOption.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 shadow-md'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <span className="text-2xl">{themeOption.icon}</span>
                          <span className="text-sm text-gray-700 dark:text-gray-300">{themeOption.name}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                custom={0}
                variants={sectionVariants}
                initial="hidden"
                animate="visible"
                className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-5"
              >
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                  </svg>
                  文本样式
                </h3>
                <div className="space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-sm text-gray-700 mb-2">
                      <span className="font-medium">字体大小</span>
                      <motion.span 
                        className="text-blue-600 font-bold"
                        key={settings.fontSize}
                        initial={{ scale: 1.2 }}
                        animate={{ scale: 1 }}
                      >
                        {settings.fontSize}px
                      </motion.span>
                    </div>
                    <input
                      type="range"
                      min="16"
                      max="72"
                      value={settings.fontSize}
                      onChange={(e) => settings.updateSettings({ fontSize: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm text-gray-700 mb-2">
                      <span className="font-medium">字体粗细</span>
                      <span className="text-blue-600 font-bold">{settings.fontWeight}</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="900"
                      step="100"
                      value={settings.fontWeight}
                      onChange={(e) => settings.updateSettings({ fontWeight: parseInt(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm text-gray-700 mb-2">
                      <span className="font-medium">行间距</span>
                      <span className="text-blue-600 font-bold">{settings.lineHeight.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.1"
                      value={settings.lineHeight}
                      onChange={(e) => settings.updateSettings({ lineHeight: parseFloat(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-gray-700 mb-2 block font-medium">字体颜色</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={settings.textColor}
                          onChange={(e) => settings.updateSettings({ textColor: e.target.value })}
                          className="w-12 h-10 rounded-lg cursor-pointer border-2 border-gray-200"
                        />
                        <span className="text-sm text-gray-500">{settings.textColor}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-gray-700 mb-2 block font-medium">高亮颜色</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="color"
                          value={settings.highlightColor}
                          onChange={(e) => settings.updateSettings({ highlightColor: e.target.value })}
                          className="w-12 h-10 rounded-lg cursor-pointer border-2 border-gray-200"
                        />
                        <span className="text-sm text-gray-500">{settings.highlightColor}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="text-sm text-gray-700 mb-3 block font-medium">对齐方式</label>
                    <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
                      {(['left', 'center', 'right'] as const).map((align, i) => (
                        <motion.button
                          key={align}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => settings.updateSettings({ textAlign: align })}
                          className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${
                            settings.textAlign === align
                              ? 'bg-white text-blue-600 shadow-md'
                              : 'text-gray-600 hover:text-gray-800'
                          }`}
                        >
                          {align === 'left' ? '⬅ 左对齐' : align === 'center' ? '↔ 居中' : '➡ 右对齐'}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                custom={1}
                variants={sectionVariants}
                initial="hidden"
                animate="visible"
                className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5"
              >
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M5.05 3.636a1 1 0 010 1.414 7 7 0 000 9.9 1 1 0 11-1.414 1.414 9 9 0 010-12.728 1 1 0 011.414 0zm9.9 0a1 1 0 011.414 0 9 9 0 010 12.728 1 1 0 11-1.414-1.414 7 7 0 000-9.9 1 1 0 010-1.414zM3.636 14.364a1 1 0 010-1.414 7 7 0 000-9.9 1 1 0 11-1.414 1.414 9 9 0 010 12.728 1 1 0 011.414 0zM14.364 5.05a1 1 0 011.414 0 9 9 0 010 12.728 1 1 0 01-1.414-1.414 7 7 0 000-9.9 1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  滚动设置
                </h3>
                <div className="space-y-5">
                  <div>
                    <label className="text-sm text-gray-700 mb-3 block font-medium">滚动模式</label>
                    <div className="flex gap-3">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => settings.updateSettings({ scrollMode: 'auto' })}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all font-medium ${
                          settings.scrollMode === 'auto'
                            ? 'border-blue-500 bg-blue-50 text-blue-600'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <span className="flex items-center justify-center gap-2">
                          <motion.svg 
                            xmlns="http://www.w3.org/2000/svg" 
                            className="h-5 w-5" 
                            viewBox="0 0 20 20" 
                            fill="currentColor"
                            animate={settings.scrollMode === 'auto' ? { rotate: 360 } : {}}
                            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          >
                            <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                          </motion.svg>
                          自动滚动
                        </span>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => settings.updateSettings({ scrollMode: 'manual' })}
                        className={`flex-1 py-3 px-4 rounded-xl border-2 transition-all font-medium ${
                          settings.scrollMode === 'manual'
                            ? 'border-blue-500 bg-blue-50 text-blue-600'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        <span className="flex items-center justify-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" clipRule="evenodd" />
                          </svg>
                          手动滚动
                        </span>
                      </motion.button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-sm text-gray-700 mb-2">
                      <span className="font-medium">滚动速度</span>
                      <span className="text-blue-600 font-bold">{settings.scrollSpeed}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={settings.scrollSpeed}
                      onChange={(e) => settings.updateSettings({ scrollSpeed: parseFloat(e.target.value) })}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                </div>
              </motion.div>

              <motion.div
                custom={2}
                variants={sectionVariants}
                initial="hidden"
                animate="visible"
                className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-5"
              >
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 10-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                  语音设置
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-700 dark:text-gray-300 mb-2 block font-medium">识别语言</label>
                    <motion.select
                      value={settings.language}
                      onChange={(e) => settings.updateSettings({ language: e.target.value })}
                      className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                    >
                      <option value="zh-CN">中文 (普通话)</option>
                      <option value="en-US">English (英语)</option>
                      <option value="ja-JP">日本語 (日语)</option>
                      <option value="ko-KR">한국어 (韩语)</option>
                      <option value="fr-FR">Français (法语)</option>
                      <option value="de-DE">Deutsch (德语)</option>
                      <option value="es-ES">Español (西班牙语)</option>
                      <option value="ru-RU">Русский (俄语)</option>
                      <option value="pt-BR">Português (葡萄牙语)</option>
                      <option value="it-IT">Italiano (意大利语)</option>
                    </motion.select>
                  </div>
                </div>
              </motion.div>

              <motion.div
                custom={3}
                variants={sectionVariants}
                initial="hidden"
                animate="visible"
                className="bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-5"
              >
                <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  服务与模型
                </h3>
                
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-sm text-gray-700 dark:text-gray-300 mb-2 block font-medium">选择服务</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: 'browser', name: '浏览器内置', icon: '🌐', desc: '无需配置' },
                        { id: 'openai', name: 'OpenAI', icon: '🤖', desc: 'Whisper API' },
                        { id: 'azure', name: 'Azure', icon: '☁️', desc: 'Azure Speech' },
                        { id: 'custom', name: '自定义', icon: '⚙️', desc: '自建服务' },
                      ].map((service) => (
                        <motion.button
                          key={service.id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => settings.updateSettings({ apiService: service.id as any })}
                          className={`p-3 rounded-xl border-2 transition-all text-left ${
                            settings.apiService === service.id
                              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span>{service.icon}</span>
                            <div>
                              <div className="font-medium text-gray-800 dark:text-white text-sm">{service.name}</div>
                              <div className="text-xs text-gray-500">{service.desc}</div>
                            </div>
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {(settings.apiService === 'openai' || settings.apiService === 'custom') && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3"
                    >
                      <div>
                        <label className="text-sm text-gray-700 dark:text-gray-300 mb-2 block font-medium">API Key</label>
                        <input
                          type="password"
                          value={settings.apiKey}
                          onChange={(e) => settings.updateSettings({ apiKey: e.target.value })}
                          placeholder={settings.apiService === 'openai' ? 'sk-...' : '输入 API Key'}
                          className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                        />
                      </div>
                      {settings.apiService === 'custom' && (
                        <div>
                          <label className="text-sm text-gray-700 dark:text-gray-300 mb-2 block font-medium">API 端点</label>
                          <input
                            type="text"
                            value={settings.apiEndpoint}
                            onChange={(e) => settings.updateSettings({ apiEndpoint: e.target.value })}
                            placeholder="https://your-api.com/v1/audio/transcriptions"
                            className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                          />
                        </div>
                      )}
                    </motion.div>
                  )}

                  {settings.apiService === 'azure' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-3"
                    >
                      <div>
                        <label className="text-sm text-gray-700 dark:text-gray-300 mb-2 block font-medium">Azure API Key</label>
                        <input
                          type="password"
                          value={settings.apiKey}
                          onChange={(e) => settings.updateSettings({ apiKey: e.target.value })}
                          placeholder="输入 Azure API Key"
                          className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-700 dark:text-gray-300 mb-2 block font-medium">端点</label>
                        <input
                          type="text"
                          value={settings.apiEndpoint}
                          onChange={(e) => settings.updateSettings({ apiEndpoint: e.target.value })}
                          placeholder="https://your-region.api.cognitive.microsoft.com"
                          className="w-full p-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 focus:border-blue-500 focus:outline-none transition-colors"
                        />
                      </div>
                    </motion.div>
                  )}
                </div>

                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-sm text-gray-700 dark:text-gray-300 font-medium">选择模型</label>
                    {!webGPUsupported && (
                      <span className="text-xs text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded">
                        WebGPU 不可用，将使用 WebAssembly
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {[
                      { id: 'whisper-browser', name: 'Web Speech API', desc: '浏览器内置，无需下载', badge: '内置', downloaded: true },
                      ...modelInfo.map(m => ({ ...m, downloaded: settings.whisperModel === m.id && settings.modelDownloaded })),
                    ].map((model) => (
                      <motion.button
                        key={model.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          settings.updateSettings({ whisperModel: model.id as any, modelDownloaded: model.downloaded });
                          if (!model.downloaded) {
                            handleDownloadModel();
                          }
                        }}
                        disabled={isLoading}
                        className={`w-full p-3 rounded-xl border-2 transition-all text-left flex items-center justify-between ${
                          settings.whisperModel === model.id
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                            : 'border-gray-100 dark:border-gray-700 hover:border-gray-300'
                        } ${isLoading ? 'opacity-50' : ''}`}
                      >
                        <div>
                          <div className="font-medium text-gray-800 dark:text-white text-sm">{model.name}</div>
                          {'description' in model && <div className="text-xs text-gray-500">{(model as any).description}</div>}
                        </div>
                        <div className="flex items-center gap-2">
                          {settings.whisperModel === model.id && isLoading ? (
                            <div className="flex items-center gap-2">
                              <motion.div
                                className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              />
                              <span className="text-xs text-blue-500">{downloadProgress}%</span>
                            </div>
                          ) : model.downloaded ? (
                            <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">
                              已加载
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                              {(model as any).size || '39MB'}
                            </span>
                          )}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={settings.resetSettings}
                className="flex-1 py-3 border-2 border-gray-200 text-gray-600 rounded-xl hover:bg-gray-100 transition-colors font-medium"
              >
                重置为默认
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02, boxShadow: "0 4px 15px rgba(59, 130, 246, 0.4)" }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all font-medium shadow-lg shadow-blue-500/25"
              >
                保存设置
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

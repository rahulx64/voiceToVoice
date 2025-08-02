'use client';

import { useState } from 'react';
import { useSpeechToSpeech } from '@/hooks/useSpeechToSpeech';

export default function SpeechInterface() {
     const [apiKey, setApiKey] = useState('');
     const { state, startListening, stopListening } = useSpeechToSpeech(apiKey);

     return (
          <div className="max-w-2xl mx-auto p-6 space-y-6 bg-gradient-to-br from-purple-100 to-blue-100 rounded-2xl shadow-lg">
               <h1 className="text-4xl font-extrabold text-center text-purple-700">
                    🎙️ Speech-to-Speech AI Assistant
               </h1>

               {/* API Key Input */}
               <div className="space-y-2">
                    <label className="block text-md font-semibold text-purple-800">
                         start speaking
                    </label>
                    <input
                         type="password"
                         value={apiKey}
                         onChange={(e) => setApiKey(e.target.value)}
                         className="w-full p-3 border-2 border-purple-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
                         placeholder="sk-***************"
                    />
               </div>

               {/* Main Controls */}
               <div className="flex justify-center space-x-4">
                    <button
                         onClick={startListening}
                         disabled={!apiKey || state.isListening || state.isProcessing}
                         className="px-6 py-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold rounded-xl shadow-lg transition hover:scale-105 disabled:bg-gray-300"
                    >
                         {state.isListening ? '🎧 Listening...' : '🎤 Start Speaking'}
                    </button>

                    <button
                         onClick={stopListening}
                         disabled={!state.isListening}
                         className="px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold rounded-xl shadow-lg transition hover:scale-105 disabled:bg-gray-300"
                    >
                         🛑 Stop
                    </button>
               </div>

               {/* Status Display */}
               <div className="space-y-4">
                    {state.isListening && (
                         <div className="p-4 bg-blue-100 border-l-4 border-blue-500 rounded-md">
                              <div className="text-blue-800 font-semibold">🎤 Currently Listening...</div>
                         </div>
                    )}

                    {state.isProcessing && (
                         <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 rounded-md">
                              <div className="text-yellow-800 font-semibold">⚙️ Processing Input...</div>
                         </div>
                    )}

                    {state.isPlaying && (
                         <div className="p-4 bg-green-100 border-l-4 border-green-500 rounded-md">
                              <div className="text-green-800 font-semibold">🔊 Speaking Response...</div>
                         </div>
                    )}

                    {state.currentTranscript && (
                         <div className="p-4 bg-white border border-gray-300 rounded-lg shadow-inner">
                              <div className="font-semibold text-gray-700 mb-2">🗣️ You said:</div>
                              <div className="text-gray-900 italic">{state.currentTranscript}</div>
                         </div>
                    )}

                    {state.response && (
                         <div className="p-4 bg-blue-50 border-l-4 border-indigo-500 rounded-lg">
                              <div className="font-semibold text-indigo-800 mb-2">🤖 AI Response:</div>
                              <div className="text-indigo-700">{state.response}</div>
                         </div>
                    )}

                    {state.metrics && (
                         <div className="p-4 bg-gray-100 rounded-lg shadow-sm">
                              <div className="font-semibold mb-2 text-gray-800">📊 Performance Metrics:</div>
                              <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
                                   <div>🕒 STT: <span className="font-bold">{state.metrics.sttLatency.toFixed(0)}ms</span></div>
                                   <div>📡 API: <span className="font-bold">{state.metrics.apiLatency.toFixed(0)}ms</span></div>
                                   <div>🔈 TTS: <span className="font-bold">{state.metrics.ttsLatency.toFixed(0)}ms</span></div>
                                   <div className="font-bold text-gray-900">⚡ Total: {state.metrics.totalLatency.toFixed(0)}ms</div>
                              </div>
                         </div>
                    )}
               </div>
          </div>
     );
}

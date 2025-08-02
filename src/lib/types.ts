export interface TranscriptionResult {
  text: string;
  confidence: number;
  isFinal: boolean;
}

export interface TTSResult {
  audioBuffer: ArrayBuffer;
  duration: number;
}

export interface PerformanceMetrics {
  sttLatency: number;
  apiLatency: number;
  ttsLatency: number;
  totalLatency: number;
}

export interface SpeechState {
  isListening: boolean;
  isProcessing: boolean;
  isPlaying: boolean;
  currentTranscript: string;
  response: string;
  metrics: PerformanceMetrics | null;
}

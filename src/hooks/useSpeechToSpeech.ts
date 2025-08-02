"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { SpeechState, PerformanceMetrics } from "@/lib/types";
import { AudioRecorder, AudioPlayer } from "@/lib/audio-utils";
import { OpenAIClient } from "@/lib/openai-client";

export const useSpeechToSpeech = (apiKey: string) => {
  const [state, setState] = useState<SpeechState>({
    isListening: false,
    isProcessing: false,
    isPlaying: false,
    currentTranscript: "",
    response: "",
    metrics: null,
  });

  const recorderRef = useRef<AudioRecorder | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);
  const whisperWorkerRef = useRef<Worker | null>(null);
  const ttsWorkerRef = useRef<Worker | null>(null);
  const openaiClientRef = useRef<OpenAIClient | null>(null);
  const metricsRef = useRef<{ [key: string]: number }>({});

  useEffect(() => {
    // Initialize workers and clients
    recorderRef.current = new AudioRecorder();
    playerRef.current = new AudioPlayer();
    openaiClientRef.current = new OpenAIClient(apiKey);

    // Initialize workers
    whisperWorkerRef.current = new Worker("/workers/whisper-worker.js");
    ttsWorkerRef.current = new Worker("/workers/tts-worker.js");

    // Setup worker event listeners
    whisperWorkerRef.current.onmessage = (event) => {
      const { type, text, confidence, isFinal } = event.data;

      if (type === "transcription" && isFinal) {
        metricsRef.current.sttEnd = performance.now();
        setState((prev) => ({
          ...prev,
          currentTranscript: text,
          isListening: false,
          isProcessing: true,
        }));

        // Trigger LLM call
        handleLLMCall(text);
      }
    };

    ttsWorkerRef.current.onmessage = async (event) => {
      const { type, audioBuffer } = event.data;

      if (type === "synthesis-complete") {
        metricsRef.current.ttsEnd = performance.now();

        setState((prev) => ({ ...prev, isProcessing: false, isPlaying: true }));

        // Play audio
        metricsRef.current.playbackStart = performance.now();
        await playerRef.current?.playAudioBuffer(audioBuffer);

        // Calculate final metrics
        const metrics: PerformanceMetrics = {
          sttLatency: metricsRef.current.sttEnd - metricsRef.current.sttStart,
          apiLatency: metricsRef.current.apiEnd - metricsRef.current.apiStart,
          ttsLatency: metricsRef.current.ttsEnd - metricsRef.current.ttsStart,
          totalLatency:
            metricsRef.current.playbackStart - metricsRef.current.sttStart,
        };

        setState((prev) => ({
          ...prev,
          isPlaying: false,
          metrics,
        }));
      }
    };

    // Load models
    whisperWorkerRef.current.postMessage({ type: "load-model" });
    ttsWorkerRef.current.postMessage({ type: "load-model" });

    return () => {
      whisperWorkerRef.current?.terminate();
      ttsWorkerRef.current?.terminate();
      recorderRef.current?.cleanup();
    };
  }, [apiKey]);

  const handleLLMCall = async (transcript: string) => {
    try {
      metricsRef.current.apiStart = performance.now();
      const response = await openaiClientRef.current?.getChatCompletion(
        transcript
      );
      metricsRef.current.apiEnd = performance.now();

      setState((prev) => ({ ...prev, response: response || "" }));

      // Trigger TTS
      metricsRef.current.ttsStart = performance.now();
      ttsWorkerRef.current?.postMessage({ type: "synthesize", data: response });
    } catch (error) {
      console.error("LLM call failed:", error);
      setState((prev) => ({ ...prev, isProcessing: false }));
    }
  };

  const startListening = useCallback(async () => {
    try {
      await recorderRef.current?.initialize();

      setState((prev) => ({
        ...prev,
        isListening: true,
        currentTranscript: "",
        response: "",
        metrics: null,
      }));

      metricsRef.current.sttStart = performance.now();

      recorderRef.current?.startRecording((audioBlob) => {
        // Convert blob to array buffer and send to worker
        audioBlob.arrayBuffer().then((buffer) => {
          whisperWorkerRef.current?.postMessage({
            type: "transcribe",
            data: buffer,
          });
        });
      });
    } catch (error) {
      console.error("Failed to start listening:", error);
    }
  }, []);

  const stopListening = useCallback(() => {
    recorderRef.current?.stopRecording();
    setState((prev) => ({ ...prev, isListening: false }));
  }, []);

  return {
    state,
    startListening,
    stopListening,
  };
};

// Simplified Whisper WASM worker
class WhisperWorker {
  constructor() {
    this.isLoaded = false;
    this.wasmModule = null;
  }

  async loadModel() {
    if (this.isLoaded) return;

    try {
      // In a real implementation, you'd load the actual Whisper WASM module
      // For demo purposes, we'll simulate transcription
      console.log("Loading Whisper WASM model...");
      await new Promise((resolve) => setTimeout(resolve, 1000));
      this.isLoaded = true;

      self.postMessage({ type: "model-loaded" });
    } catch (error) {
      self.postMessage({ type: "error", error: error.message });
    }
  }

  async transcribe(audioData) {
    if (!this.isLoaded) {
      await this.loadModel();
    }

    // Simulate transcription process
    // In real implementation, this would use Whisper WASM
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Mock transcription result
    const mockTranscript = "Hello, this is a mock transcription result.";

    self.postMessage({
      type: "transcription",
      text: mockTranscript,
      confidence: 0.95,
      isFinal: true,
    });
  }
}

const whisperWorker = new WhisperWorker();

self.addEventListener("message", async (event) => {
  const { type, data } = event.data;

  switch (type) {
    case "load-model":
      await whisperWorker.loadModel();
      break;
    case "transcribe":
      await whisperWorker.transcribe(data);
      break;
  }
});

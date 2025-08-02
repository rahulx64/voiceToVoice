// Simplified TTS worker
class TTSWorker {
  constructor() {
    this.isLoaded = false;
    this.ttsEngine = null;
  }

  async loadModel() {
    if (this.isLoaded) return;

    try {
      console.log("Loading TTS model...");
      // Simulate model loading
      await new Promise((resolve) => setTimeout(resolve, 1500));
      this.isLoaded = true;

      self.postMessage({ type: "model-loaded" });
    } catch (error) {
      self.postMessage({ type: "error", error: error.message });
    }
  }

  async synthesize(text) {
    if (!this.isLoaded) {
      await this.loadModel();
    }

    // Simulate TTS synthesis
    await new Promise((resolve) => setTimeout(resolve, 300));

    // Create a simple beep sound as mock audio
    const sampleRate = 44100;
    const duration = 2;
    const samples = sampleRate * duration;
    const buffer = new Float32Array(samples);

    for (let i = 0; i < samples; i++) {
      buffer[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.3;
    }

    self.postMessage({
      type: "synthesis-complete",
      audioBuffer: buffer.buffer,
      duration: duration,
    });
  }
}

const ttsWorker = new TTSWorker();

self.addEventListener("message", async (event) => {
  const { type, data } = event.data;

  switch (type) {
    case "load-model":
      await ttsWorker.loadModel();
      break;
    case "synthesize":
      await ttsWorker.synthesize(data);
      break;
  }
});

export class AudioRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private audioContext: AudioContext | null = null;
  private stream: MediaStream | null = null;

  async initialize(): Promise<void> {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        sampleRate: 16000,
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
      },
    });

    this.audioContext = new AudioContext({ sampleRate: 16000 });
    this.mediaRecorder = new MediaRecorder(this.stream, {
      mimeType: "audio/webm;codecs=opus",
    });
  }

  startRecording(onDataAvailable: (data: Blob) => void): void {
    if (!this.mediaRecorder) throw new Error("Recorder not initialized");

    this.mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        onDataAvailable(event.data);
      }
    };

    this.mediaRecorder.start(100); // Collect data every 100ms
  }

  stopRecording(): void {
    if (this.mediaRecorder?.state === "recording") {
      this.mediaRecorder.stop();
    }
  }

  cleanup(): void {
    this.stream?.getTracks().forEach((track) => track.stop());
    this.audioContext?.close();
  }
}

export class AudioPlayer {
  private audioContext: AudioContext;

  constructor() {
    this.audioContext = new AudioContext();
  }

  async playAudioBuffer(buffer: ArrayBuffer): Promise<void> {
    const audioBuffer = await this.audioContext.decodeAudioData(buffer);
    const source = this.audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.audioContext.destination);

    return new Promise((resolve) => {
      source.onended = () => resolve();
      source.start();
    });
  }
}

import manifest from "../../public/assets/audio/audio_manifest.json";

/** Web Audio transport. A pending decode obeys the same pause/cancel state as playback. */
export class Mixer {
  ctx?: AudioContext;
  musicGain?: GainNode;
  sfxGain?: GainNode;
  source?: AudioBufferSourceNode;
  track = "";
  buffers = new Map<string, AudioBuffer>();
  pending = new Map<string, Promise<AudioBuffer>>();
  muted = false;
  music = 0.25;
  effects = 0.5;
  started = 0;
  offset = 0;
  paused = false;
  request = 0;
  lastEffect = -Infinity;
  async unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
      this.apply();
    }
    if (this.ctx.state === "suspended") await this.ctx.resume();
  }
  apply(duck = false) {
    if (!this.ctx) return;
    this.musicGain!.gain.setTargetAtTime(
      this.muted ? 0 : this.music * (duck ? 0.4 : 1),
      this.ctx.currentTime,
      0.15,
    );
    this.sfxGain!.gain.setTargetAtTime(
      this.muted ? 0 : this.effects,
      this.ctx.currentTime,
      0.03,
    );
  }
  async buffer(path: string): Promise<AudioBuffer> {
    if (this.buffers.has(path)) return this.buffers.get(path)!;
    if (this.pending.has(path)) return this.pending.get(path)!;
    const request = (async () => {
      for (const ext of ["ogg", "wav"]) {
        try {
          const response = await fetch(`/assets/audio/${path}.${ext}`);
          if (!response.ok) throw new Error(`Audio HTTP ${response.status}`);
          const buffer = await this.ctx!.decodeAudioData(
            await response.arrayBuffer(),
          );
          this.buffers.set(path, buffer);
          return buffer;
        } catch (error) {
          if (ext === "wav") throw error;
        }
      }
      throw new Error("Audio non disponibile");
    })();
    this.pending.set(path, request);
    try {
      return await request;
    } finally {
      this.pending.delete(path);
    }
  }
  private startSource(buffer: AudioBuffer) {
    if (!this.ctx || this.source || this.paused) return;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = this.track !== "05_borlotti_a_tempo";
    const meta = manifest.music.find((t) => t.id === this.track);
    source.loopStart = meta ? meta.loop_start_sample / meta.sample_rate : 0;
    source.loopEnd = meta
      ? meta.loop_end_sample / meta.sample_rate
      : buffer.duration;
    source.connect(this.musicGain!);
    // Keep logical time monotonic while wrapping only the source's loop offset.
    const span = source.loopEnd - source.loopStart;
    const offset =
      source.loop && this.offset >= source.loopEnd
        ? source.loopStart + ((this.offset - source.loopStart) % span)
        : Math.min(this.offset, buffer.duration);
    source.start(0, offset);
    this.source = source;
    this.started = this.ctx.currentTime;
  }
  async play(name: string, restart = false): Promise<boolean> {
    if (!this.ctx) return false;
    if (this.track === name && !restart) return !!this.source || this.paused;
    const token = ++this.request;
    this.track = name;
    this.source?.stop();
    this.source = undefined;
    this.offset = 0;
    this.paused = false;
    try {
      const buffer = await this.buffer("music/" + name);
      if (token !== this.request) return false;
      this.startSource(buffer);
      return true;
    } catch {
      if (token === this.request) this.track = "";
      return false;
    }
  }
  position() {
    return (
      this.offset +
      (!this.paused && this.source && this.ctx
        ? this.ctx.currentTime - this.started
        : 0)
    );
  }
  pause() {
    if (this.paused || !this.track) return;
    this.offset = this.position();
    this.source?.stop();
    this.source = undefined;
    this.paused = true;
  }
  async resume() {
    if (!this.paused || !this.ctx) return;
    const token = this.request;
    this.paused = false;
    try {
      const buffer = await this.buffer("music/" + this.track);
      if (token === this.request) this.startSource(buffer);
    } catch {
      /* Assisted play remains available; never reject a UI event. */
    }
  }
  async effect(name: string) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (now - this.lastEffect < 0.045) return;
    this.lastEffect = now;
    try {
      const buffer = await this.buffer("sfx/" + name);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.sfxGain!);
      source.start();
    } catch {
      /* SFX never gates play. */
    }
  }
}

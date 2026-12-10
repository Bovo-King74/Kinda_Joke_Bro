import manifest from "./audio_manifest.json";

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
  private panelDuck = false;
  private voiceToken = 0;
  private loadingVoice = false;
  private npcToken = 0;
  private voiceEnvelope?: GainNode;
  private voice?: AudioBufferSourceNode;
  private npc?: AudioBufferSourceNode;
  private npcLevel?: GainNode;
  private sourceLevel?: GainNode;
  private fading?: AudioBufferSourceNode;
  private bookmark?: { track: string; offset: number };

  get speaking() { return this.loadingVoice || !!this.voice; }
  get inPauseMenu() { return !!this.bookmark; }
  private stopSpeech() {
    this.voiceToken++;
    this.loadingVoice = false;
    if (this.voice && this.ctx && this.voiceEnvelope) {
      const now = this.ctx.currentTime;
      this.voiceEnvelope.gain.cancelAndHoldAtTime(now);
      this.voiceEnvelope.gain.linearRampToValueAtTime(0, now + .025);
      this.voice.stop(now + .026);
    }
    this.voiceEnvelope = undefined;
    this.voice = undefined;
    this.apply(this.panelDuck);
  }
  silenceDialogue() {
    this.stopSpeech();
    this.npcToken++;
    this.npc?.stop();
    this.npc = undefined;
  }
  async speak(id: string, finished?: () => void, unavailable?: () => void) {
    this.stopSpeech();
    const token = this.voiceToken;
    if (!this.ctx || this.muted || !this.effects) { unavailable?.(); return; }
    this.loadingVoice = true;
    try {
      const buffer = await this.buffer("voice/leati/" + id);
      if (token !== this.voiceToken) return;
      if (this.muted || !this.effects) { unavailable?.(); return; }
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      const envelope = this.ctx.createGain();
      const now = this.ctx.currentTime;
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(1, now + .012);
      source.connect(envelope);
      envelope.connect(this.sfxGain!);
      this.voiceEnvelope = envelope;
      this.voice = source;
      this.apply(this.panelDuck);
      source.onended = () => {
        source.disconnect();
        envelope.disconnect();
        if (token !== this.voiceToken) return;
        this.voiceEnvelope = undefined;
        this.voice = undefined;
        this.apply(this.panelDuck);
        finished?.();
      };
      source.start();
    } catch { if (token === this.voiceToken) unavailable?.(); }
    finally { if (token === this.voiceToken) this.loadingVoice = false; }
  }
  async npcSound(id: string) {
    const token = ++this.npcToken;
    this.npc?.stop();
    if (!this.ctx || this.muted || !this.effects) return;
    try {
      const buffer = await this.buffer("npc/" + id);
      if (token !== this.npcToken || this.muted || !this.effects) return;
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      gain.gain.value = this.voice ? .18 : .58;
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(this.sfxGain!);
      this.npcLevel = gain;
      this.npc = source;
      source.onended = () => {
        source.disconnect(); gain.disconnect();
        if (this.npc === source) { this.npc = undefined; this.npcLevel = undefined; }
      };
      source.start();
    } catch { /* Dialogue and choices stay available. */ }
  }
  enterPauseMenu(name: string) {
    if (this.bookmark) return;
    this.bookmark = {track: this.track, offset: this.position()};
    void this.play(name);
  }
  leavePauseMenu(fallback: string) {
    const saved = this.bookmark;
    this.bookmark = undefined;
    if (saved) void this.play(saved.track || fallback, true, saved.offset);
  }
  private fadeOut() {
    this.fading?.stop();
    this.fading = this.source;
    if (!this.source || !this.ctx || !this.sourceLevel) return;
    const now = this.ctx.currentTime;
    const level = this.sourceLevel.gain.value;
    this.sourceLevel.gain.cancelScheduledValues(now);
    this.sourceLevel.gain.setValueAtTime(level, now);
    this.sourceLevel.gain.linearRampToValueAtTime(0, now + .16);
    this.source.stop(now + .16);
    this.source = undefined;
    this.sourceLevel = undefined;
  }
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
    this.panelDuck = duck;
    if (!this.ctx) return;
    this.npcLevel?.gain.setTargetAtTime(this.voice ? .18 : .58, this.ctx.currentTime, .04);
    this.musicGain!.gain.setTargetAtTime(
      this.muted ? 0 : this.music * (this.voice ? 0.19 : duck ? 0.4 : 1),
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
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, this.ctx.currentTime + .12);
    source.connect(gain);
    gain.connect(this.musicGain!);
    this.sourceLevel = gain;
    source.onended = () => { source.disconnect(); gain.disconnect(); if (this.fading === source) this.fading = undefined; };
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
  async play(name: string, restart = false, offset = 0): Promise<boolean> {
    if (!this.ctx) return false;
    if (this.track === name && !restart) return !!this.source || this.paused;
    const token = ++this.request;
    this.track = name;
    this.fadeOut();
    this.offset = offset;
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

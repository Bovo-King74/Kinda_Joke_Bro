/** DOM and Phaser share one keyboard; browser text editing always takes priority. */
export type InputContext = "gameplay" | "dialogue" | "menu" | "text";
export function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return !!target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]');
}
export interface InputHost {
  started: boolean;
  panelOpen: boolean;
  scene?: {
    stop(): void;
    input?: { keyboard?: { enabled: boolean; manager?: { preventDefault: boolean }; resetKeys(): unknown } | null };
  };
}
export class InputContexts {
  composing = false;
  context: InputContext = "menu";
  constructor(private host: InputHost) {
    document.addEventListener("focusin", () => this.sync(true));
    document.addEventListener("focusout", () => queueMicrotask(() => this.sync()));
    document.addEventListener("compositionstart", () => {
      this.composing = true;
      this.sync(true);
    });
    document.addEventListener("compositionend", () => {
      this.composing = false;
      this.sync(true);
    });
    window.addEventListener("blur", () => this.reset());
    // Capture precedes Phaser's window listener. No preventDefault: native text,
    // paste, accents and composition retain their ordinary browser semantics.
    window.addEventListener("keydown", (event) => {
      this.sync();
      if (this.composing || event.isComposing || isTextEntry(event.target)) {
        if (this.host.scene?.input?.keyboard)
          this.host.scene.input.keyboard.enabled = false;
      }
    }, true);
  }
  reset() {
    this.host.scene?.stop();
    this.host.scene?.input?.keyboard?.resetKeys();
  }
  sync(reset = false) {
    const context: InputContext = this.composing || isTextEntry(document.activeElement)
      ? "text" : this.host.panelOpen ? "dialogue" : this.host.started ? "gameplay" : "menu";
    if (reset || context !== this.context) this.reset();
    this.context = context;
    const keyboard = this.host.scene?.input?.keyboard;
    if (keyboard) {
      keyboard.enabled = context === "gameplay";
      if(keyboard.manager) keyboard.manager.preventDefault = context === "gameplay";
    }
  }
}
/** Call synchronously in the click handler: awaiting audio loses user activation. */
export function enterFullscreen(onUnavailable: () => void): void {
  if (document.fullscreenElement) return;
  const request = document.documentElement.requestFullscreen;
  if (typeof request !== "function") {
    onUnavailable();
    return;
  }
  try {
    void request.call(document.documentElement).catch(onUnavailable);
  } catch {
    onUnavailable();
  }
}

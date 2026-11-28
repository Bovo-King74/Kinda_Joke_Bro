/** Optional presentation only: never owns game state, input or the Phaser canvas. */
export async function mountMenuAmbience(host: HTMLElement, reducedMotion: boolean): Promise<() => void> {
  host.setAttribute("aria-hidden", "true");
  host.style.pointerEvents = "none";
  // The underlying Oikia art is always the fallback, including WebGL failure.
  if (reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const canvas = document.createElement("canvas");
  const probe = canvas.getContext("webgl2");
  if (!probe) return () => {};
  probe.getExtension("WEBGL_lose_context")?.loseContext();
  const [{ createElement: h, Component }, { createRoot }, { ShaderGradientCanvas, ShaderGradient }] = await Promise.all([
    import("react"), import("react-dom/client"), import("@shadergradient/react"),
  ]);
  if (!host.isConnected) return () => {};
  class Boundary extends Component<{ children: import("react").ReactNode }, { failed: boolean }> {
    state = { failed: false };
    static getDerivedStateFromError() { return { failed: true }; }
    render() { return this.state.failed ? null : this.props.children; }
  }
  const root = createRoot(host);
  root.render(h(Boundary, { children: h(ShaderGradientCanvas, {
    pixelDensity: 0.5, pointerEvents: "none", powerPreference: "low-power",
    style: { width: "100%", height: "100%", opacity: 0.16 },
    children: h(ShaderGradient, {
      control: "props", type: "plane", animate: "on", uSpeed: 0.08,
      uStrength: 0.5, uDensity: 1.2, color1: "#8c431f", color2: "#d59c49", color3: "#274c39",
      lightType: "3d", grain: "off", brightness: 0.8, cDistance: 4,
      enableCameraUpdate: false,
    }),
  }) }));
  return () => root.unmount();
}

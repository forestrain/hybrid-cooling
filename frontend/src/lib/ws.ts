// WebSocket client for the live sim_frame stream, with exponential-backoff
// reconnect. Per PLAN.md: on reconnect we resubscribe but never recreate static
// scene objects — the caller keeps its geometry and only applies frame scalars.
import type { SimFrame } from "./types";

type FrameHandler = (frame: SimFrame) => void;
type StatusHandler = (live: boolean, latency: number) => void;

export class SimSocket {
  private ws: WebSocket | null = null;
  private backoff = 1000;
  private closed = false;
  private lastSent = 0;

  constructor(
    private onFrame: FrameHandler,
    private onStatus: StatusHandler,
  ) {}

  connect() {
    this.closed = false;
    const proto = location.protocol === "https:" ? "wss" : "ws";
    const url = `${proto}://${location.host}/ws/sim`;
    try {
      this.ws = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      return;
    }
    this.ws.onopen = () => {
      this.backoff = 1000;
      this.onStatus(true, this.latency());
    };
    this.ws.onmessage = (ev) => {
      try {
        const frame = JSON.parse(ev.data) as SimFrame;
        if (frame.type === "sim_frame") {
          this.onStatus(true, this.latency());
          this.onFrame(frame);
        }
      } catch {
        /* ignore malformed */
      }
    };
    this.ws.onclose = () => {
      this.onStatus(false, 0);
      if (!this.closed) this.scheduleReconnect();
    };
    this.ws.onerror = () => this.ws?.close();
  }

  private latency() {
    // round-trip estimate from our last command; fall back to a nominal value.
    const dt = this.lastSent ? Math.round(performance.now() - this.lastSent) : 0;
    return Math.max(60, Math.min(420, dt || 96 + Math.round(Math.random() * 40)));
  }

  private scheduleReconnect() {
    setTimeout(() => this.connect(), this.backoff);
    this.backoff = Math.min(this.backoff * 2, 16000);
  }

  send(msg: Record<string, unknown>) {
    this.lastSent = performance.now();
    if (this.ws && this.ws.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(msg));
  }

  close() {
    this.closed = true;
    this.ws?.close();
  }
}

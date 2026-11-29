/// <reference types="vite/client" />
declare const __CYBERBODHA_PUBLIC_STUDENT__: boolean;

declare module '@novnc/novnc' {
  export default class RFB {
    constructor(
      target: HTMLElement,
      url: string,
      options?: {
        credentials?: { username?: string; password?: string; target?: string };
        wsProtocols?: string[];
        shared?: boolean;
      }
    );
    scaleViewport: boolean;
    resizeSession: boolean;
    viewOnly: boolean;
    background: string;
    addEventListener(type: string, listener: (e: CustomEvent<Record<string, unknown>>) => void): void;
    removeEventListener(type: string, listener: (e: CustomEvent<Record<string, unknown>>) => void): void;
    disconnect(): void;
    sendCtrlAltDel(): void;
    focus(): void;
  }
}

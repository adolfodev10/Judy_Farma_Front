declare module 'qrcode' {
  export function toDataURL(
    text: string,
    options?: any
  ): Promise<string>;

  export function toString(
    text: string,
    options?: any
  ): Promise<string>;

  export function toCanvas(
    canvas: HTMLCanvasElement,
    text: string,
    options?: any
  ): Promise<any>;

  export function toCanvas(
    text: string,
    options?: any
  ): Promise<HTMLCanvasElement>;

  export function toFile(
    path: string,
    text: string,
    options?: any
  ): Promise<void>;

  export function toFileStream(
    stream: any,
    text: string,
    options?: any
  ): Promise<void>;

  export interface QRCodeOptions {
    type?: 'canvas' | 'png' | 'svg' | 'utf8' | 'terminal';
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  }
}
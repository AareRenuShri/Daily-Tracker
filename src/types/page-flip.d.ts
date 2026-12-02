declare module 'page-flip' {
  export class PageFlip {
    constructor(htmlElement: HTMLElement, setting: Record<string, unknown>);
    loadFromHTML(items: NodeListOf<HTMLElement> | HTMLElement[]): void;
    on(eventName: string, callback: (e: { data?: number | string }) => void): void;
    flipNext(corner?: 'top' | 'bottom'): void;
    flipPrev(corner?: 'top' | 'bottom'): void;
    flip(pageNum: number, corner?: 'top' | 'bottom'): void;
    turnToPage(pageNum: number): void;
    getCurrentPageIndex(): number;
    getSettings(): { flippingTime: number; [key: string]: unknown };
    destroy(): void;
  }
}

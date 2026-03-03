export interface GestureCallbacks {
  onPinchZoom: (delta: number) => void;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
  onTap: () => void;
}

export class GestureManager {
  private el: HTMLElement;
  private callbacks: GestureCallbacks;
  private touchStartTime = 0;
  private touchStartX = 0;
  private touchStartY = 0;
  private initialPinchDist = 0;
  private lastPinchDist = 0;
  private isSwiping = false;
  private isPinching = false;

  constructor(el: HTMLElement, callbacks: GestureCallbacks) {
    this.el = el;
    this.callbacks = callbacks;
    this.onTouchStart = this.onTouchStart.bind(this);
    this.onTouchMove = this.onTouchMove.bind(this);
    this.onTouchEnd = this.onTouchEnd.bind(this);

    el.addEventListener('touchstart', this.onTouchStart, { passive: false });
    el.addEventListener('touchmove', this.onTouchMove, { passive: false });
    el.addEventListener('touchend', this.onTouchEnd, { passive: true });
  }

  private onTouchStart(e: TouchEvent) {
    if (e.touches.length === 2) {
      // Pinch start
      e.preventDefault();
      this.isPinching = true;
      this.isSwiping = false;
      this.initialPinchDist = this.getTouchDistance(e.touches);
      this.lastPinchDist = this.initialPinchDist;
    } else if (e.touches.length === 1) {
      this.isSwiping = false;
      this.isPinching = false;
      this.touchStartTime = Date.now();
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
    }
  }

  private onTouchMove(e: TouchEvent) {
    if (this.isPinching && e.touches.length === 2) {
      e.preventDefault();
      const dist = this.getTouchDistance(e.touches);
      const delta = (dist - this.lastPinchDist) / this.initialPinchDist;
      this.lastPinchDist = dist;
      this.callbacks.onPinchZoom(delta);
    } else if (e.touches.length === 1 && !this.isPinching) {
      const dx = e.touches[0].clientX - this.touchStartX;
      const dy = e.touches[0].clientY - this.touchStartY;
      // Mark as swiping if moved significantly
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        this.isSwiping = true;
      }
    }
  }

  private onTouchEnd(e: TouchEvent) {
    if (this.isPinching) {
      if (e.touches.length < 2) {
        this.isPinching = false;
      }
      return;
    }

    if (e.touches.length > 0) return;

    const elapsed = Date.now() - this.touchStartTime;

    if (this.isSwiping) {
      const endX = e.changedTouches[0].clientX;
      const dx = endX - this.touchStartX;
      if (dx > 60) {
        this.callbacks.onSwipeRight();
      } else if (dx < -60) {
        this.callbacks.onSwipeLeft();
      }
      this.isSwiping = false;
      return;
    }

    // Tap: short touch, small movement
    if (elapsed < 300) {
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const dist = Math.hypot(endX - this.touchStartX, endY - this.touchStartY);
      if (dist < 15) {
        this.callbacks.onTap();
      }
    }
  }

  private getTouchDistance(touches: TouchList): number {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  destroy() {
    this.el.removeEventListener('touchstart', this.onTouchStart);
    this.el.removeEventListener('touchmove', this.onTouchMove);
    this.el.removeEventListener('touchend', this.onTouchEnd);
  }
}

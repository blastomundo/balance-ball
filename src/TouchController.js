export class TouchController {
  constructor(element) {
    this.element = element;

    this.isActive = false;
    this.startX = 0;
    this.startY = 0;
    this.currentX = 0;
    this.currentY = 0;

    this.tiltX = 0;
    this.tiltZ = 0;

    this.sensitivity = 0.003;
    this.maxTilt = Math.PI / 12;

    this.lastTapTime = 0;
    this.doubleTapDelay = 300;
    this.onDoubleTap = null;

    this.setupEventListeners();
  }

  setupEventListeners() {
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this), { passive: false });
    this.element.addEventListener('touchmove', this.handleTouchMove.bind(this), { passive: false });
    this.element.addEventListener('touchend', this.handleTouchEnd.bind(this), { passive: false });
    this.element.addEventListener('touchcancel', this.handleTouchEnd.bind(this), { passive: false });

    this.element.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.element.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.element.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.element.addEventListener('mouseleave', this.handleMouseUp.bind(this));

    document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }

  handleTouchStart(event) {
    event.preventDefault();

    const now = Date.now();
    if (now - this.lastTapTime < this.doubleTapDelay) {
      if (this.onDoubleTap) {
        this.onDoubleTap();
      }
      this.lastTapTime = 0;
      return;
    }
    this.lastTapTime = now;

    const touch = event.touches[0];
    this.startDrag(touch.clientX, touch.clientY);
  }

  handleTouchMove(event) {
    event.preventDefault();

    if (!this.isActive) return;

    const touch = event.touches[0];
    this.updateDrag(touch.clientX, touch.clientY);
  }

  handleTouchEnd(event) {
    event.preventDefault();
    this.endDrag();
  }

  handleMouseDown(event) {
    const now = Date.now();
    if (now - this.lastTapTime < this.doubleTapDelay) {
      if (this.onDoubleTap) {
        this.onDoubleTap();
      }
      this.lastTapTime = 0;
      return;
    }
    this.lastTapTime = now;

    this.startDrag(event.clientX, event.clientY);
  }

  handleMouseMove(event) {
    if (!this.isActive) return;
    this.updateDrag(event.clientX, event.clientY);
  }

  handleMouseUp() {
    this.endDrag();
  }

  startDrag(x, y) {
    this.isActive = true;
    this.startX = x;
    this.startY = y;
    this.currentX = x;
    this.currentY = y;
  }

  updateDrag(x, y) {
    this.currentX = x;
    this.currentY = y;

    const deltaX = this.currentX - this.startX;
    const deltaY = this.currentY - this.startY;

    this.tiltX = -deltaY * this.sensitivity;
    this.tiltZ = deltaX * this.sensitivity;

    this.tiltX = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltX));
    this.tiltZ = Math.max(-this.maxTilt, Math.min(this.maxTilt, this.tiltZ));
  }

  endDrag() {
    this.isActive = false;
  }

  getTilt() {
    if (this.isActive) {
      return { x: this.tiltX, z: this.tiltZ };
    }
    return { x: 0, z: 0 };
  }

  setDoubleTapCallback(callback) {
    this.onDoubleTap = callback;
  }
}

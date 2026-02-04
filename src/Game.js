import { SceneSetup } from './SceneSetup.js';
import { PhysicsWorld } from './PhysicsWorld.js';
import { Ball } from './Ball.js';
import { Platform } from './Platform.js';
import { TouchController } from './TouchController.js';

export class Game {
  constructor(container) {
    this.container = container;

    this.sceneSetup = null;
    this.physicsWorld = null;
    this.ball = null;
    this.platform = null;
    this.touchController = null;

    this.score = 0;
    this.isGameOver = false;
    this.isRunning = false;

    this.scoreElement = document.getElementById('score');
    this.finalScoreElement = document.getElementById('final-score');
    this.gameOverElement = document.getElementById('game-over');
    this.loadingElement = document.getElementById('loading');
    this.instructionsElement = document.getElementById('instructions');
    this.scoreDisplayElement = document.getElementById('score-display');
  }

  async init() {
    this.sceneSetup = new SceneSetup(this.container);

    this.physicsWorld = new PhysicsWorld();
    await this.physicsWorld.init();

    this.platform = new Platform(this.physicsWorld, this.sceneSetup.scene);
    await this.platform.load('/head-platform.glb');

    const ballStartY = this.platform.headTopY + 2;
    console.log('Ball starting at Y:', ballStartY);
    this.ball = new Ball(this.physicsWorld, this.sceneSetup.scene, ballStartY);

    this.sceneSetup.camera.lookAt(0, this.platform.headTopY, 0);

    this.touchController = new TouchController(this.sceneSetup.domElement);
    this.touchController.setDoubleTapCallback(() => this.handleDoubleTap());

    this.loadingElement.style.display = 'none';
    this.scoreDisplayElement.style.display = 'block';
    this.instructionsElement.style.display = 'block';

    setTimeout(() => {
      this.instructionsElement.style.opacity = '0';
      setTimeout(() => {
        this.instructionsElement.style.display = 'none';
      }, 500);
    }, 4000);

    this.isRunning = true;
    this.gameLoop();
  }

  handleDoubleTap() {
    if (this.isGameOver) {
      this.restart();
    } else {
      this.ball.reset();
    }
  }

  restart() {
    this.score = 0;
    this.isGameOver = false;
    this.updateScoreDisplay();
    this.gameOverElement.style.display = 'none';
    this.ball.reset();
    this.platform.resetTilt();
  }

  updateScoreDisplay() {
    if (this.scoreElement) {
      this.scoreElement.textContent = Math.floor(this.score);
    }
  }

  showGameOver() {
    this.isGameOver = true;
    if (this.finalScoreElement) {
      this.finalScoreElement.textContent = Math.floor(this.score);
    }
    if (this.gameOverElement) {
      this.gameOverElement.style.display = 'block';
    }
  }

  gameLoop() {
    if (!this.isRunning) return;

    requestAnimationFrame(() => this.gameLoop());

    if (!this.isGameOver) {
      const tilt = this.touchController.getTilt();
      this.platform.setTargetTilt(tilt.x, tilt.z);

      this.score += 1 / 60;
      this.updateScoreDisplay();
    }

    this.platform.update();
    this.physicsWorld.step();
    this.ball.update();

    if (!this.isGameOver && this.ball.hasFallen()) {
      this.showGameOver();
    }

    this.sceneSetup.render();
  }

  stop() {
    this.isRunning = false;
  }
}

import { Game } from './Game.js';

async function main() {
  const container = document.getElementById('canvas-container');

  const game = new Game(container);

  try {
    await game.init();
    console.log('Balance Ball game initialized successfully');
  } catch (error) {
    console.error('Failed to initialize game:', error);
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
      loadingElement.textContent = 'Failed to load game. Please refresh.';
    }
  }
}

main();

import { GameState } from './GameState.js';
import { SceneManager } from './SceneManager.js';
import { UIManager } from './UIManager.js';

class Game {
    constructor() {
        this.gameState = new GameState();
        this.uiManager = new UIManager(this.gameState);
        this.sceneManager = new SceneManager(this.gameState);

        this.init();
    }

    init() {
        // Start the game loop
        this.lastTime = 0;
        requestAnimationFrame(this.loop.bind(this));

        // Interaction Setup
        document.addEventListener('pointerdown', (e) => this.handleInput(e));

        // Resize handling
        window.addEventListener('resize', () => this.sceneManager.onWindowResize());
    }

    handleInput(event) {
        // Check if clicking the "Ignite Star" button (dynamically added)
        if (event.target.id === 'btn-ignite') {
            if (this.gameState.igniteStar()) {
                this.sceneManager.createStar();
                this.uiManager.update();
            }
            return;
        }

        // If clicking on UI, ignore (handled by UI buttons)
        if (event.target.closest('button') || event.target.closest('.resource')) return;

        // Otherwise, it's a click on the void/universe
        this.gameState.addEnergy(1);
        this.sceneManager.createClickEffect(event.clientX, event.clientY);
        this.uiManager.update();
    }

    loop(timestamp) {
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;

        this.gameState.update(deltaTime);
        this.sceneManager.update(deltaTime);
        this.uiManager.update();

        requestAnimationFrame(this.loop.bind(this));
    }
}

window.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});

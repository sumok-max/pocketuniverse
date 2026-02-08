export class UIManager {
    constructor(gameState) {
        this.gameState = gameState;

        // Cache DOM elements
        this.energyDisplay = document.getElementById('energy-display');
        this.matterDisplay = document.getElementById('matter-display');
        this.centerMessage = document.getElementById('center-message');
    }

    update() {
        // Update resource counts
        this.energyDisplay.textContent = Math.floor(this.gameState.energy).toLocaleString();
        this.matterDisplay.textContent = Math.floor(this.gameState.matter).toLocaleString();

        // Game Progress UI Logic
        if (!this.gameState.hasStar) {
            if (this.gameState.energy >= 100) {
                // Show Ignite Star button
                // Check if button already exists to avoid re-rendering
                if (!document.getElementById('btn-ignite')) {
                    this.centerMessage.innerHTML = `<button id="btn-ignite" style="pointer-events: auto; padding: 15px 30px; font-size: 1.2rem; background: var(--accent-color); border: none; border-radius: 50px; cursor: pointer; color: #000; font-weight: bold; box-shadow: 0 0 20px var(--accent-color);">IGNITE STAR</button>`;
                    this.centerMessage.style.opacity = 1;
                    this.centerMessage.style.animation = "none";
                }
            } else {
                // Show tap message
                // Check if message is currently correct
                const currentText = this.centerMessage.textContent || "";
                if (!currentText.includes('Tap to gather') && !document.getElementById('btn-ignite')) {
                    this.centerMessage.innerHTML = `<p>Tap to gather Energy</p>`;
                    this.centerMessage.style.opacity = 0.7;
                    this.centerMessage.style.animation = "pulse 2s infinite";
                }
            }
        } else {
            // Star exists
            if (this.centerMessage.innerHTML !== "") {
                this.centerMessage.innerHTML = ""; // Clear message
            }
        }
    }
}

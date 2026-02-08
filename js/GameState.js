export class GameState {
    constructor() {
        this.energy = 0;
        this.matter = 0;

        // Production rates
        this.energyPerSecond = 0;

        // Star State
        this.starMass = 0;
        this.hasStar = false;
    }

    addEnergy(amount) {
        this.energy += amount;
    }

    igniteStar() {
        if (this.energy >= 100 && !this.hasStar) {
            this.energy -= 100;
            this.hasStar = true;
            this.starMass = 1;
            this.energyPerSecond = 1; // Passive income starts
            return true;
        }
        return false;
    }

    update(deltaTime) {
        // deltaTime is in milliseconds
        if (this.energyPerSecond > 0) {
            this.energy += this.energyPerSecond * (deltaTime / 1000);
        }
    }
}

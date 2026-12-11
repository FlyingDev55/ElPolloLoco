/**
 * Container for all objects of one level.
 */
class Level {
  enemies;
  clouds;
  backgroundObjects;
  /**
   * Width of the level in pixels.
   * @type {number}
   */
  levelWidth = 4320;
  /**
   * Coins currently lying or falling in the level.
   * @type {Coin[]}
   */
  coins = [];
  /**
   * Bottles currently lying on the ground.
   * @type {Bottle[]}
   */
  bottles = [];

  /**
   * Creates a level from its initial objects.
   * @param {Chicken[]} enemies - All enemies, including the end boss
   * @param {Cloud[]} clouds - Clouds in the sky
   * @param {BackgroundObject[]} backgroundObjects - Background tiles
   */
  constructor(enemies, clouds, backgroundObjects) {
    this.enemies = enemies;
    this.clouds = clouds;
    this.backgroundObjects = backgroundObjects;
  }
}

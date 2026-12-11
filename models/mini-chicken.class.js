/**
 * Small chicken that is faster than the regular one but has less health and deals less damage.
 * @extends Chicken
 */
class MiniChicken extends Chicken {
  y = 385;
  height = 40;
  width = 40;
  /**
   * Health of the small chicken.
   * @type {number}
   */
  energy = 1;
  /**
   * Energy Pepe loses when the small chicken touches him.
   * @type {number}
   */
  damage = 5;
  IMAGES_WALKING = [
    "img/3_enemies_chicken/chicken_small/1_walk/1_w.png",
    "img/3_enemies_chicken/chicken_small/1_walk/2_w.png",
    "img/3_enemies_chicken/chicken_small/1_walk/3_w.png",
  ];

  IMAGES_DEAD = ["img/3_enemies_chicken/chicken_small/2_dead/dead.png"];

  /**
   * Hitbox insets relative to the image.
   * @type {Offset}
   */
  offset = {
    top: 5,
    left: 0,
    right: 0,
    bottom: 5,
  };

  /**
   * Creates a small chicken at a random position with a random speed.
   */
  constructor() {
    super();
    this.loadImage("img/3_enemies_chicken/chicken_small/1_walk/1_w.png");
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_DEAD);
    this.createRandomLocationForSpawn();
    this.createRandomSpeedOnSpawn();
  }

  /**
   * Places the chicken at a random x position between 800 and 3800.
   * @override
   */
  createRandomLocationForSpawn() {
    this.x = 800 + Math.random() * 3000;
  }

  /**
   * Gives the chicken a random walking speed between 1 and 1.5.
   * @override
   */
  createRandomSpeedOnSpawn() {
    this.speed = 1 + Math.random() * 0.5;
  }
}

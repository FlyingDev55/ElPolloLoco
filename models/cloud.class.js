/**
 * Smallest horizontal distance in pixels between two clouds.
 * @type {number}
 */
const CLOUD_SPACING_MIN = 1000;
/**
 * Largest horizontal distance in pixels between two clouds.
 * @type {number}
 */
const CLOUD_SPACING_MAX = 1200;

/**
 * Cloud that drifts slowly to the left across the sky.
 * @extends MovableObject
 */
class Cloud extends MovableObject {
  width = 500;
  height = 250;
  speed = 0.15;
  isCollidable = false;

  /**
   * Creates a cloud and lets it drift.
   * @param {number} x - Horizontal start position
   * @param {number} y - Vertical position
   */
  constructor(x, y) {
    super();
    this.loadImage("img/5_background/layers/4_clouds/1.png");
    this.x = x;
    this.y = y;
    this.animate();
  }

  /**
   * Starts the movement of the cloud.
   */
  animate() {
    this.calculateMovement();
  }

  /**
   * Starts the movement interval, which runs 60 times per second and moves the cloud to the left.
   */
  calculateMovement() {
    this.moveInterval = setInterval(() => {
      this.moveLeft(this.speed);
    }, 1000 / 60);
  }
}

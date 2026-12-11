/**
 * Rotating coin that pops out of a defeated coin carrier and can be collected.
 * @extends MovableObject
 */
class Coin extends MovableObject {
  IMAGES_ROTATE = ["img/8_coin/coin_1.png", "img/8_coin/coin_2.png"];
  width = 100;
  height = 100;
  acceleration = 2;
  /**
   * Stays false for a short moment after the coin appears.
   * @type {boolean}
   */
  isCollectable = false;

  /**
   * Creates a coin and starts its rotation.
   */
  constructor() {
    super();
    this.loadImages(this.IMAGES_ROTATE);
    this.animate();
  }

  /**
   * Starts the animation of the coin.
   */
  animate() {
    this.changeGraphics();
  }

  /**
   * Starts the graphics interval, which runs every 200 ms and rotates the coin.
   */
  changeGraphics() {
    this.graphicsInterval = setInterval(() => {
      this.playAnimation(this.IMAGES_ROTATE, "currentImageRotate");
    }, 200);
  }
}

/**
 * Number of bottles Pepe receives for one bottle lying on the ground.
 * @type {number}
 */
const BOTTLES_PER_PICKUP = 5;
/**
 * Maximum number of bottles Pepe can carry.
 * @type {number}
 */
const MAX_BOTTLES = 25;
/**
 * Time in milliseconds until a collected bottle appears again.
 * @type {number}
 */
const BOTTLE_RESPAWN_TIME = 60000;

/**
 * Bottle lying on the ground that Pepe can collect.
 * @extends DrawableObject
 */
class Bottle extends DrawableObject {
  width = 60;
  height = 80;
  y = 350;
  /**
   * Whether Pepe can pick up the bottle.
   * @type {boolean}
   */
  isCollectable = true;

  /**
   * Hitbox insets relative to the image.
   * @type {Offset}
   */
  offset = {
    top: 10,
    left: 20,
    right: 20,
    bottom: 10,
  };

  /**
   * Places a bottle on the ground.
   * @param {number} x - Horizontal position in the level
   */
  constructor(x) {
    super();

    this.loadImage("img/6_salsa_bottle/2_salsa_bottle_on_ground.png");

    this.x = x;
    console.log("Bottle created at x: ", this.x, " and y: ", this.y);
  }
}

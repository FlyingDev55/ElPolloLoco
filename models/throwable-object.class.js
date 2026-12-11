/**
 * Salsa bottle thrown by Pepe. It flies in an arc and breaks on an enemy or on the ground.
 * @extends MovableObject
 */
class ThrowableObject extends MovableObject {
  height = 50;
  width = 50;
  speedY = 50;
  acceleration = 1.5;
  speed = 5;
  /**
   * Energy an enemy loses when the bottle hits it.
   * @type {number}
   */
  damage = 1;
  /**
   * Whether the bottle was thrown with a full charge.
   * @type {boolean}
   */
  isFullPower = false;

  IMAGES_ROTATION = [
    "img/6_salsa_bottle/bottle_rotation/4_bottle_rotation.png",
    "img/6_salsa_bottle/bottle_rotation/1_bottle_rotation.png",
    "img/6_salsa_bottle/bottle_rotation/2_bottle_rotation.png",
  ];

  IMAGES_BROKEN = [
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/1_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/2_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/3_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/4_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/5_bottle_splash.png",
    "img/6_salsa_bottle/bottle_rotation/bottle_splash/6_bottle_splash.png",
  ];

  /**
   * Creates a bottle and starts its flight.
   * @param {number} x - Horizontal start position
   * @param {number} y - Vertical start position
   * @param {boolean} otherDirection - True to throw the bottle to the left
   */
  constructor(x, y, otherDirection) {
    super();
    this.x = x;
    this.y = y;
    this.otherDirection = otherDirection;
    this.loadImage("img/6_salsa_bottle/bottle_rotation/3_bottle_rotation.png");
    this.loadImages(this.IMAGES_ROTATION);
    this.loadImages(this.IMAGES_BROKEN);
    this.applyGravity();
    this.animate();
  }

  /**
   * Hitbox insets relative to the image.
   * @type {Offset}
   */
  offset = {
    top: 5,
    left: 15,
    right: 15,
    bottom: 5,
  };

  /**
   * Starts the movement and graphics intervals.
   */
  animate() {
    this.calculateMovement();
    this.changeGraphics();
  }

  /**
   * Gives the bottle its upward speed and starts the movement interval, which runs 60 times per second and moves it sideways until it breaks.
   */
  calculateMovement() {
    this.moveInterval = setInterval(() => {
      if (this.isBroken()) {
        this.speed = 0;
        this.speedY = 0;
        this.isCollidable = false;
        return;
      }
      if (this.otherDirection) {
        this.x -= this.speed;
      } else {
        this.x += this.speed;
      }
    }, 1000 / 60);
    this.speedY = 15;
  }

  /**
   * Starts the graphics interval, which runs every 100 ms and shows the rotation or the splash animation.
   */
  changeGraphics() {
    this.graphicsInterval = setInterval(() => {
      if (this.isBroken()) {
        this.playAnimationOnce(this.IMAGES_BROKEN, "currentImageBottleBroken");
      } else {
        this.playAnimation(this.IMAGES_ROTATION, "currentImageBottleRotation");
      }
    }, 100);
  }

  /**
   * Checks whether the bottle has already shattered.
   * @returns {boolean} True if the bottle is broken
   */
  isBroken() {
    return this.energy <= 0;
  }

  /**
   * Breaks the bottle and plays the breaking sound. Only the first call has an effect.
   * @override
   */
  hit() {
    if (!this.isBroken()) {
      this.energy = 0;
      this.lastHit = Date.now();
      this.currentImageBottleBroken = 0;
      AudioHub.playOne(AudioHub.BOTTLE_BREAK);
    }
  }
}

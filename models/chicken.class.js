/**
 * Regular enemy chicken that walks to the left. It dies when Pepe stomps it or hits it with a bottle.
 * @extends MovableObject
 */
class Chicken extends MovableObject {
  y = 360;
  height = 70;
  width = 70;
  /**
   * Health of the chicken.
   * @type {number}
   */
  energy = 2;
  /**
   * Energy Pepe loses when the chicken touches him.
   * @type {number}
   */
  damage = 10;
  /**
   * Whether the chicken drops a coin when it is stomped to death.
   * @type {boolean}
   */
  hasCoin = false;
  /**
   * Prevents the chicken from dropping a second coin.
   * @type {boolean}
   */
  coinDropped = false;
  IMAGES_WALKING = [
    "img/3_enemies_chicken/chicken_normal/1_walk/1_w.png",
    "img/3_enemies_chicken/chicken_normal/1_walk/2_w.png",
    "img/3_enemies_chicken/chicken_normal/1_walk/3_w.png",
  ];

  IMAGES_DEAD = ["img/3_enemies_chicken/chicken_normal/2_dead/dead.png"];

  /**
   * Hitbox insets relative to the image.
   * @type {Offset}
   */
  offset = {
    top: 5,
    left: 10,
    right: 15,
    bottom: 15,
  };

  /**
   * Creates a chicken at a random position with a random speed and starts its animation.
   */
  constructor() {
    super();
    this.loadImage("img/3_enemies_chicken/chicken_normal/1_walk/1_w.png");
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_DEAD);
    this.createRandomLocationForSpawn();
    this.createRandomSpeedOnSpawn();
    this.animate();
  }

  /**
   * Places the chicken at a random x position between 800 and 3800.
   */
  createRandomLocationForSpawn() {
    this.x = 800 + Math.random() * 3000;
  }

  /**
   * Gives the chicken a random walking speed between 0.8 and 1.05.
   */
  createRandomSpeedOnSpawn() {
    this.speed = 0.8 + Math.random() * 0.25;
  }

  /**
   * Starts the movement and graphics intervals.
   */
  animate() {
    this.calculateMovement();
    this.changeGraphics();
  }

  /**
   * Starts the movement interval, which runs 60 times per second and walks the chicken to the left. A dead chicken stops and no longer collides.
   */
  calculateMovement() {
    this.moveInterval = setInterval(() => {
      if (this.isDead()) {
        this.speed = 0;
        this.isCollidable = false;
        return;
      }
      this.moveLeft(this.speed);
    }, 1000 / 60);
  }

  /**
   * Starts the graphics interval, which runs every 200 ms and shows the walking or the dead image.
   */
  changeGraphics() {
    this.graphicsInterval = setInterval(() => {
      if (this.isDead()) {
        this.playAnimationOnce(this.IMAGES_DEAD, "currentImageDead");
      } else {
        this.playAnimation(this.IMAGES_WALKING, "currentImageWalking");
      }
    }, 200);
  }

  /**
   * Applies damage and triggers the damage sound if the chicken was still alive.
   * @override
   * @param {number} amount - Energy to subtract
   */
  takeDamage(amount) {
    const wasAlive = !this.isDead();

    super.takeDamage(amount);

    if (wasAlive) this.playDamageSound();
  }

  /**
   * Plays the stomp sound if the damage has killed the chicken.
   */
  playDamageSound() {
    if (this.isDead()) AudioHub.playOne(AudioHub.CHICKEN_STOMP);
  }

  /**
   * Handles a stomp. A coin carrier that dies drops a coin into the world, which can be collected after 500 ms.
   * @override
   */
  hit() {
    super.hit();

    if (this.isDead() && this.hasCoin && !this.coinDropped) {
      this.coinDropped = true;

      if (this.world) {
        let coin = new Coin();
        coin.world = this.world;
        coin.x = this.x + this.width / 2 - coin.width / 2;
        coin.y = this.y - 20;
        coin.speedY = 12;
        coin.applyGravity();
        setTimeout(() => {
          coin.isCollectable = true;
        }, 500);
        this.world.level.coins.push(coin);
      }
    }
  }
}

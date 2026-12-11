/**
 * Time in milliseconds after a hit during which Pepe cannot be damaged again.
 * @type {number}
 */
const DAMAGE_INTERVAL = 1000;

/**
 * The player character Pepe. Reacts to the controls, collects coins and bottles, takes damage and plays the matching animation.
 * @extends MovableObject
 */
class Character extends MovableObject {
  /**
   * Length of the invulnerable phase and of the hurt animation in milliseconds.
   * @type {number}
   */
  HURT_DURATION = DAMAGE_INTERVAL;
  height = 280;
  y = 152;
  /**
   * Game world that Pepe lives in, assigned by the world itself.
   * @type {World}
   */
  world;
  speed = 5;
  otherDirection = false;
  speedY = 0;
  acceleration = 2;
  /**
   * Collected coins from 0 to 5. More coins make thrown bottles stronger.
   * @type {number}
   */
  coinCount = 0;
  /**
   * Horizontal speed of the push after a boss hit, fading out to 0.
   * @type {number}
   */
  knockbackSpeed = 0;
  /**
   * Health of Pepe in percent.
   * @type {number}
   */
  energy = 100;
  /**
   * Y coordinate of the floor Pepe stands on.
   * @type {number}
   */
  ground = 435;
  /**
   * Name of the state whose one-time animation is currently shown.
   * @type {string}
   */
  currentAnimation = "";
  /**
   * Y position before the latest gravity tick, used to detect stomps.
   * @type {number}
   */
  lastY = 0;
  bottleCount = 0;
  /**
   * Timestamp at which Pepe stopped doing anything, or null while he is active.
   * @type {?number}
   */
  idleSince = null;
  /**
   * Idle time in milliseconds after which the long idle animation starts.
   * @type {number}
   */
  LONG_IDLE_THRESHOLD = 5000;

  /**
   * Hitbox insets relative to the image, which has a large empty area above Pepe.
   * @type {Offset}
   */
  offset = {
    top: 140,
    left: 25,
    right: 35,
    bottom: 10,
  };

  IMAGES_IDLE = [
    "img/2_character_pepe/1_idle/idle/I-1.png",
    "img/2_character_pepe/1_idle/idle/I-2.png",
    "img/2_character_pepe/1_idle/idle/I-3.png",
    "img/2_character_pepe/1_idle/idle/I-4.png",
    "img/2_character_pepe/1_idle/idle/I-5.png",
    "img/2_character_pepe/1_idle/idle/I-6.png",
    "img/2_character_pepe/1_idle/idle/I-7.png",
    "img/2_character_pepe/1_idle/idle/I-8.png",
    "img/2_character_pepe/1_idle/idle/I-9.png",
    "img/2_character_pepe/1_idle/idle/I-10.png",
  ];

  IMAGES_LONG_IDLE = [
    "img/2_character_pepe/1_idle/long_idle/I-11.png",
    "img/2_character_pepe/1_idle/long_idle/I-12.png",
    "img/2_character_pepe/1_idle/long_idle/I-13.png",
    "img/2_character_pepe/1_idle/long_idle/I-14.png",
    "img/2_character_pepe/1_idle/long_idle/I-15.png",
    "img/2_character_pepe/1_idle/long_idle/I-16.png",
    "img/2_character_pepe/1_idle/long_idle/I-17.png",
    "img/2_character_pepe/1_idle/long_idle/I-18.png",
    "img/2_character_pepe/1_idle/long_idle/I-19.png",
    "img/2_character_pepe/1_idle/long_idle/I-20.png",
  ];

  IMAGES_WALKING = [
    "img/2_character_pepe/2_walk/W-21.png",
    "img/2_character_pepe/2_walk/W-22.png",
    "img/2_character_pepe/2_walk/W-23.png",
    "img/2_character_pepe/2_walk/W-24.png",
    "img/2_character_pepe/2_walk/W-25.png",
    "img/2_character_pepe/2_walk/W-26.png",
  ];

  IMAGES_JUMPING = [
    "img/2_character_pepe/3_jump/J-31.png",
    "img/2_character_pepe/3_jump/J-32.png",
    "img/2_character_pepe/3_jump/J-33.png",
    "img/2_character_pepe/3_jump/J-34.png",
  ];

  IMAGES_FALLING = [
    "img/2_character_pepe/3_jump/J-35.png",
    "img/2_character_pepe/3_jump/J-36.png",
    "img/2_character_pepe/3_jump/J-37.png",
  ];

  IMAGES_HURT = [
    "img/2_character_pepe/4_hurt/H-41.png",
    "img/2_character_pepe/4_hurt/H-42.png",
    "img/2_character_pepe/4_hurt/H-43.png",
  ];

  IMAGES_DEAD = ["img/2_character_pepe/5_dead/D-51.png"];

  /**
   * Creates Pepe, preloads all of his images and starts gravity, movement and animation.
   */
  constructor() {
    super();
    this.loadImage("img/2_character_pepe/1_idle/idle/I-1.png");
    this.loadImages(this.IMAGES_IDLE);
    this.loadImages(this.IMAGES_LONG_IDLE);
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_JUMPING);
    this.loadImages(this.IMAGES_FALLING);
    this.loadImages(this.IMAGES_HURT);
    this.loadImages(this.IMAGES_DEAD);
    this.applyGravity();
    this.animate();
  }

  /**
   * Starts the movement and graphics intervals.
   */
  animate() {
    this.calculateMovement();
    this.changeGraphics();
  }

  /**
   * Pushes Pepe up again after he has landed on an enemy.
   */
  bounce() {
    this.y -= 20;
    this.speedY = 15;
  }

  /**
   * Adds one coin, up to a maximum of five.
   */
  collectCoin() {
    if (this.coinCount < 5) {
      this.coinCount++;
    }
  }

  /**
   * Starts the movement interval, which runs 60 times per second and handles knockback, walking, jumping and the camera.
   */
  calculateMovement() {
    this.moveInterval = setInterval(() => {
      if (this.isDead()) {
        return;
      }
      this.applyKnockback();
      this.applyMovement();
      this.applyJump();
      this.applyBackgroundMovement();
    }, 1000 / 60);
  }

  /**
   * Moves the camera so that it follows Pepe without showing anything beyond the level edges.
   */
  applyBackgroundMovement() {
    const maxLeft = 0;
    const maxRight = -this.world.level.levelWidth + this.world.canvas.width;
    this.world.camera_x = Math.max(maxRight, Math.min(maxLeft, -this.x + 100));
  }

  /**
   * Walks left or right according to the controls and stays within the level. Does nothing during a knockback.
   */
  applyMovement() {
    if (this.knockbackSpeed === 0) {
      const maxX = this.world.level.levelWidth - this.width;

      if (this.world.keyboard.right && this.x < maxX) {
        this.moveRight(this.speed);
      } else if (this.world.keyboard.left && this.x > 0) {
        this.moveLeft(this.speed);
      }
    }
  }

  /**
   * Moves Pepe along the current knockback and lets it fade out.
   */
  applyKnockback() {
    if (this.knockbackSpeed !== 0) {
      this.x += this.knockbackSpeed;
      const maxX = this.world.level.levelWidth - this.width;
      this.x = Math.max(0, Math.min(this.x, maxX));

      this.knockbackSpeed *= 0.85;

      if (Math.abs(this.knockbackSpeed) < 1) {
        this.knockbackSpeed = 0;
      }
    }
  }

  /**
   * Starts a jump while the jump control is active and Pepe is on the ground, and plays the jump sound.
   */
  applyJump() {
    if (this.world.keyboard.space && !this.isAboveGround()) {
      if (this.speedY <= 0) AudioHub.playOne(AudioHub.JUMP);
      this.jump();
    }
  }

  /**
   * Applies damage and plays the hurt sound.
   * @override
   * @param {number} amount - Energy to subtract
   */
  takeDamage(amount) {
    super.takeDamage(amount);
    AudioHub.playOne(AudioHub.HURT);
  }

  /**
   * Checks whether Pepe is in the air and moving downwards.
   * @returns {boolean} True while Pepe is falling
   */
  isFalling() {
    return this.speedY < 0 && this.isAboveGround();
  }

  /**
   * Starts the graphics interval, which runs every 70 ms and shows the animation for the current state: dead, hurt, falling, jumping, walking or idle.
   */
  changeGraphics() {
    this.graphicsInterval = setInterval(() => {
      if (this.isDead()) {
        this.idleSince = null;
        this.playAnimationOncePerState(
          this.IMAGES_DEAD,
          "currentImageDead",
          "dead",
        );
      } else if (this.isHurt()) {
        this.idleSince = null;
        this.playAnimation(this.IMAGES_HURT, "currentImageHurt");
      } else if (this.isFalling()) {
        this.idleSince = null;
        this.playAnimationOncePerState(
          this.IMAGES_FALLING,
          "currentImageFalling",
          "falling",
        );
      } else if (this.isAboveGround()) {
        this.idleSince = null;
        this.playAnimationOncePerState(
          this.IMAGES_JUMPING,
          "currentImageJumping",
          "jumping",
        );
      } else if (this.world.keyboard.right || this.world.keyboard.left) {
        this.idleSince = null;
        this.playAnimation(this.IMAGES_WALKING, "currentImageWalking");
      } else {
        this.playIdleAnimation();
      }
    }, 70);
  }

  /**
   * Plays the idle animation, or the long idle animation after Pepe has been idle for LONG_IDLE_THRESHOLD.
   */
  playIdleAnimation() {
    if (this.idleSince === null) {
      this.idleSince = Date.now();
    }

    if (Date.now() - this.idleSince >= this.LONG_IDLE_THRESHOLD) {
      this.playAnimation(this.IMAGES_LONG_IDLE, "currentImageLongIdle");
    } else {
      this.playAnimation(this.IMAGES_IDLE, "currentImageIdle");
    }
  }

  /**
   * Handles contact with the end boss by applying damage and knocking Pepe back. Ignored while Pepe is still hurt.
   * @param {Endboss} enemy - Boss that touched Pepe
   */
  takeBossHit(enemy) {
    if (this.isHurt()) return;

    this.takeDamage(enemy.damage);

    this.bounceBack(enemy);
  }

  /**
   * Throws Pepe up and pushes him to the left if he is left of the enemy.
   * @param {Endboss} enemy - Enemy to bounce away from
   */
  bounceBack(enemy) {
    this.speedY = 10;

    if (this.x < enemy.x) {
      this.knockbackSpeed = -15;
    }
  }

  /**
   * Removes coins without going below zero and updates the coin bar.
   * @param {number} amount - Number of coins to remove
   */
  loseCoins(amount) {
    this.coinCount -= amount;

    if (this.coinCount < 0) {
      this.coinCount = 0;
    }

    this.world.statusBarCoin.setPercentage(this.coinCount * 20);
  }

  /**
   * Handles contact with a chicken by applying damage and taking away one coin. Ignored while Pepe is still hurt.
   * @override
   * @param {number} damage - Energy to subtract
   */
  hit(damage) {
    if (this.isHurt()) return;

    this.takeDamage(damage);

    this.loseCoins(1);
  }

  /**
   * Checks whether Pepe has room for more bottles.
   * @returns {boolean} True if he carries fewer than MAX_BOTTLES
   */
  canCollectBottle() {
    return this.bottleCount < MAX_BOTTLES;
  }

  /**
   * Adds the bottles of one pickup, up to MAX_BOTTLES.
   */
  collectBottle() {
    this.bottleCount = Math.min(
      this.bottleCount + BOTTLES_PER_PICKUP,
      MAX_BOTTLES,
    );
  }

  /**
   * Removes one bottle after a throw.
   */
  useBottle() {
    this.bottleCount--;
  }
}

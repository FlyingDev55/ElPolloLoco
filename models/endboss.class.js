/**
 * The end boss. It waits at its home position, spawns chickens, attacks when Pepe comes close and then walks back.
 * @extends Chicken
 */
class Endboss extends Chicken {
  y = 60;
  height = 400;
  width = 400;
  /**
   * Health of the boss.
   * @type {number}
   */
  energy = 150;
  /**
   * Energy Pepe loses when the boss touches him.
   * @type {number}
   */
  damage = 20;
  speed = 0;
  /**
   * X coordinate of the home position.
   * @type {number}
   */
  DEFAULT_LOCATION = 4000;
  /**
   * Whether the boss is currently charging to the left.
   * @type {boolean}
   */
  isAttacking = false;
  /**
   * Whether the boss is walking back to its home position.
   * @type {boolean}
   */
  isReturning = false;
  /**
   * X coordinate at which the current attack ends.
   * @type {number}
   */
  attackTargetX = 0;
  /**
   * Horizontal distance in pixels at which the boss notices Pepe.
   * @type {number}
   */
  agroDistance = 250;
  /**
   * Timestamps of the stomps within the rage time window.
   * @type {number[]}
   */
  recentHits = [];
  /**
   * Number of stomps within the rage time window that triggers an attack.
   * @type {number}
   */
  rageThreshold = 3;
  /**
   * Pixels per movement tick while attacking.
   * @type {number}
   */
  attackSpeed = 8;
  /**
   * Pixels per movement tick while walking back.
   * @type {number}
   */
  returnSpeed = 4;
  /**
   * Time span in milliseconds in which stomps are counted.
   * @type {number}
   */
  rageTimeWindow = 3000;
  /**
   * Whether the boss is showing its warning animation before an attack.
   * @type {boolean}
   */
  isAlerted = false;
  /**
   * Prevents a new alert until the boss is back home.
   * @type {boolean}
   */
  hasSeenCharacter = false;

  IMAGES_WALKING = [
    "img/4_enemie_boss_chicken/1_walk/G1.png",
    "img/4_enemie_boss_chicken/1_walk/G2.png",
    "img/4_enemie_boss_chicken/1_walk/G3.png",
    "img/4_enemie_boss_chicken/1_walk/G4.png",
  ];

  IMAGES_ALERT = [
    "img/4_enemie_boss_chicken/2_alert/G5.png",
    "img/4_enemie_boss_chicken/2_alert/G6.png",
    "img/4_enemie_boss_chicken/2_alert/G7.png",
    "img/4_enemie_boss_chicken/2_alert/G8.png",
    "img/4_enemie_boss_chicken/2_alert/G9.png",
    "img/4_enemie_boss_chicken/2_alert/G10.png",
    "img/4_enemie_boss_chicken/2_alert/G11.png",
    "img/4_enemie_boss_chicken/2_alert/G12.png",
  ];

  IMAGES_ATTACKING = [
    "img/4_enemie_boss_chicken/3_attack/G13.png",
    "img/4_enemie_boss_chicken/3_attack/G14.png",
    "img/4_enemie_boss_chicken/3_attack/G15.png",
    "img/4_enemie_boss_chicken/3_attack/G16.png",
    "img/4_enemie_boss_chicken/3_attack/G17.png",
    "img/4_enemie_boss_chicken/3_attack/G18.png",
    "img/4_enemie_boss_chicken/3_attack/G19.png",
    "img/4_enemie_boss_chicken/3_attack/G20.png",
  ];

  IMAGES_HURT = [
    "img/4_enemie_boss_chicken/4_hurt/G21.png",
    "img/4_enemie_boss_chicken/4_hurt/G22.png",
    "img/4_enemie_boss_chicken/4_hurt/G23.png",
  ];

  IMAGES_DEAD = [
    "img/4_enemie_boss_chicken/5_dead/G24.png",
    "img/4_enemie_boss_chicken/5_dead/G25.png",
    "img/4_enemie_boss_chicken/5_dead/G26.png",
  ];

  /**
   * Insets of the main hitbox relative to the image.
   * @type {Offset}
   */
  offset = {
    top: 80,
    left: 40,
    right: 270,
    bottom: 200,
  };

  /**
   * Insets of a second hitbox that covers the body.
   * @type {Offset}
   */
  bodyOffset = {
    top: 200,
    left: 70,
    right: 250,
    bottom: 100,
  };

  /**
   * Creates the boss at its home position, preloads its images and starts spawning chickens and watching for Pepe.
   */
  constructor() {
    super();
    this.loadImage("img/4_enemie_boss_chicken/1_walk/G1.png");
    this.x = this.DEFAULT_LOCATION;
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_ALERT);
    this.loadImages(this.IMAGES_ATTACKING);
    this.loadImages(this.IMAGES_HURT);
    this.loadImages(this.IMAGES_DEAD);
    this.startSpawning();
    this.startAiLoop();
  }

  /**
   * Starts the graphics interval, which runs every 120 ms and shows the animation for the current state: dead, hurt, alert, attacking, returning or standing.
   * @override
   */
  changeGraphics() {
    this.graphicsInterval = setInterval(() => {
      if (this.isDead()) {
        this.playAnimationOnce(this.IMAGES_DEAD, "currentImageDead");
        return;
      }

      if (this.isHurt()) {
        this.playAnimation(this.IMAGES_HURT, "currentImageHurt");
        return;
      }

      if (this.isAlerted) {
        this.playAnimation(this.IMAGES_ALERT, "currentImageAlert");
        return;
      }

      if (this.isAttacking) {
        this.playAnimation(this.IMAGES_ATTACKING, "currentImageAttack");
        return;
      }

      if (this.isReturning) {
        this.playAnimation(this.IMAGES_WALKING, "currentImageWalking");
        return;
      }

      this.img = this.imageCache["img/4_enemie_boss_chicken/1_walk/G1.png"];
    }, 120);
  }

  /**
   * Starts the AI interval, which runs every 200 ms and alerts the boss when Pepe comes too close.
   */
  startAiLoop() {
    this.aiInterval = setInterval(() => {
      if (this.isDead()) return;

      if (this.isCharacterTooClose() && !this.hasSeenCharacter) {
        this.enterAlertMode();
      }
    }, 200);
  }

  /**
   * Shows the warning animation and starts the attack after one second.
   */
  enterAlertMode() {
    this.hasSeenCharacter = true;
    this.isAlerted = true;

    setTimeout(() => {
      if (!this.isDead()) {
        this.startAttack();
      }
    }, 1000);
  }

  /**
   * Checks whether Pepe is closer than the agro distance.
   * @returns {boolean} True if Pepe is within range
   */
  isCharacterTooClose() {
    if (!this.world) return false;

    const distance = Math.abs(this.x - this.world.character.x);

    return distance < this.agroDistance;
  }

  /**
   * Starts the endless spawning of chickens.
   */
  startSpawning() {
    this.scheduleNextSpawn();
  }

  /**
   * Spawns a chicken after a random delay and then schedules the next one.
   */
  scheduleNextSpawn() {
    this.spawnTimeout = setTimeout(() => {
      this.spawnChicken();
      this.scheduleNextSpawn();
    }, this.getRandomSpawnTime());
  }

  /**
   * Makes the boss charge to a point up to 250 pixels beyond Pepe. Does nothing while the boss is dead, attacking or returning.
   */
  startAttack() {
    if (!this.world || this.isDead()) return;

    if (this.isAttacking || this.isReturning) return;

    this.isAlerted = false;
    this.isAttacking = true;

    const randomExtraDistance = Math.random() * 250;

    this.attackTargetX = Math.max(
      200,
      this.world.character.x - randomExtraDistance,
    );

    this.speed = 10;
  }

  /**
   * Adds a new enemy to the world next to the boss: a small chicken in half of the cases, otherwise a regular one or, in one of three such cases, a golden one that is five times faster and carries a coin.
   */
  spawnChicken() {
    if (!this.world) return;

    let chicken;
    if (Math.random() < 0.5) {
      if (Math.random() < 1 / 3) {
        chicken = new GoldChicken();
        chicken.speed *= 5;
        chicken.hasCoin = true;
      } else {
        chicken = new Chicken();
      }
      chicken.y = 360;
    } else {
      chicken = new MiniChicken();
      chicken.y = 385;
    }
    chicken.x = this.x + this.width - 200;
    this.world.addEnemy(chicken);
  }

  /**
   * Picks the delay before the next chicken appears.
   * @returns {number} Delay in milliseconds between 1000 and 3000
   */
  getRandomSpawnTime() {
    return 1000 + Math.random() * 2000;
  }

  /**
   * Starts the movement interval, which runs 60 times per second and moves the boss while it attacks or returns.
   * @override
   */
  calculateMovement() {
    this.moveInterval = setInterval(() => {
      if (this.isDead()) {
        this.speed = 0;
        this.isCollidable = false;
        return;
      }

      if (this.isAttacking) {
        this.moveLeft(this.attackSpeed);

        if (this.x <= this.attackTargetX) {
          this.isAttacking = false;
          this.isReturning = true;
        }

        return;
      }

      if (this.isReturning) {
        this.moveRight(this.returnSpeed);

        if (this.x >= this.DEFAULT_LOCATION - 5) {
          this.x = this.DEFAULT_LOCATION;

          this.isReturning = false;
          this.hasSeenCharacter = false;

          this.speed = 0;
        }

        return;
      }
    }, 1000 / 60);
  }

  /**
   * Plays the boss hit sound, which happens on every hit.
   * @override
   */
  playDamageSound() {
    AudioHub.playOne(AudioHub.ENDBOSS_HIT);
  }

  /**
   * Handles a stomp on the boss and checks whether it becomes enraged.
   * @override
   */
  hit() {
    super.hit();

    this.registerHitReaction();
  }

  /**
   * Remembers the time of a stomp and starts an attack once enough stomps happen within the rage time window.
   */
  registerHitReaction() {
    const now = Date.now();

    this.recentHits.push(now);

    this.recentHits = this.recentHits.filter(
      (time) => now - time < this.rageTimeWindow,
    );

    if (this.recentHits.length >= this.rageThreshold) {
      this.startAttack();

      this.recentHits = [];
    }
  }

  /**
   * Aborts the attack and sends the boss back to its home position.
   */
  stopAttack() {
    this.isAttacking = false;
    this.isReturning = true;
  }
}

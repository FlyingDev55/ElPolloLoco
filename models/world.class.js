/**
 * Factor applied to the bottle damage when the throw is fully charged.
 * @type {number}
 */
const FULL_CHARGE_DAMAGE_MULTIPLIER = 2;
/**
 * Charge time in milliseconds below which a throw gets no damage bonus.
 * @type {number}
 */
const MIN_CHARGE_TIME = 200;
/**
 * Time in milliseconds needed to fully charge a throw.
 * @type {number}
 */
const MAX_CHARGE_TIME = 2000;

/**
 * The running game. Connects the character, the level and the status bars, runs the game loop and renders every frame.
 */
class World {
  character;
  level = level1;
  ctx;
  canvas;
  keyboard;
  /**
   * Horizontal canvas offset that makes the view follow Pepe. It is zero or negative.
   * @type {number}
   */
  camera_x = 0;
  /**
   * Health bar of Pepe.
   * @type {CharacterBar}
   */
  statusbar;
  statusbarBoss;
  statusBarCoin;
  statusBarBottle;
  /**
   * Bottles that are flying or have just broken.
   * @type {ThrowableObject[]}
   */
  throwableObjects = [];
  /**
   * Pending timeouts that bring collected bottles back.
   * @type {Set<number>}
   */
  bottleRespawnTimeouts = new Set();
  /**
   * Timeout that announces a fully charged throw.
   * @type {number|undefined}
   */
  chargeFullTimeout;
  /**
   * True as soon as the game has been won or lost.
   * @type {boolean}
   */
  gameOver = false;
  /**
   * Interval ID of the game loop.
   * @type {number|undefined}
   */
  runInterval;
  /**
   * ID of the next requested animation frame.
   * @type {number|undefined}
   */
  drawAnimationFrameId;
  /**
   * Distance in pixels the last cloud must be away from the level end before a new one appears.
   * @type {number}
   */
  nextCloudSpacing;

  /**
   * Sets up a new game and immediately starts rendering and the game loop.
   * @param {HTMLCanvasElement} canvas - Canvas to draw on
   * @param {Keyboard} keyboard - State of the controls
   * @param {Level} [level=level1] - Level to play
   */
  constructor(canvas, keyboard, level = level1) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.keyboard = keyboard;
    this.character = new Character();
    this.statusbar = new CharacterBar();
    this.statusbarBoss = new BossBar();
    this.statusBarCoin = new CoinBar();
    this.statusBarBottle = new BottleBar();
    this.level = level;
    this.setWorld();
    this.createStartClouds();
    this.draw();
    this.run();
  }

  /**
   * Starts the game loop, which runs 25 times per second, checks collisions, removes old objects, spawns clouds and checks for defeat or victory.
   */
  run() {
    this.runInterval = setInterval(() => {
      if (this.gameOver) return;

      this.checkCollisions();
      this.checkCoinCollisions();
      this.checkBottleCollisions();
      this.checkThrowableObjectCollisions();
      this.cleanUpThrowableObjects();
      this.cleanUpEnemies();
      this.cleanUpClouds();
      this.spawnCloudIfNeeded();
      this.checkGameOver();
      this.checkWin();
    }, 1000 / 25);
  }

  /**
   * Starts charging a throw. After MAX_CHARGE_TIME Pepe shouts "Full power!" if he has bottles and the game is still running.
   */
  startThrowCharge() {
    this.chargeFullTimeout = setTimeout(() => {
      if (this.gameOver || this.character.bottleCount <= 0) return;

      AudioHub.playOne(AudioHub.PEPE_FULL_POWER);
    }, MAX_CHARGE_TIME);
  }

  /**
   * Cancels the pending "Full power!" announcement.
   */
  stopThrowCharge() {
    clearTimeout(this.chargeFullTimeout);
  }

  /**
   * Throws a bottle whose speed and damage grow with the charge time. Plays the throw sound, plus "Take that!" at full charge, and updates the bottle bar. Does nothing without bottles or after the game has ended.
   * @param {number} duration - Charge time in milliseconds
   */
  throwBottle(duration) {
    if (this.gameOver || this.character.bottleCount <= 0) return;

    const limitedDuration = Math.min(duration, MAX_CHARGE_TIME);
    const power = limitedDuration / MAX_CHARGE_TIME;

    AudioHub.playOne(AudioHub.THROW);

    let throwableObject = new ThrowableObject(
      this.character.x + 50,
      this.character.y + 150,
      this.character.otherDirection,
    );

    throwableObject.speed = 5 + power * 10;
    throwableObject.speedY = 10 + power * 10;

    throwableObject.damage = this.calculateBottleDamage(limitedDuration, power);
    throwableObject.isFullPower = power === 1;

    if (throwableObject.isFullPower) {
      AudioHub.stopOne(AudioHub.PEPE_FULL_POWER);
      AudioHub.playOne(AudioHub.PEPE_TAKE_THAT);
    }

    this.character.useBottle();

    this.statusBarBottle.setBottleCount(this.character.bottleCount);

    console.log(`Throwable object damage: ${throwableObject.damage}`);

    this.throwableObjects.push(throwableObject);
  }

  /**
   * Calculates the damage of a bottle from the collected coins and the charge.
   * @param {number} duration - Charge time in milliseconds, at most MAX_CHARGE_TIME
   * @param {number} power - Charge level from 0 to 1
   * @returns {number} Damage of the bottle
   */
  calculateBottleDamage(duration, power) {
    let damage = 1 + this.character.coinCount * 2;

    if (this.character.coinCount >= 5) {
      damage += 10;
    }

    const charge = duration < MIN_CHARGE_TIME ? 0 : power;

    return damage * (1 + (FULL_CHARGE_DAMAGE_MULTIPLIER - 1) * charge);
  }

  /**
   * Spreads the first clouds across the level with random gaps.
   */
  createStartClouds() {
    let x = Math.random() * 200;

    while (x < this.level.levelWidth) {
      this.addCloud(x);
      x += this.getRandomCloudSpacing();
    }

    this.nextCloudSpacing = this.getRandomCloudSpacing();
  }

  /**
   * Collects the bottles Pepe touches if he has room for them. Plays a sound, updates the bottle bar and schedules the respawn.
   */
  checkBottleCollisions() {
    this.level.bottles = this.level.bottles.filter((bottle) => {
      if (
        bottle.isCollectable &&
        this.character.canCollectBottle() &&
        this.character.isColliding(bottle)
      ) {
        this.character.collectBottle();
        AudioHub.playOne(AudioHub.BOTTLE_COLLECT);

        this.statusBarBottle.setBottleCount(this.character.bottleCount);

        this.scheduleBottleRespawn(bottle);

        return false;
      }
      return true;
    });
  }

  /**
   * Puts a collected bottle back into the level after BOTTLE_RESPAWN_TIME.
   * @param {Bottle} bottle - Bottle that has been collected
   */
  scheduleBottleRespawn(bottle) {
    const timeout = setTimeout(() => {
      this.bottleRespawnTimeouts.delete(timeout);
      this.level.bottles.push(bottle);
    }, BOTTLE_RESPAWN_TIME);

    this.bottleRespawnTimeouts.add(timeout);
  }

  /**
   * Picks a random gap between two clouds.
   * @returns {number} Distance in pixels
   */
  getRandomCloudSpacing() {
    const range = CLOUD_SPACING_MAX - CLOUD_SPACING_MIN;
    return CLOUD_SPACING_MIN + Math.random() * range;
  }

  /**
   * Adds a cloud at a random height.
   * @param {number} x - Horizontal position in the level
   * @returns {Cloud} The new cloud
   */
  addCloud(x) {
    const cloud = new Cloud(x, Math.random() * 150);
    this.level.clouds.push(cloud);
    return cloud;
  }

  /**
   * Adds a new cloud at the right end of the level once the last one has moved far enough away.
   */
  spawnCloudIfNeeded() {
    const rightmostX = Math.max(
      0,
      ...this.level.clouds.map((cloud) => cloud.x),
    );

    if (this.level.levelWidth - rightmostX < this.nextCloudSpacing) return;

    const cloud = this.addCloud(this.level.levelWidth);
    cloud.speed = cloud.speed + Math.random() * 0.3;
    this.nextCloudSpacing = this.getRandomCloudSpacing();
  }

  /**
   * Adds an enemy to the level and links it to this world.
   * @param {Chicken} enemy - Enemy to add
   */
  addEnemy(enemy) {
    enemy.world = this;
    this.level.enemies.push(enemy);
  }

  /**
   * Gives the character and all enemies a reference to this world.
   */
  setWorld() {
    this.character.world = this;

    this.level.enemies.forEach((enemy) => {
      enemy.world = this;
    });
  }

  /**
   * Handles contact between Pepe and the enemies. Landing on an enemy damages it and bounces Pepe off, while any other contact hurts Pepe and updates the health bar.
   */
  checkCollisions() {
    this.level.enemies.forEach((enemy) => {
      if (this.character.isCollidingFromAbove(enemy)) {
        this.character.bounce();
        enemy.hit();
      } else if (this.character.isColliding(enemy)) {
        if (enemy instanceof Endboss) {
          enemy.stopAttack();
          this.character.takeBossHit(enemy);
        } else {
          this.character.hit(enemy.damage);
        }

        this.statusbar.setPercentage(this.character.energy);
      }
    });
  }

  /**
   * Collects the coins Pepe touches, plays a sound and updates the coin bar.
   */
  checkCoinCollisions() {
    this.level.coins = this.level.coins.filter((coin) => {
      if (coin.isCollectable && this.character.isColliding(coin)) {
        this.character.collectCoin();
        AudioHub.playOne(AudioHub.COIN);

        this.statusBarCoin.setPercentage(this.character.coinCount * 20);

        return false;
      }
      return true;
    });
  }

  /**
   * Breaks bottles that hit an enemy, applies their damage and updates the boss bar. A fully charged bottle also makes the boss scream.
   */
  checkThrowableObjectCollisions() {
    this.throwableObjects.forEach((throwableObject, index) => {
      this.level.enemies.forEach((enemy) => {
        if (!throwableObject.isBroken() && throwableObject.isColliding(enemy)) {
          console.log("Throwable object hit enemy!", enemy);
          throwableObject.hit();
          enemy.takeDamage(throwableObject.damage);
          console.log(`Throwable object damage: ${throwableObject.damage}`);
          console.log(`Enemy energy after hit: ${enemy.energy}`);
          if (enemy instanceof Endboss) {
            this.statusbarBoss.setPercentage(enemy.energy);

            if (throwableObject.isFullPower) {
              AudioHub.playOne(AudioHub.ENDBOSS_PAIN);
            }
          }
        }
      });
    });
  }

  /**
   * Removes broken bottles one second after they broke.
   */
  cleanUpThrowableObjects() {
    this.throwableObjects = this.throwableObjects.filter((obj) => {
      if (!obj.isBroken()) return true;

      return Date.now() - obj.lastHit < 1000;
    });
  }

  /**
   * Removes enemies that have been dead for three seconds, as well as living chickens far off the left side of the screen, and stops their intervals.
   */
  cleanUpEnemies() {
    this.level.enemies = this.level.enemies.filter((enemy) => {
      if (enemy.isDead()) {
        if (Date.now() - enemy.lastHit > 3000) {
          enemy.destroy();
          return false;
        }
        return true;
      }

      if (enemy instanceof Endboss) return true;

      const screenX = enemy.x + this.camera_x;

      if (screenX < -600) {
        enemy.destroy();
        return false;
      }

      return true;
    });
  }

  /**
   * Removes clouds that have left the level on the left and stops their intervals.
   */
  cleanUpClouds() {
    this.level.clouds = this.level.clouds.filter((cloud) => {
      if (cloud.x + cloud.width < 0) {
        cloud.destroy();
        return false;
      }

      return true;
    });
  }

  /**
   * Ends the game if Pepe is dead and shows the game over screen.
   */
  checkGameOver() {
    if (this.character.isDead()) {
      this.gameOver = true;
      this.stopAllIntervals();
      this.showGameOverScreen();
    }
  }

  /**
   * Ends the game if the boss is dead and shows the win screen two seconds later.
   */
  checkWin() {
    if (this.gameOver) return;
    const boss = this.level.enemies.find((enemy) => enemy instanceof Endboss);

    if (boss && boss.isDead()) {
      this.gameOver = true;

      setTimeout(() => {
        this.stopAllIntervals();
        this.showWinScreen();
      }, 2000);
    }
  }

  /**
   * Stops the game loop, the rendering, the timers of all objects and all sounds.
   */
  stopAllIntervals() {
    clearInterval(this.runInterval);

    this.stopThrowCharge();
    AudioHub.stopAll();

    this.bottleRespawnTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.bottleRespawnTimeouts.clear();

    if (this.drawAnimationFrameId) {
      cancelAnimationFrame(this.drawAnimationFrameId);
    }

    if (this.character.moveInterval) clearInterval(this.character.moveInterval);
    if (this.character.graphicsInterval)
      clearInterval(this.character.graphicsInterval);
    if (this.character.gravityInterval)
      clearInterval(this.character.gravityInterval);

    this.level.enemies.forEach((enemy) => {
      if (enemy.moveInterval) clearInterval(enemy.moveInterval);
      if (enemy.graphicsInterval) clearInterval(enemy.graphicsInterval);
      if (enemy.gravityInterval) clearInterval(enemy.gravityInterval);
      if (enemy.spawnTimeout) clearTimeout(enemy.spawnTimeout);
      if (enemy.aiInterval) clearInterval(enemy.aiInterval);
    });

    this.level.clouds.forEach((cloud) => {
      if (cloud.moveInterval) clearInterval(cloud.moveInterval);
    });

    this.level.coins?.forEach((coin) => {
      if (coin.graphicsInterval) clearInterval(coin.graphicsInterval);
      if (coin.gravityInterval) clearInterval(coin.gravityInterval);
    });

    this.throwableObjects.forEach((obj) => {
      if (obj.moveInterval) clearInterval(obj.moveInterval);
      if (obj.graphicsInterval) clearInterval(obj.graphicsInterval);
      if (obj.gravityInterval) clearInterval(obj.gravityInterval);
    });
  }

  /**
   * Plays the game over sound and shows the game over screen.
   */
  showGameOverScreen() {
    AudioHub.playOne(AudioHub.GAME_OVER);
    document.getElementById("game-over-screen").style.display = "flex";
  }

  /**
   * Plays the victory sound and shows the win screen.
   */
  showWinScreen() {
    AudioHub.playOne(AudioHub.WIN);
    document.getElementById("win-screen").style.display = "flex";
  }

  /**
   * Renders one frame and requests the next one. The status bars stay fixed on the screen while everything else scrolls with the camera.
   */
  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.translate(Math.floor(this.camera_x), 0);
    this.addObjectsToMap(this.level.backgroundObjects);
    this.addObjectsToMap(this.level.clouds);
    this.addObjectsToMap(this.level.coins);
    this.addObjectsToMap(this.level.bottles);

    this.ctx.translate(-Math.floor(this.camera_x), 0);
    this.addToMap(this.statusbar);
    this.addToMap(this.statusBarCoin);
    this.addToMap(this.statusBarBottle);
    if (this.shouldShowBossBar()) {
      this.addToMap(this.statusbarBoss);
    }
    this.ctx.translate(Math.floor(this.camera_x), 0);

    this.addObjectsToMap(this.level.enemies);
    this.addToMap(this.character);
    this.addObjectsToMap(this.throwableObjects);

    this.ctx.translate(-Math.floor(this.camera_x), 0);

    this.drawAnimationFrameId = requestAnimationFrame(() => this.draw());
  }

  /**
   * Checks whether Pepe is close enough to the boss to show its health bar.
   * @returns {boolean|undefined} True within 600 pixels, undefined if there is no boss
   */
  shouldShowBossBar() {
    const boss = this.level.enemies.find((enemy) => enemy instanceof Endboss);
    return boss && Math.abs(this.character.x - boss.x) < 600;
  }

  /**
   * Draws a list of objects.
   * @param {DrawableObject[]} objects - Objects to draw
   */
  addObjectsToMap(objects) {
    objects.forEach((object) => {
      this.addToMap(object);
    });
  }

  /**
   * Draws a single object, mirrored if it faces left. Logs a warning if the object has no image.
   * @param {DrawableObject} movableObject - Object to draw
   */
  addToMap(movableObject) {
    if (!movableObject?.img) {
      console.warn("Kein Bild für Objekt:", movableObject);
      return;
    }

    if (movableObject.otherDirection) {
      this.flipImage(movableObject);
    }

    movableObject.draw(this.ctx);

    if (movableObject.otherDirection) {
      this.flipImageBack(movableObject);
    }
  }

  /**
   * Mirrors the canvas so that the object is drawn facing left. Must be followed by flipImageBack.
   * @param {DrawableObject} movableObject - Object about to be drawn
   */
  flipImage(movableObject) {
    this.ctx.save();
    this.ctx.translate(movableObject.width, 0);
    this.ctx.scale(-1, 1);
    movableObject.x = movableObject.x * -1;
  }

  /**
   * Restores the canvas and the position of the object after mirrored drawing.
   * @param {DrawableObject} movableObject - Object that has been drawn
   */
  flipImageBack(movableObject) {
    movableObject.x = movableObject.x * -1;
    this.ctx.restore();
  }
}

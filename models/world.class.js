const FULL_CHARGE_DAMAGE_MULTIPLIER = 2;
const MIN_CHARGE_TIME = 200;
const MAX_CHARGE_TIME = 2000;

class World {
  character;
  level = level1;
  ctx;
  canvas;
  keyboard;
  camera_x = 0;
  statusbar;
  statusbarBoss;
  statusBarCoin;
  statusBarBottle;
  throwableObjects = [];
  bottleRespawnTimeouts = new Set();
  chargeFullTimeout;
  gameOver = false;
  runInterval;
  drawAnimationFrameId;
  nextCloudSpacing;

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

  startThrowCharge() {
    this.chargeFullTimeout = setTimeout(() => {
      if (this.gameOver || this.character.bottleCount <= 0) return;

      AudioHub.playOne(AudioHub.PEPE_FULL_POWER);
    }, MAX_CHARGE_TIME);
  }

  stopThrowCharge() {
    clearTimeout(this.chargeFullTimeout);
  }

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

  calculateBottleDamage(duration, power) {
    let damage = 1 + this.character.coinCount * 2;

    if (this.character.coinCount >= 5) {
      damage += 10;
    }

    const charge = duration < MIN_CHARGE_TIME ? 0 : power;

    return damage * (1 + (FULL_CHARGE_DAMAGE_MULTIPLIER - 1) * charge);
  }

  createStartClouds() {
    let x = Math.random() * 200;

    while (x < this.level.levelWidth) {
      this.addCloud(x);
      x += this.getRandomCloudSpacing();
    }

    this.nextCloudSpacing = this.getRandomCloudSpacing();
  }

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

  scheduleBottleRespawn(bottle) {
    const timeout = setTimeout(() => {
      this.bottleRespawnTimeouts.delete(timeout);
      this.level.bottles.push(bottle);
    }, BOTTLE_RESPAWN_TIME);

    this.bottleRespawnTimeouts.add(timeout);
  }

  getRandomCloudSpacing() {
    const range = CLOUD_SPACING_MAX - CLOUD_SPACING_MIN;
    return CLOUD_SPACING_MIN + Math.random() * range;
  }

  addCloud(x) {
    const cloud = new Cloud(x, Math.random() * 150);
    this.level.clouds.push(cloud);
    return cloud;
  }

  // Neue Wolke am rechten Mapende, sobald die letzte weit genug weg ist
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

  addEnemy(enemy) {
    enemy.world = this;
    this.level.enemies.push(enemy);
  }

  setWorld() {
    this.character.world = this;

    this.level.enemies.forEach((enemy) => {
      enemy.world = this;
    });
  }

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

  cleanUpThrowableObjects() {
    this.throwableObjects = this.throwableObjects.filter((obj) => {
      if (!obj.isBroken()) return true;

      return Date.now() - obj.lastHit < 1000;
    });
  }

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

  cleanUpClouds() {
    this.level.clouds = this.level.clouds.filter((cloud) => {
      if (cloud.x + cloud.width < 0) {
        cloud.destroy();
        return false;
      }

      return true;
    });
  }

  checkGameOver() {
    if (this.character.isDead()) {
      this.gameOver = true;
      this.stopAllIntervals();
      this.showGameOverScreen();
    }
  }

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

  showGameOverScreen() {
    AudioHub.playOne(AudioHub.GAME_OVER);
    document.getElementById("game-over-screen").style.display = "flex";
  }

  showWinScreen() {
    AudioHub.playOne(AudioHub.WIN);
    document.getElementById("win-screen").style.display = "flex";
  }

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

  shouldShowBossBar() {
    const boss = this.level.enemies.find((enemy) => enemy instanceof Endboss);
    return boss && Math.abs(this.character.x - boss.x) < 600;
  }

  addObjectsToMap(objects) {
    objects.forEach((object) => {
      this.addToMap(object);
    });
  }

  addToMap(movableObject) {
    if (!movableObject?.img) {
      console.warn("Kein Bild für Objekt:", movableObject);
      return;
    }

    if (movableObject.otherDirection) {
      this.flipImage(movableObject);
    }

    movableObject.draw(this.ctx);
    // movableObject.drawFrame(this.ctx);

    if (movableObject.otherDirection) {
      this.flipImageBack(movableObject);
    }
  }

  flipImage(movableObject) {
    this.ctx.save();
    this.ctx.translate(movableObject.width, 0);
    this.ctx.scale(-1, 1);
    movableObject.x = movableObject.x * -1;
  }

  flipImageBack(movableObject) {
    movableObject.x = movableObject.x * -1;
    this.ctx.restore();
  }
}

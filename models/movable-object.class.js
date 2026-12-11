/**
 * Base class for game objects that move, fall, collide, take damage and play animations.
 * @extends DrawableObject
 */
class MovableObject extends DrawableObject {
  /**
   * Horizontal speed in pixels per movement tick.
   * @type {number}
   */
  speed = 0.15;
  /**
   * Vertical speed in pixels per gravity tick. Positive values move the object upwards.
   * @type {number}
   */
  speedY = 0;
  /**
   * Gravity, subtracted from the vertical speed on every gravity tick.
   * @type {number}
   */
  acceleration = 1;
  /**
   * Whether the object faces left, which mirrors its image.
   * @type {boolean}
   */
  otherDirection = false;
  /**
   * Remaining health. The object is dead at zero or below.
   * @type {number}
   */
  energy = 1;
  /**
   * Timestamp in milliseconds of the last damage taken, or 0 if never hit.
   * @type {number}
   */
  lastHit = 0;
  /**
   * Time in milliseconds during which the object counts as hurt after a hit.
   * @type {number}
   */
  HURT_DURATION = 1000;
  /**
   * Whether collision checks take this object into account.
   * @type {boolean}
   */
  isCollidable = true;
  /**
   * Interval ID of the movement loop.
   * @type {number|undefined}
   */
  moveInterval;
  /**
   * Interval ID of an additional animation loop.
   * @type {number|undefined}
   */
  animationInterval;
  /**
   * Interval ID of the gravity loop.
   * @type {number|undefined}
   */
  gravityInterval;
  /**
   * Interval ID of the loop that switches animation frames.
   * @type {number|undefined}
   */
  graphicsInterval;
  /**
   * Tolerance in pixels for detecting a stomp: how far the bottom of the hitbox may already have been below the top of the target one tick earlier.
   * @type {number}
   */
  collidingPuffer = 20;

  /**
   * Hitbox insets relative to the image.
   * @type {Offset}
   */
  offset = {
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  };

  /**
   * Excludes the object from collision checks and stops its movement, animation, gravity and graphics intervals.
   */
  destroy() {
    this.isCollidable = false;

    if (this.moveInterval) clearInterval(this.moveInterval);
    if (this.animationInterval) clearInterval(this.animationInterval);
    if (this.gravityInterval) clearInterval(this.gravityInterval);
    if (this.graphicsInterval) clearInterval(this.graphicsInterval);
  }

  /**
   * Checks whether this object lands on another one, which means that both hitboxes overlap while this object is falling and was above the other one a moment before.
   * @param {MovableObject} movableObject - Object that may be stomped
   * @returns {boolean} True if this object hits the other one from above
   */
  isCollidingFromAbove(movableObject) {
    return (
      this.isColliding(movableObject) &&
      this.isAboveGround() &&
      this.speedY < 0 &&
      this.lastY + this.height - this.offset.bottom <=
        movableObject.y + movableObject.offset.top + this.collidingPuffer
    );
  }

  /**
   * Checks whether the hitbox of this object overlaps the hitbox of another one. A second hitbox defined by bodyOffset counts as well.
   * @param {DrawableObject} movableObject - Object to test against
   * @returns {boolean} True if the objects overlap and both are collidable
   */
  isColliding(movableObject) {
    if (this.isCollidable === false || movableObject.isCollidable === false) {
      return false;
    }

    const offset = movableObject.offset ?? {
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    };

    const mainCollision =
      this.x + this.width - this.offset.right > movableObject.x + offset.left &&
      this.x + this.offset.left <
        movableObject.x + movableObject.width - offset.right &&
      this.y + this.height - this.offset.bottom >
        movableObject.y + offset.top &&
      this.y < movableObject.y + movableObject.height - offset.bottom;

    if (!movableObject.bodyOffset) {
      return mainCollision;
    }

    const body = movableObject.bodyOffset;

    const bodyCollision =
      this.x + this.width - this.offset.right > movableObject.x + body.left &&
      this.x + this.offset.left <
        movableObject.x + movableObject.width - body.right &&
      this.y + this.height - this.offset.bottom > movableObject.y + body.top &&
      this.y + this.offset.top <
        movableObject.y + movableObject.height - body.bottom;

    return mainCollision || bodyCollision;
  }

  /**
   * Checks whether the y position, reduced by the bottom inset, has reached the ground line. The game currently does not use this method.
   * @returns {boolean} True if the ground line has been reached
   */
  isCollidingWithGround() {
    return this.y - this.offset.bottom >= this.ground;
  }

  /**
   * Starts the gravity interval, which runs 25 times per second, moves the object vertically and stops it at the ground. A thrown bottle breaks when it reaches the ground.
   */
  applyGravity() {
    this.gravityInterval = setInterval(() => {
      if (this instanceof ThrowableObject) {
        if (!this.isAboveGround() && !this.isBroken()) {
          this.hit();
          return;
        }
      }

      this.lastY = this.y;

      if (this.isAboveGround() || this.speedY > 0) {
        this.y -= this.speedY;
        this.speedY -= this.acceleration;
      }

      if (this.y + this.height >= this.ground) {
        this.y = this.ground - this.height;
        this.speedY = 0;
      }
    }, 1000 / 25);
  }

  /**
   * Checks whether the object is in the air.
   * @returns {boolean} True while the bottom edge is above the ground
   */
  isAboveGround() {
    return this.y + this.height < this.ground;
  }

  /**
   * Reduces the energy, remembers the time of the hit and restarts the hurt animation.
   * @param {number} amount - Energy to subtract
   */
  takeDamage(amount) {
    this.energy -= amount;
    this.lastHit = Date.now();
    this.currentImageHurt = 0;
  }

  /**
   * Applies the standard damage of a stomp, which is 2 energy.
   */
  hit() {
    this.takeDamage(2);
  }

  /**
   * Checks whether the object has no energy left.
   * @returns {boolean} True if the object is dead
   */
  isDead() {
    return this.energy <= 0;
  }

  /**
   * Checks whether the object has been hit within the last HURT_DURATION milliseconds.
   * @returns {boolean} True while the object is hurt
   */
  isHurt() {
    return Date.now() - this.lastHit < this.HURT_DURATION;
  }

  /**
   * Moves the object to the right and turns it to face right.
   * @param {number} speed - Distance in pixels
   */
  moveRight(speed) {
    this.x += speed;
    this.otherDirection = false;
  }

  /**
   * Moves the object to the left. Only the character is also turned to face left.
   * @param {number} speed - Distance in pixels
   */
  moveLeft(speed) {
    this.x -= speed;
    if (this instanceof Character) {
      this.otherDirection = true;
    }
  }

  /**
   * Starts a jump by giving the object an upward speed.
   */
  jump() {
    this.speedY = 23;
  }

  /**
   * Shows the next frame of a looping animation.
   * @param {string[]} images - Image paths of the animation
   * @param {string} indexProp - Name of the property that stores the current frame index
   */
  playAnimation(images, indexProp) {
    let path = images[this[indexProp]];
    this.img = this.imageCache[path];
    this[indexProp]++;
    if (this[indexProp] >= images.length) {
      this[indexProp] = 0;
    }
  }

  /**
   * Shows the next frame of an animation that runs only once and then stays on its last frame.
   * @param {string[]} images - Image paths of the animation
   * @param {string} indexProp - Name of the property that stores the current frame index
   */
  playAnimationOnce(images, indexProp) {
    if (this[indexProp] >= images.length) {
      this[indexProp] = images.length - 1;
      return;
    }

    let path = images[this[indexProp]];
    this.img = this.imageCache[path];
    this[indexProp]++;
  }

  /**
   * Plays an animation once each time the object enters a new state and then holds the last frame.
   * @param {string[]} images - Image paths of the animation
   * @param {string} indexProp - Name of the property that stores the current frame index
   * @param {string} animationName - Name of the state; a new name restarts the animation
   */
  playAnimationOncePerState(images, indexProp, animationName) {
    if (this.currentAnimation !== animationName) {
      this.currentAnimation = animationName;
      this[indexProp] = 0;
    }

    if (this[indexProp] >= images.length) {
      this[indexProp] = images.length - 1;
    }

    let path = images[this[indexProp]];
    this.img = this.imageCache[path];

    if (this[indexProp] < images.length - 1) {
      this[indexProp]++;
    }
  }
}

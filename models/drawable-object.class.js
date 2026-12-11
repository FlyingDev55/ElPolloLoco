/**
 * Insets in pixels that shrink the image area of an object to its hitbox.
 * @typedef {Object} Offset
 * @property {number} top - Inset from the top edge
 * @property {number} left - Inset from the left edge
 * @property {number} right - Inset from the right edge
 * @property {number} bottom - Inset from the bottom edge
 */

/**
 * Base class for everything that is drawn on the canvas. Holds the position, the size, the current image and the preloaded images.
 */
class DrawableObject {
  x = 120;
  y = 280;
  img;
  height = 150;
  width = 100;
  /**
   * Preloaded animation images, keyed by their file path.
   * @type {Object<string, HTMLImageElement>}
   */
  imageCache = [];
  currentImageWalking = 0;
  currentImageJumping = 0;
  currentImageFalling = 0;
  currentImageIdle = 0;
  currentImageLongIdle = 0;
  currentImageHurt = 0;
  currentImageDead = 0;
  currentImageBottleRotation = 0;
  currentImageBottleBroken = 0;
  currentImageRotate = 0;
  currentImageAlert = 0;
  currentImageAttack = 0;
  /**
   * Y coordinate of the floor. Gravity stops an object when its bottom edge reaches it.
   * @type {number}
   */
  ground = 420;

  /**
   * Loads an image and makes it the current image of the object.
   * @param {string} path - Path of the image file
   * @returns {HTMLImageElement} The newly created image
   */
  loadImage(path) {
    this.img = new Image();
    this.img.src = path;
    return this.img;
  }

  /**
   * Preloads images into the image cache so that animations can switch between them without delay.
   * @param {string[]} array - Paths of the image files
   */
  loadImages(array) {
    array.forEach((path) => {
      let img = new Image();
      img.src = path;
      this.imageCache[path] = img;
    });
  }

  /**
   * Draws the current image at the position and size of the object.
   * @param {CanvasRenderingContext2D} ctx - Drawing context of the game canvas
   */
  draw(ctx) {
    ctx.drawImage(this.img, this.x, this.y, this.width, this.height);
  }
}

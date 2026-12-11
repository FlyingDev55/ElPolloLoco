/**
 * Screen-sized tile of one background layer.
 * @extends MovableObject
 */
class BackgroundObject extends MovableObject {
  width = 720;
  height = 480;
  x = 0;
  y = 0;
  isCollidable = false;

  /**
   * Creates a background tile.
   * @param {string} imagePath - Path of the tile image
   * @param {number} xCoordinate - Horizontal position in the level
   */
  constructor(imagePath, xCoordinate) {
    super();
    this.loadImage(imagePath);
    this.x = xCoordinate;
  }
}

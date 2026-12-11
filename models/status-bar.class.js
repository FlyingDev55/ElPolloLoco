/**
 * Base class for the bars at the top of the screen, which show a value as one of six images.
 * @extends DrawableObject
 */
class StatusBar extends DrawableObject {
  /**
   * Displayed value in percent.
   * @type {number}
   */
  percentage = 100;

  /**
   * Creates a full status bar at a fixed screen position.
   * @param {string[]} images - Six image paths, ordered from empty to full
   * @param {number} [x=30] - Horizontal screen position
   * @param {number} [y=0] - Vertical screen position
   */
  constructor(images, x = 30, y = 0) {
    super();
    this.images = images;
    this.loadImages(this.images);
    this.x = x;
    this.y = y;
    this.width = 200;
    this.height = 60;
    this.setPercentage(100);
  }

  /**
   * Sets the value and shows the matching image.
   * @param {number} percentage - Value from 0 to 100
   */
  setPercentage(percentage) {
    this.percentage = percentage;
    let path = this.images[this.resolveImageIndex()];
    this.img = this.imageCache[path];
  }

  /**
   * Determines which image represents the current value.
   * @returns {number} Image index from 0 (empty) to 5 (full)
   */
  resolveImageIndex() {
    if (this.percentage == 100) {
      return 5;
    } else if (this.percentage >= 80) {
      return 4;
    } else if (this.percentage >= 60) {
      return 3;
    } else if (this.percentage >= 40) {
      return 2;
    } else if (this.percentage >= 20) {
      return 1;
    } else {
      return 0;
    }
  }
}

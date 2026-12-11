/**
 * Status bar that shows how many bottles Pepe carries.
 * @extends StatusBar
 */
class BottleBar extends StatusBar {
  /**
   * Bottle bar images, ordered from empty to full.
   * @static
   * @type {string[]}
   */
  static IMAGES = [
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/0.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/20.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/40.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/60.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/80.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/100.png",
  ];

  /**
   * Creates the bottle bar, which starts empty.
   */
  constructor() {
    super(BottleBar.IMAGES, 30, 100);
    this.setBottleCount(0);
  }

  /**
   * Updates the bar for a number of bottles.
   * @param {number} count - Bottles Pepe carries
   */
  setBottleCount(count) {
    this.setPercentage(this.resolveBottlePercentage(count));
  }

  /**
   * Converts a bottle count into a bar value. The bar is only full with MAX_BOTTLES and only empty without any bottle.
   * @param {number} count - Bottles Pepe carries
   * @returns {number} Bar value in steps of 20 percent
   */
  resolveBottlePercentage(count) {
    if (count >= MAX_BOTTLES) return 100;

    const bottlesPerStep = MAX_BOTTLES / 5;

    return Math.min(Math.ceil(count / bottlesPerStep) * 20, 80);
  }
}

/**
 * Status bar that shows the health of the end boss.
 * @extends StatusBar
 */
class BossBar extends StatusBar {
  /**
   * Boss bar images, ordered from empty to full.
   * @static
   * @type {string[]}
   */
  static IMAGES = [
    "img/7_statusbars/2_statusbar_endboss/orange/orange0.png",
    "img/7_statusbars/2_statusbar_endboss/orange/orange20.png",
    "img/7_statusbars/2_statusbar_endboss/orange/orange40.png",
    "img/7_statusbars/2_statusbar_endboss/orange/orange60.png",
    "img/7_statusbars/2_statusbar_endboss/orange/orange80.png",
    "img/7_statusbars/2_statusbar_endboss/orange/orange100.png",
  ];

  /**
   * Creates the boss bar in the top right area of the screen.
   */
  constructor() {
    super(BossBar.IMAGES, 510, 10);
  }
}

/**
 * Status bar that shows the health of Pepe.
 * @extends StatusBar
 */
class CharacterBar extends StatusBar {
  /**
   * Health bar images, ordered from empty to full.
   * @static
   * @type {string[]}
   */
  static IMAGES = [
    "img/7_statusbars/1_statusbar/2_statusbar_health/blue/0.png",
    "img/7_statusbars/1_statusbar/2_statusbar_health/blue/20.png",
    "img/7_statusbars/1_statusbar/2_statusbar_health/blue/40.png",
    "img/7_statusbars/1_statusbar/2_statusbar_health/blue/60.png",
    "img/7_statusbars/1_statusbar/2_statusbar_health/blue/80.png",
    "img/7_statusbars/1_statusbar/2_statusbar_health/blue/100.png",
  ];

  /**
   * Creates the health bar, which starts full.
   */
  constructor() {
    super(CharacterBar.IMAGES);
  }
}

/**
 * Status bar that shows the collected coins.
 * @extends StatusBar
 */
class CoinBar extends StatusBar {
  /**
   * Coin bar images, ordered from empty to full.
   * @static
   * @type {string[]}
   */
  static IMAGES = [
    "img/7_statusbars/1_statusbar/1_statusbar_coin/green/0.png",
    "img/7_statusbars/1_statusbar/1_statusbar_coin/green/20.png",
    "img/7_statusbars/1_statusbar/1_statusbar_coin/green/40.png",
    "img/7_statusbars/1_statusbar/1_statusbar_coin/green/60.png",
    "img/7_statusbars/1_statusbar/1_statusbar_coin/green/80.png",
    "img/7_statusbars/1_statusbar/1_statusbar_coin/green/100.png",
  ];

  /**
   * Creates the coin bar, which starts empty.
   */
  constructor() {
    super(CoinBar.IMAGES, 30, 50);
    this.setPercentage(0);
  }
}

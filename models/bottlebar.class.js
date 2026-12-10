class BottleBar extends StatusBar {
  static IMAGES = [
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/0.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/20.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/40.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/60.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/80.png",
    "img/7_statusbars/1_statusbar/3_statusbar_bottle/orange/100.png",
  ];

  constructor() {
    super(BottleBar.IMAGES, 30, 100);
    this.setBottleCount(0);
  }

  setBottleCount(count) {
    this.setPercentage(this.resolveBottlePercentage(count));
  }

  resolveBottlePercentage(count) {
    if (count >= MAX_BOTTLES) return 100;

    const bottlesPerStep = MAX_BOTTLES / 5;

    return Math.min(Math.ceil(count / bottlesPerStep) * 20, 80);
  }
}

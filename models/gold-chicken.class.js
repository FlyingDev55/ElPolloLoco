/**
 * Golden chicken that deals more damage. The end boss spawns it as a fast coin carrier.
 * @extends Chicken
 */
class GoldChicken extends Chicken {
  /**
   * Energy Pepe loses when the golden chicken touches him.
   * @type {number}
   */
  damage = 15;
  IMAGES_WALKING = [
    "img/3_enemies_chicken/chicken_gold/1_walk/1_w.png",
    "img/3_enemies_chicken/chicken_gold/1_walk/2_w.png",
    "img/3_enemies_chicken/chicken_gold/1_walk/3_w.png",
  ];

  IMAGES_DEAD = ["img/3_enemies_chicken/chicken_gold/2_dead/dead.png"];

  /**
   * Creates a chicken and replaces its images with the golden ones.
   */
  constructor() {
    super();

    this.loadImage(this.IMAGES_WALKING[0]);
    this.loadImages(this.IMAGES_WALKING);
    this.loadImages(this.IMAGES_DEAD);
  }
}

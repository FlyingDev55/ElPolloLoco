const BOTTLES_PER_PICKUP = 5;
const MAX_BOTTLES = 25;
const BOTTLE_RESPAWN_TIME = 60000;

class Bottle extends DrawableObject {
  width = 60;
  height = 80;
  y = 350;
  isCollectable = true;

  offset = {
    top: 10,
    left: 20,
    right: 20,
    bottom: 10,
  };

  constructor(x) {
    super();

    this.loadImage("img/6_salsa_bottle/2_salsa_bottle_on_ground.png");

    this.x = x;
    console.log("Bottle created at x: ", this.x, " and y: ", this.y);
  }
}

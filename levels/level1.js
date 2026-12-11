/**
 * Width of each level in pixels, keyed by the level number.
 * @type {Map<number, number>}
 */
const levelMap = new Map([
  [1, 4320],
  [2, 8640],
  [3, 17280],
]);

/**
 * Number of bottles placed in the level.
 * @type {number}
 */
const BOTTLE_SPAWN_COUNT = 12;
/**
 * Minimum distance in pixels between two bottles.
 * @type {number}
 */
const BOTTLE_MIN_SPACING = 200;
/**
 * Leftmost position at which a bottle can be placed.
 * @type {number}
 */
const BOTTLE_SPAWN_START_X = 300;

/**
 * Builds a new instance of level 1 with its enemies, background and randomly placed bottles.
 * @returns {Level} The new level
 */
function createLevel1() {
  const endboss = new Endboss();

  const listOfStartChicken = [
    new Chicken(),
    new Chicken(),
    new Chicken(),
    new Chicken(),
    new Chicken(),
    new Chicken(),
    new MiniChicken(),
    new MiniChicken(),
    new MiniChicken(),
    new MiniChicken(),
    new MiniChicken(),
    endboss,
  ];

  
  const level = new Level(listOfStartChicken, [], createBackgroundObjects(1));

  level.levelWidth = levelMap.get(1);

  level.bottles = createBottles(
    BOTTLE_SPAWN_COUNT,
    BOTTLE_SPAWN_START_X,
    endboss.DEFAULT_LOCATION,
    BOTTLE_MIN_SPACING,
  );

  return level;
}

/**
 * Creates bottles at random positions that keep a minimum distance from each other. Returns fewer bottles if there is not enough room.
 * @param {number} count - Desired number of bottles
 * @param {number} minX - Leftmost position
 * @param {number} maxX - Rightmost position
 * @param {number} minSpacing - Minimum distance between two bottles
 * @returns {Bottle[]} The placed bottles
 */
function createBottles(count, minX, maxX, minSpacing) {
  const positions = [];
  const maxAttempts = count * 30;
  let attempts = 0;

  while (positions.length < count && attempts < maxAttempts) {
    attempts++;

    const x = minX + Math.random() * (maxX - minX);
    const tooClose = positions.some(
      (existingX) => Math.abs(existingX - x) < minSpacing,
    );

    if (!tooClose) {
      positions.push(x);
    }
  }

  return positions.map((x) => new Bottle(x));
}

/**
 * Level created when the page loads, used as the default level of the world.
 * @type {Level}
 */
const level1 = createLevel1();

/**
 * Creates the background tiles of all layers for the whole width of a level.
 * @param {number} levelNumber - Number of the level
 * @returns {BackgroundObject[]} Tiles ordered from back to front
 */
function createBackgroundObjects(levelNumber) {
  const baseLayerPaths = [
    "../img/5_background/layers/air.png",
    "../img/5_background/layers/3_third_layer/",
    "../img/5_background/layers/2_second_layer/",
    "../img/5_background/layers/1_first_layer/",
  ];

  const objects = [];
  const tileWidth = 720;
  const levelWidth = levelMap.get(levelNumber);
  const maxTiles = levelWidth / tileWidth;

  for (let i = -1; i <= maxTiles; i++) {
    baseLayerPaths.forEach((basePath, index) => {
      if (index === 0) {
        objects.push(new BackgroundObject(basePath, i * tileWidth));
      } else {
        const imageNumber = Math.abs(i) % 2 === 0 ? 1 : 2;
        objects.push(
          new BackgroundObject(`${basePath}${imageNumber}.png`, i * tileWidth),
        );
      }
    });
  }

  return objects;
}

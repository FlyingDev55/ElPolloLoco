/**
 * State of the game controls, updated by keyboard and touch events.
 */
class Keyboard {
  left = false;
  right = false;
  space = false;
  /**
   * Whether the throw control (D key or throw button) is held down.
   * @type {boolean}
   */
  d = false;

  /**
   * Timestamp at which the throw control was pressed, used to measure the charge.
   * @type {number}
   */
  dPressedAt = 0;
}

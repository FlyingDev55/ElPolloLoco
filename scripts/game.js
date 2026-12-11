/**
 * Canvas the game is drawn on.
 * @type {HTMLCanvasElement|undefined}
 */
let canvas;
/**
 * Current game, or null after returning to the start screen.
 * @type {?World|undefined}
 */
let world;
/**
 * State of the controls, undefined before the first game.
 * @type {Keyboard|undefined}
 */
let keyboard;
/**
 * Prevents the touch listeners from being added twice.
 * @type {boolean}
 */
let mobileControlsInitialized = false;

/**
 * Handles a click on "Start Game" by hiding the start screen, creating a new world, setting up the touch controls and starting the music.
 */
function startGame() {
  document.body.classList.add("game-running");
  document.getElementById("start-screen").style.display = "none";
  canvas = document.getElementById("canvas");
  canvas.style.display = "block";
  keyboard = new Keyboard();
  world = new World(canvas, keyboard, createLevel1());

  initMobileControls();
  AudioHub.startMusic();
  console.log("My world is: ", world.character);
}

/**
 * Handles a click on the restart button by stopping the old game and starting a new one with music.
 */
function restartGame() {
  document.body.classList.add("game-running");
  document.getElementById("game-over-screen").style.display = "none";
  document.getElementById("win-screen").style.display = "none";
  document.getElementById("start-screen").style.display = "none";

  if (world?.stopAllIntervals) {
    world.stopAllIntervals();
  }

  canvas = document.getElementById("canvas");
  canvas.style.display = "block";
  keyboard = new Keyboard();
  world = new World(canvas, keyboard, createLevel1());
  initMobileControls();
  AudioHub.startMusic();
}

/**
 * Handles a click on the home button by stopping the game and showing the start screen.
 */
function goToStartScreen() {
  document.body.classList.remove("game-running");
  document.getElementById("game-over-screen").style.display = "none";
  document.getElementById("win-screen").style.display = "none";
  document.getElementById("start-screen").style.display = "flex";

  canvas = document.getElementById("canvas");
  canvas.style.display = "none";

  if (world?.stopAllIntervals) {
    world.stopAllIntervals();
  }
  world = null;
}

/**
 * Handles the keydown event. The arrow keys move, the space bar jumps, D starts charging a throw and F toggles fullscreen.
 * @listens window#keydown
 * @param {KeyboardEvent} event - The pressed key
 */
window.addEventListener("keydown", (event) => {
  if (!keyboard) return;

  if (event.key === "ArrowRight") {
    keyboard.right = true;
  }
  if (event.key === "ArrowLeft") {
    keyboard.left = true;
  }

  if (event.key === " ") {
    keyboard.space = true;
  }

  if (event.key === "d") {
    startThrowCharge();
  }

  if (event.key === "f") {
    toggleFullscreen();
  }
});

/**
 * Handles the keyup event. Releasing a movement key stops the action and releasing D throws the bottle.
 * @listens window#keyup
 * @param {KeyboardEvent} event - The released key
 */
window.addEventListener("keyup", (event) => {
  if (!keyboard) return;

  if (event.key === "ArrowRight") {
    keyboard.right = false;
  }
  if (event.key === "ArrowLeft") {
    keyboard.left = false;
  }
  if (event.key === " ") {
    keyboard.space = false;
  }
  if (event.key === "d") {
    releaseThrow();
  }
});

/**
 * Starts charging a throw when D or the throw button is pressed. Repeated events while it is held are ignored.
 */
function startThrowCharge() {
  if (!keyboard.d) {
    keyboard.dPressedAt = Date.now();
    world?.startThrowCharge();
  }

  keyboard.d = true;
}

/**
 * Throws a bottle with the charge built up since D or the throw button was pressed.
 */
function releaseThrow() {
  keyboard.d = false;

  const pressDuration = Date.now() - keyboard.dPressedAt;

  world?.stopThrowCharge();
  world?.throwBottle(pressDuration);
}

/**
 * Connects the touch buttons to the controls, only once per page load. A touchstart event presses a control and a touchend event releases it. A touchcancel event on the throw button aborts the charge without throwing.
 */
function initMobileControls() {
  if (mobileControlsInitialized) return;
  mobileControlsInitialized = true;

  const btnLeft = document.getElementById("btn-left");
  const btnRight = document.getElementById("btn-right");
  const btnJump = document.getElementById("btn-jump");
  const btnThrow = document.getElementById("btn-throw");

  btnLeft.addEventListener("touchstart", (e) => {
    e.preventDefault();
    keyboard.left = true;
  });

  btnLeft.addEventListener("touchend", (e) => {
    e.preventDefault();
    keyboard.left = false;
  });

  btnRight.addEventListener("touchstart", (e) => {
    e.preventDefault();
    keyboard.right = true;
  });

  btnRight.addEventListener("touchend", (e) => {
    e.preventDefault();
    keyboard.right = false;
  });

  btnJump.addEventListener("touchstart", (e) => {
    e.preventDefault();
    keyboard.space = true;
  });

  btnJump.addEventListener("touchend", (e) => {
    e.preventDefault();
    keyboard.space = false;
  });

  btnThrow.addEventListener("touchstart", (e) => {
    e.preventDefault();
    startThrowCharge();
  });

  btnThrow.addEventListener("touchend", (e) => {
    e.preventDefault();
    releaseThrow();
  });

  btnThrow.addEventListener("touchcancel", () => {
    keyboard.d = false;
    world?.stopThrowCharge();
  });
}

/**
 * Handles a click on the mute button and removes its focus so that the space bar does not trigger it again.
 * @param {HTMLButtonElement} button - The mute button
 */
function toggleMute(button) {
  AudioHub.toggleMute();
  updateMuteButton();
  button.blur();
}

/**
 * Updates the icon, the label and the tooltip of the mute button to match the mute state.
 */
function updateMuteButton() {
  const button = document.getElementById("btn-mute");
  const label = AudioHub.isMuted ? "Unmute" : "Mute";

  button.classList.toggle("muted", AudioHub.isMuted);
  button.setAttribute("aria-label", label);
  button.title = label;
}

/**
 * Handles click events on the page and plays the click sound for menu buttons.
 * @param {MouseEvent} event - The click event
 */
function playClickSound(event) {
  const menuButtons =
    "#start-screen button, .close-btn, .game-over-buttons button";

  if (event.target.closest(menuButtons)) {
    AudioHub.playOne(AudioHub.CLICK);
  }
}

/**
 * Handles the fullscreenchange event by moving the mute button into the fullscreen element so that it stays visible.
 */
function moveMuteButton() {
  const parent = document.fullscreenElement ?? document.body;
  parent.appendChild(document.getElementById("btn-mute"));
}

/**
 * Handles the DOMContentLoaded event by loading the sounds, showing the saved mute state and registering the click and fullscreen listeners.
 * @listens document#DOMContentLoaded
 */
document.addEventListener("DOMContentLoaded", () => {
  AudioHub.init();
  updateMuteButton();
  document.addEventListener("click", playClickSound);
  document.addEventListener("fullscreenchange", moveMuteButton);
});

/**
 * Opens a dialog.
 * @param {string} id - Element ID of the dialog
 */
function showModal(id) {
  document.getElementById(id).style.display = "flex";
}

/**
 * Closes a dialog.
 * @param {string} id - Element ID of the dialog
 */
function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

/**
 * Handles the DOMContentLoaded event by letting every dialog close when its backdrop is clicked.
 * @listens document#DOMContentLoaded
 */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".controls-modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });
});

/**
 * Switches the game into fullscreen mode or back.
 */
function toggleFullscreen() {
  const gameWrapper = document.getElementById("game-wrapper");

  if (!document.fullscreenElement) {
    gameWrapper.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

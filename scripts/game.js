let canvas;
let world;
let keyboard;
let mobileControlsInitialized = false;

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

function startThrowCharge() {
  if (!keyboard.d) {
    keyboard.dPressedAt = Date.now();
    world?.startThrowCharge();
  }

  keyboard.d = true;
}

function releaseThrow() {
  keyboard.d = false;

  const pressDuration = Date.now() - keyboard.dPressedAt;

  world?.stopThrowCharge();
  world?.throwBottle(pressDuration);
}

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

function toggleMute(button) {
  AudioHub.toggleMute();
  updateMuteButton();
  button.blur();
}

function updateMuteButton() {
  const button = document.getElementById("btn-mute");
  const label = AudioHub.isMuted ? "Unmute" : "Mute";

  button.classList.toggle("muted", AudioHub.isMuted);
  button.setAttribute("aria-label", label);
  button.title = label;
}

function playClickSound(event) {
  const menuButtons =
    "#start-screen button, .close-btn, .game-over-buttons button";

  if (event.target.closest(menuButtons)) {
    AudioHub.playOne(AudioHub.CLICK);
  }
}

function moveMuteButton() {
  const parent = document.fullscreenElement ?? document.body;
  parent.appendChild(document.getElementById("btn-mute"));
}

document.addEventListener("DOMContentLoaded", () => {
  AudioHub.init();
  updateMuteButton();
  document.addEventListener("click", playClickSound);
  document.addEventListener("fullscreenchange", moveMuteButton);
});

function showModal(id) {
  document.getElementById(id).style.display = "flex";
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".controls-modal").forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });
});

function toggleFullscreen() {
  const gameWrapper = document.getElementById("game-wrapper");

  if (!document.fullscreenElement) {
    gameWrapper.requestFullscreen();
  } else {
    document.exitFullscreen();
  }
}

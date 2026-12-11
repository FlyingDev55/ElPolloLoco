/**
 * Central place for loading, playing and muting all sounds of the game, based on the Web Audio API.
 */
class AudioHub {
  /**
   * Volume of the background music from 0 to 1.
   * @static
   * @type {number}
   */
  static MUSIC_VOLUME = 0.3;
  /**
   * Volume of the sound effects from 0 to 1.
   * @static
   * @type {number}
   */
  static EFFECTS_VOLUME = 0.7;
  /**
   * Volume of the voice lines from 0 to 1.
   * @static
   * @type {number}
   */
  static VOICE_VOLUME = 0.9;
  /**
   * Local Storage key that stores whether the sound is muted.
   * @static
   * @type {string}
   */
  static MUTE_STORAGE_KEY = "elPolloLocoMuted";
  /**
   * Amplitude below which a sample counts as silence when trimming the music loop.
   * @static
   * @type {number}
   */
  static SILENCE_THRESHOLD = 0.001;

  /**
   * Looping background music.
   * @static
   * @type {string}
   */
  static BACKGROUND_MUSIC = "audio/sounds/background_music.mp3";
  /**
   * Sound of Pepe jumping.
   * @static
   * @type {string}
   */
  static JUMP = "audio/sounds/jump.mp3";
  /**
   * Sound of collecting a coin.
   * @static
   * @type {string}
   */
  static COIN = "audio/sounds/coin.mp3";
  /**
   * Sound of picking up bottles.
   * @static
   * @type {string}
   */
  static BOTTLE_COLLECT = "audio/sounds/bottle_collect.mp3";
  /**
   * Voice line "Full power!" for a fully charged throw.
   * @static
   * @type {string}
   */
  static PEPE_FULL_POWER = "audio/sounds/pepe_full_power.mp3";
  /**
   * Voice line "Take that!" for releasing a fully charged throw.
   * @static
   * @type {string}
   */
  static PEPE_TAKE_THAT = "audio/sounds/pepe_take_that.mp3";
  /**
   * Sound of throwing a bottle.
   * @static
   * @type {string}
   */
  static THROW = "audio/sounds/throw.mp3";
  /**
   * Sound of a bottle shattering.
   * @static
   * @type {string}
   */
  static BOTTLE_BREAK = "audio/sounds/bottle_break.mp3";
  /**
   * Sound of Pepe taking damage.
   * @static
   * @type {string}
   */
  static HURT = "audio/sounds/hurt.mp3";
  /**
   * Sound of a chicken dying.
   * @static
   * @type {string}
   */
  static CHICKEN_STOMP = "audio/sounds/chicken_stomp.mp3";
  /**
   * Sound of the end boss being hit.
   * @static
   * @type {string}
   */
  static ENDBOSS_HIT = "audio/sounds/endboss_hit.mp3";
  /**
   * Scream of the end boss after a fully charged hit.
   * @static
   * @type {string}
   */
  static ENDBOSS_PAIN = "audio/sounds/endboss_pain.mp3";
  /**
   * Sound of clicking a menu button.
   * @static
   * @type {string}
   */
  static CLICK = "audio/sounds/click.mp3";
  /**
   * Victory jingle.
   * @static
   * @type {string}
   */
  static WIN = "audio/sounds/win.mp3";
  /**
   * Game over jingle.
   * @static
   * @type {string}
   */
  static GAME_OVER = "audio/sounds/game_over.mp3";

  /**
   * All sounds that are loaded at startup.
   * @static
   * @type {string[]}
   */
  static allSounds = [
    AudioHub.BACKGROUND_MUSIC,
    AudioHub.JUMP,
    AudioHub.COIN,
    AudioHub.BOTTLE_COLLECT,
    AudioHub.PEPE_FULL_POWER,
    AudioHub.PEPE_TAKE_THAT,
    AudioHub.THROW,
    AudioHub.BOTTLE_BREAK,
    AudioHub.HURT,
    AudioHub.CHICKEN_STOMP,
    AudioHub.ENDBOSS_HIT,
    AudioHub.ENDBOSS_PAIN,
    AudioHub.CLICK,
    AudioHub.WIN,
    AudioHub.GAME_OVER,
  ];

  /**
   * Voice lines, which use the voice volume and never overlap with themselves.
   * @static
   * @type {string[]}
   */
  static voices = [
    AudioHub.PEPE_FULL_POWER,
    AudioHub.PEPE_TAKE_THAT,
    AudioHub.ENDBOSS_PAIN,
  ];

  /**
   * Whether all sound is muted, initially read from Local Storage.
   * @static
   * @type {boolean}
   */
  static isMuted = AudioHub.readMuted();
  /**
   * Decoded sounds, keyed by their path.
   * @static
   * @type {Map<string, AudioBuffer>}
   */
  static buffers = new Map();
  /**
   * Running effects and voice lines with their sound path.
   * @static
   * @type {Map<AudioBufferSourceNode, string>}
   */
  static playingSounds = new Map();
  /**
   * Audio context, created on the first user interaction.
   * @static
   * @type {?AudioContext}
   */
  static context = null;
  /**
   * Final volume node, set to zero while muted.
   * @static
   * @type {?GainNode}
   */
  static masterGain = null;
  /**
   * Volume node of the music.
   * @static
   * @type {?GainNode}
   */
  static musicGain = null;
  /**
   * Volume node of the sound effects.
   * @static
   * @type {?GainNode}
   */
  static effectsGain = null;
  /**
   * Volume node of the voice lines.
   * @static
   * @type {?GainNode}
   */
  static voiceGain = null;
  /**
   * Currently playing music, or null.
   * @static
   * @type {?AudioBufferSourceNode}
   */
  static musicSource = null;
  /**
   * Whether the music should be playing, even if it is still loading.
   * @static
   * @type {boolean}
   */
  static isMusicRequested = false;

  /**
   * Loads all sounds and starts listening for the visibilitychange event.
   * @static
   */
  static init() {
    AudioHub.allSounds.forEach((sound) => AudioHub.load(sound));
    document.addEventListener(
      "visibilitychange",
      AudioHub.handleVisibilityChange,
    );
  }

  /**
   * Fetches and decodes a sound, and starts the music if it was requested in the meantime. A failure is logged and does not stop the game.
   * @static
   * @param {string} sound - Path of the sound file
   * @returns {Promise<void>} Resolves once loading has finished or failed
   */
  static async load(sound) {
    try {
      const response = await fetch(sound);
      if (!response.ok) return;

      const data = await response.arrayBuffer();
      const decoder = new OfflineAudioContext(1, 1, 44100);
      AudioHub.buffers.set(sound, await decoder.decodeAudioData(data));

      if (sound === AudioHub.BACKGROUND_MUSIC && AudioHub.isMusicRequested) {
        AudioHub.startMusicSource();
      }
    } catch (error) {
      console.warn("Sound konnte nicht geladen werden:", sound);
    }
  }

  /**
   * Creates the audio context if necessary and resumes it. Browsers only allow this after a user interaction.
   * @static
   */
  static unlock() {
    if (!AudioHub.context) AudioHub.createContext();

    if (AudioHub.context?.state !== "running" && !document.hidden) {
      AudioHub.context?.resume().catch(() => {});
    }
  }

  /**
   * Creates the audio context with separate volume nodes for music, effects and voices that all feed into the master volume.
   * @static
   */
  static createContext() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    AudioHub.context = new AudioContextClass();
    AudioHub.masterGain = AudioHub.createGain(
      AudioHub.isMuted ? 0 : 1,
      AudioHub.context.destination,
    );
    AudioHub.musicGain = AudioHub.createGain(
      AudioHub.MUSIC_VOLUME,
      AudioHub.masterGain,
    );
    AudioHub.effectsGain = AudioHub.createGain(
      AudioHub.EFFECTS_VOLUME,
      AudioHub.masterGain,
    );
    AudioHub.voiceGain = AudioHub.createGain(
      AudioHub.VOICE_VOLUME,
      AudioHub.masterGain,
    );
  }

  /**
   * Creates a volume node and connects it.
   * @static
   * @param {number} volume - Initial volume from 0 to 1
   * @param {AudioNode} output - Node the volume node feeds into
   * @returns {GainNode} The new volume node
   */
  static createGain(volume, output) {
    const gain = AudioHub.context.createGain();
    gain.gain.value = volume;
    gain.connect(output);
    return gain;
  }

  /**
   * Creates a playable source for a loaded sound.
   * @static
   * @param {string} sound - Path of the sound file
   * @param {AudioNode} output - Node the source feeds into
   * @returns {?AudioBufferSourceNode} The source, or null if the sound or the audio context is not available
   */
  static createSource(sound, output) {
    const buffer = AudioHub.buffers.get(sound);
    if (!buffer || !AudioHub.context) return null;

    const source = AudioHub.context.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    return source;
  }

  /**
   * Makes a source loop without the silence at the beginning and end of the MP3 file.
   * @static
   * @param {AudioBufferSourceNode} source - Source to loop
   */
  static setSeamlessLoop(source) {
    const samples = source.buffer.getChannelData(0);
    const isAudible = (sample) => Math.abs(sample) > AudioHub.SILENCE_THRESHOLD;
    const first = Math.max(samples.findIndex(isAudible), 0);
    const last = samples.findLastIndex(isAudible);

    source.loop = true;
    source.loopStart = first / source.buffer.sampleRate;
    source.loopEnd = (last + 1) / source.buffer.sampleRate;
  }

  /**
   * Plays a sound once. A voice line restarts instead of overlapping with itself. Nothing is played while muted or while the tab is hidden.
   * @static
   * @param {string} sound - Path of the sound file
   */
  static playOne(sound) {
    if (AudioHub.isMuted || document.hidden) return;

    AudioHub.unlock();
    const isVoice = AudioHub.voices.includes(sound);
    if (isVoice) AudioHub.stopOne(sound);

    const output = isVoice ? AudioHub.voiceGain : AudioHub.effectsGain;
    const source = AudioHub.createSource(sound, output);
    if (!source) return;

    AudioHub.playingSounds.set(source, sound);
    source.onended = () => AudioHub.playingSounds.delete(source);
    source.start();
  }

  /**
   * Starts the looping background music from the beginning.
   * @static
   */
  static startMusic() {
    AudioHub.stopMusic();
    AudioHub.isMusicRequested = true;
    AudioHub.unlock();
    AudioHub.startMusicSource();
  }

  /**
   * Plays the music unless it is already running or not loaded yet.
   * @static
   */
  static startMusicSource() {
    if (AudioHub.musicSource) return;

    const source = AudioHub.createSource(
      AudioHub.BACKGROUND_MUSIC,
      AudioHub.musicGain,
    );
    if (!source) return;

    AudioHub.setSeamlessLoop(source);
    source.start(0, source.loopStart);
    AudioHub.musicSource = source;
  }

  /**
   * Stops the background music.
   * @static
   */
  static stopMusic() {
    AudioHub.isMusicRequested = false;
    AudioHub.musicSource?.stop();
    AudioHub.musicSource = null;
  }

  /**
   * Stops the music, all effects and all voice lines.
   * @static
   */
  static stopAll() {
    AudioHub.stopMusic();
    AudioHub.stopEffects();
  }

  /**
   * Stops all running effects and voice lines.
   * @static
   */
  static stopEffects() {
    AudioHub.playingSounds.forEach((sound, source) => source.stop());
    AudioHub.playingSounds.clear();
  }

  /**
   * Stops every running instance of one sound.
   * @static
   * @param {string} sound - Path of the sound file
   */
  static stopOne(sound) {
    AudioHub.playingSounds.forEach((playingSound, source) => {
      if (playingSound !== sound) return;

      source.stop();
      AudioHub.playingSounds.delete(source);
    });
  }

  /**
   * Switches between muted and audible. The click sound is only heard when the sound is switched on.
   * @static
   */
  static toggleMute() {
    AudioHub.setMuted(!AudioHub.isMuted);
    AudioHub.unlock();
    AudioHub.playOne(AudioHub.CLICK);
  }

  /**
   * Mutes or unmutes all sound immediately and saves the choice in Local Storage.
   * @static
   * @param {boolean} muted - True to mute
   */
  static setMuted(muted) {
    AudioHub.isMuted = muted;
    AudioHub.saveMuted();

    if (AudioHub.masterGain) AudioHub.masterGain.gain.value = muted ? 0 : 1;
    if (muted) AudioHub.stopEffects();
  }

  /**
   * Reads the saved mute state from Local Storage.
   * @static
   * @returns {boolean} True if muted, false if nothing is saved or Local Storage is blocked
   */
  static readMuted() {
    try {
      return localStorage.getItem(AudioHub.MUTE_STORAGE_KEY) === "true";
    } catch (error) {
      return false;
    }
  }

  /**
   * Writes the mute state to Local Storage and logs a warning if that is not possible.
   * @static
   */
  static saveMuted() {
    try {
      localStorage.setItem(AudioHub.MUTE_STORAGE_KEY, AudioHub.isMuted);
    } catch (error) {
      console.warn("Mute-Status konnte nicht gespeichert werden.");
    }
  }

  /**
   * Handles the visibilitychange event by pausing all audio while the tab is hidden and resuming it afterwards.
   * @static
   */
  static handleVisibilityChange() {
    if (!AudioHub.context) return;

    if (document.hidden) {
      AudioHub.context.suspend().catch(() => {});
    } else {
      AudioHub.context.resume().catch(() => {});
    }
  }

  /**
   * Applies the value of the input with the ID "volume" to a list of audio elements. The game currently does not use this method.
   * @static
   * @param {HTMLAudioElement[]} volumeSlider - Audio elements to adjust
   */
  static objSetVolume(volumeSlider) {
    let volumeValue = document.getElementById("volume").value;
    volumeSlider.forEach((sound) => {
      sound.volume = volumeValue;
    });
  }
}

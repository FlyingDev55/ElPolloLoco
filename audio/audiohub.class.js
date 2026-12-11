class AudioHub {
  static MUSIC_VOLUME = 0.3;
  static EFFECTS_VOLUME = 0.7;
  static VOICE_VOLUME = 0.9;
  static MUTE_STORAGE_KEY = "elPolloLocoMuted";
  static SILENCE_THRESHOLD = 0.001;

  static BACKGROUND_MUSIC = "audio/sounds/background_music.mp3";
  static JUMP = "audio/sounds/jump.mp3";
  static COIN = "audio/sounds/coin.mp3";
  static BOTTLE_COLLECT = "audio/sounds/bottle_collect.mp3";
  static PEPE_FULL_POWER = "audio/sounds/pepe_full_power.mp3";
  static PEPE_TAKE_THAT = "audio/sounds/pepe_take_that.mp3";
  static THROW = "audio/sounds/throw.mp3";
  static BOTTLE_BREAK = "audio/sounds/bottle_break.mp3";
  static HURT = "audio/sounds/hurt.mp3";
  static CHICKEN_STOMP = "audio/sounds/chicken_stomp.mp3";
  static ENDBOSS_HIT = "audio/sounds/endboss_hit.mp3";
  static ENDBOSS_PAIN = "audio/sounds/endboss_pain.mp3";
  static CLICK = "audio/sounds/click.mp3";
  static WIN = "audio/sounds/win.mp3";
  static GAME_OVER = "audio/sounds/game_over.mp3";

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

  static voices = [
    AudioHub.PEPE_FULL_POWER,
    AudioHub.PEPE_TAKE_THAT,
    AudioHub.ENDBOSS_PAIN,
  ];

  static isMuted = AudioHub.readMuted();
  static buffers = new Map();
  static playingSounds = new Map();
  static context = null;
  static masterGain = null;
  static musicGain = null;
  static effectsGain = null;
  static voiceGain = null;
  static musicSource = null;
  static isMusicRequested = false;

  static init() {
    AudioHub.allSounds.forEach((sound) => AudioHub.load(sound));
    document.addEventListener(
      "visibilitychange",
      AudioHub.handleVisibilityChange,
    );
  }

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

  static unlock() {
    if (!AudioHub.context) AudioHub.createContext();

    if (AudioHub.context?.state !== "running" && !document.hidden) {
      AudioHub.context?.resume().catch(() => {});
    }
  }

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

  static createGain(volume, output) {
    const gain = AudioHub.context.createGain();
    gain.gain.value = volume;
    gain.connect(output);
    return gain;
  }

  static createSource(sound, output) {
    const buffer = AudioHub.buffers.get(sound);
    if (!buffer || !AudioHub.context) return null;

    const source = AudioHub.context.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    return source;
  }

  static setSeamlessLoop(source) {
    const samples = source.buffer.getChannelData(0);
    const isAudible = (sample) => Math.abs(sample) > AudioHub.SILENCE_THRESHOLD;
    const first = Math.max(samples.findIndex(isAudible), 0);
    const last = samples.findLastIndex(isAudible);

    source.loop = true;
    source.loopStart = first / source.buffer.sampleRate;
    source.loopEnd = (last + 1) / source.buffer.sampleRate;
  }

  static playOne(sound) {
    // instrumentId nur wichtig für die Visualisierung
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

  static startMusic() {
    AudioHub.stopMusic();
    AudioHub.isMusicRequested = true;
    AudioHub.unlock();
    AudioHub.startMusicSource();
  }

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

  static stopMusic() {
    AudioHub.isMusicRequested = false;
    AudioHub.musicSource?.stop();
    AudioHub.musicSource = null;
  }

  static stopAll() {
    AudioHub.stopMusic();
    AudioHub.stopEffects();
  }

  static stopEffects() {
    AudioHub.playingSounds.forEach((sound, source) => source.stop());
    AudioHub.playingSounds.clear();
  }

  static stopOne(sound) {
    AudioHub.playingSounds.forEach((playingSound, source) => {
      if (playingSound !== sound) return;

      source.stop();
      AudioHub.playingSounds.delete(source);
    });
  }

  static toggleMute() {
    AudioHub.setMuted(!AudioHub.isMuted);
    AudioHub.unlock();
    AudioHub.playOne(AudioHub.CLICK);
  }

  static setMuted(muted) {
    AudioHub.isMuted = muted;
    AudioHub.saveMuted();

    if (AudioHub.masterGain) AudioHub.masterGain.gain.value = muted ? 0 : 1;
    if (muted) AudioHub.stopEffects();
  }

  static readMuted() {
    try {
      return localStorage.getItem(AudioHub.MUTE_STORAGE_KEY) === "true";
    } catch (error) {
      return false;
    }
  }

  static saveMuted() {
    try {
      localStorage.setItem(AudioHub.MUTE_STORAGE_KEY, AudioHub.isMuted);
    } catch (error) {
      console.warn("Mute-Status konnte nicht gespeichert werden.");
    }
  }

  static handleVisibilityChange() {
    if (!AudioHub.context) return;

    if (document.hidden) {
      AudioHub.context.suspend().catch(() => {});
    } else {
      AudioHub.context.resume().catch(() => {});
    }
  }

  static objSetVolume(volumeSlider) {
    let volumeValue = document.getElementById("volume").value; // Holt den aktuellen Lautstärkewert aus dem Inputfeld
    volumeSlider.forEach((sound) => {
      sound.volume = volumeValue; // Setzt die Lautstärke für jedes Audio wie im Slider angegeben
    });
  }
}

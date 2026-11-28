/** Display preferences, remembered in localStorage between visits. */

import type { SoundMode } from '../audio/player.svelte';
import type { Level } from '../types/song';

const STORAGE_KEY = 'dedos-de-fuego/settings/v1';

interface SettingsData {
  showRh: boolean;
  showLh: boolean;
  showNextChord: boolean;
  /** Phones: fretboard panel folded down to one line to leave room for the tab. */
  boardCollapsed: boolean;
  /** What the player sounds: everything, only the metronome, or nothing. */
  soundMode: SoundMode;
  /** Highest song level the daily plan picks pieces from. */
  practiceLevel: Level;
}

const defaults: SettingsData = {
  showRh: true,
  showLh: true,
  showNextChord: true,
  boardCollapsed: false,
  soundMode: 'all',
  practiceLevel: 1,
};

function load(): SettingsData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    const stored = JSON.parse(raw) as Partial<SettingsData> & { muted?: boolean };
    // Older versions stored a plain on/off "muted" flag.
    if (stored.soundMode === undefined && stored.muted) stored.soundMode = 'off';
    delete stored.muted;
    return { ...defaults, ...stored };
  } catch {
    return { ...defaults };
  }
}

class Settings {
  private data = $state<SettingsData>(load());

  get showRh() {
    return this.data.showRh;
  }
  set showRh(v: boolean) {
    this.set('showRh', v);
  }

  get showLh() {
    return this.data.showLh;
  }
  set showLh(v: boolean) {
    this.set('showLh', v);
  }

  get showNextChord() {
    return this.data.showNextChord;
  }
  set showNextChord(v: boolean) {
    this.set('showNextChord', v);
  }

  get boardCollapsed() {
    return this.data.boardCollapsed;
  }
  set boardCollapsed(v: boolean) {
    this.set('boardCollapsed', v);
  }

  get soundMode() {
    return this.data.soundMode;
  }
  set soundMode(v: SoundMode) {
    this.set('soundMode', v);
  }

  get practiceLevel() {
    return this.data.practiceLevel;
  }
  set practiceLevel(v: Level) {
    this.set('practiceLevel', v);
  }

  private set<K extends keyof SettingsData>(key: K, value: SettingsData[K]): void {
    this.data[key] = value;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      /* storage unavailable — keep the value for this visit only */
    }
  }
}

export const settings = new Settings();

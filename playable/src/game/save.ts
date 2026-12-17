import type { Lang } from "@/game/i18n";

export type SaveData = {
  version: 1;
  best: number;
  lang: Lang;
  mute: boolean;
  reduceShake: boolean;
  sens: number;
  invertY: boolean;
};

const KEY = "disclosure-save-v1";

export function loadSave(): SaveData | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<SaveData>;
    if (data.version !== 1) return null;
    return {
      version: 1,
      best: typeof data.best === "number" ? data.best : 0,
      lang: data.lang === "zh" ? "zh" : "en",
      mute: Boolean(data.mute),
      reduceShake: Boolean(data.reduceShake),
      sens: typeof data.sens === "number" ? data.sens : 0.0022,
      invertY: Boolean(data.invertY),
    };
  } catch {
    return null;
  }
}

export function writeSave(data: SaveData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* private mode */
  }
}

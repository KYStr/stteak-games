export const SETTINGS_KEY = 'stteak:orbit-fall:settings';

const defaults = reducedMotion => ({ music: 0.28, sfx: 0.55, quality: 'auto', reducedMotion: reducedMotion === true, assist: true, directHints: false });
const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const supportedSchema = raw => ['schema', 'schemaVersion'].every(key => !owns(raw, key) || raw[key] === 1);

export function sanitizeSettings(raw, prefersReducedMotion = false) {
  const settings = defaults(prefersReducedMotion);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !supportedSchema(raw)) return settings;
  // Only explicitly supported own fields can reach rendering, audio or controls.
  // Do not merge persisted data: unknown keys and __proto__ stay outside settings.
  for (const key of ['music', 'sfx']) if (owns(raw, key) && Number.isFinite(raw[key])) settings[key] = Math.max(0, Math.min(1, raw[key]));
  if (owns(raw, 'quality') && ['auto', 'low', 'mid', 'high'].includes(raw.quality)) settings.quality = raw.quality;
  for (const key of ['reducedMotion', 'assist', 'directHints']) if (owns(raw, key) && typeof raw[key] === 'boolean') settings[key] = raw[key];
  if (owns(raw,'muted') && raw.muted === true) settings.muted=true;
  return settings;
}

function unavailableStorage() {
  const fail = () => { throw new Error('storage unavailable'); };
  return { getItem: fail, setItem: fail, removeItem: fail };
}

/** A broken preferences value must never disable or overwrite healthy story storage. */
export function initializeSettings(getStorage, prefersReducedMotion = false) {
  let storage;
  try {
    storage = getStorage();
    if (!storage || typeof storage.getItem !== 'function' || typeof storage.setItem !== 'function') throw new Error('storage unavailable');
  } catch {
    return { storage: unavailableStorage(), settings: defaults(prefersReducedMotion), status: 'unavailable' };
  }
  let text;
  try { text = storage.getItem(SETTINGS_KEY); }
  catch {
    // Keep the real Storage object: reading this key does not establish that the
    // independent story slot is unusable. loadRun/saveRun report their own errors.
    return { storage, settings: defaults(prefersReducedMotion), status: 'unavailable' };
  }
  if (text === null || text === undefined) return { storage, settings: defaults(prefersReducedMotion), status: 'default' };
  let raw;
  try { raw = JSON.parse(text); }
  catch { return { storage, settings: defaults(prefersReducedMotion), status: 'invalid' }; }
  const valid = raw !== null && typeof raw === 'object' && !Array.isArray(raw);
  const status = !valid ? 'invalid' : supportedSchema(raw) ? 'loaded' : 'unsupported-schema';
  return { storage, settings: sanitizeSettings(raw, prefersReducedMotion), status };
}

const tiers = [
  {name:'low', dpr:0.75, stars:45, shadows:false, ring:false},
  {name:'mid', dpr:1, stars:150, shadows:false, ring:true},
  {name:'high', dpr:1.5, stars:300, shadows:true, ring:true}
];
const autoKey = SETTINGS_KEY + ':autoTier';

// Preference is durable. Keep the last adaptive level local to this tab.
export class AdaptiveQuality {
  constructor(mode) {
    this.pressure = new Float64Array(4);
    this.changedAt = -Infinity;
    this.select(mode);
  }

  select(mode) {
    if (this.mode === mode) return;
    this.mode = mode;
    let name = mode;
    if (mode === 'auto') {
      try { name = sessionStorage.getItem(autoKey); } catch { /* private browsing */ }
    }
    this.level = tiers.find(t => t.name === name) || tiers[2];
    this.reason = mode === 'auto' ? 'initial' : 'manual';
    this.reset();
  }

  get emaMs() { return this.pressure[0]; }
  get workMs() { return this.pressure[1]; }

  reset() {
    this.pressure.fill(0);
  }

  // Keep frame and submission time separate. Normal 60 Hz rendering can
  // spend 2–3 ms submitting a frame without missing a presentation. Require
  // sustained pressure near a quarter of the frame budget for CPU-only
  // descent. Presentation stalls still trigger even with cheap submission.
  sample(now, interval, work) {
    if (this.mode !== 'auto' || interval <= 0) return false;
    const dt = Math.min(100, interval);
    const frame = Math.min(dt, 50);
    const weight = 1 - Math.exp(-frame / 400);
    const p = this.pressure;
    p[0] += (frame - p[0]) * weight;
    p[1] += (Math.min(16, work) - p[1]) * weight;
    p[2] = p[0] > 20 || p[1] > 3.75 ? p[2] + dt : 0;
    p[3] = p[0] < 17.5 && p[1] < 1.9 ? p[3] + dt : 0;
    // Allow for presentation lag between a sampled RAF and the visible tier.
    if (now - this.changedAt < 5300) return false;
    const direction = p[2] >= 800 ? -1 : p[3] >= 8000 ? 1 : 0;
    if (!direction) return false;
    const next = tiers[tiers.indexOf(this.level) + direction];
    if (!next) return false;
    this.level = next;
    this.reason = direction > 0 ? 'headroom' : 'sustained-load';
    this.changedAt = now;
    p[2] = p[3] = 0;
    try { sessionStorage.setItem(autoKey, next.name); } catch { /* in-memory fallback */ }
    return true;
  }
}

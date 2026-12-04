/** Signal de fin de repos : bips, vibration (pas sur iPhone), notification si la page n’est pas au premier plan. */
let contexte: AudioContext | undefined;

/** À appeler lors d’un geste (validation d’une série) : les navigateurs exigent un geste pour le son. */
export function preparerSon(): void {
  try {
    contexte ??= new AudioContext();
    void contexte.resume();
  } catch {
    // pas de son disponible
  }
}

export async function demanderNotifications(): Promise<boolean> {
  try {
    if (!('Notification' in window)) return false;
    if (Notification.permission === 'default') await Notification.requestPermission();
    return Notification.permission === 'granted';
  } catch {
    return false;
  }
}

export function bip(volume: number, nombre = 3, frequence = 880): void {
  try {
    if (!contexte || volume <= 0) return;
    for (let i = 0; i < nombre; i++) {
      const osc = contexte.createOscillator();
      const gain = contexte.createGain();
      osc.frequency.value = frequence;
      gain.gain.value = 0.25 * volume;
      osc.connect(gain).connect(contexte.destination);
      const debut = contexte.currentTime + i * 0.3;
      osc.start(debut);
      osc.stop(debut + 0.18);
    }
  } catch {
    // tant pis pour le son : l’écran affiche la fin
  }
}

export function signalerFin(o: { son: boolean; volume: number; vibration: boolean; notification: boolean }, texte: string): void {
  if (o.son) bip(o.volume);
  try {
    if (o.vibration) navigator.vibrate?.([300, 150, 300]);
    if (o.notification && 'Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible')
      new Notification('Fonte', { body: texte, tag: 'fonte-repos' });
  } catch {
    // vibration ou notification refusée
  }
}

let verrou: WakeLockSentinel | null = null;
let voulu = false;

async function acquerir(): Promise<void> {
  try {
    if (voulu && !verrou && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      verrou = await navigator.wakeLock.request('screen');
      verrou.addEventListener('release', () => (verrou = null));
    }
  } catch {
    verrou = null;
  }
}

if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => void acquerir());

/** Garde l’écran allumé pendant la séance (repris au retour sur la page). */
export async function garderEcranAllume(oui: boolean): Promise<void> {
  voulu = oui;
  if (oui) await acquerir();
  else {
    await verrou?.release();
    verrou = null;
  }
}

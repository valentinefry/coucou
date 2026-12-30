/* Fonctions de l'iPhone : rappels, vibrations, partage, retour au premier plan. */
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Haptics, ImpactStyle} from '@capacitor/haptics';
import {LocalNotifications} from '@capacitor/local-notifications';
import {Share} from '@capacitor/share';
import {StatusBar, Style} from '@capacitor/status-bar';

const phone = Capacitor.isNativePlatform();
export const tap = () => { if (phone) Haptics.impact({style: ImpactStyle.Light}).catch(() => {}); };

export async function allowed() {
  try { return (await LocalNotifications.requestPermissions()).display === 'granted'; } catch { return false; }
}

/* Reprogramme tous les rappels après chaque changement. iOS en garde 64 au maximum. */
let timer, chain = Promise.resolve();
export function plan(S) { if (!phone) return; clearTimeout(timer); timer = setTimeout(() => { chain = chain.then(() => schedule(S)).catch(() => {}); }, 1200); }

export function reminders(S, now = new Date()) {
  const p = S.meta.prefs || {}, list = [], hm = s => ({hour: +s.slice(0, 2), minute: +s.slice(3, 5)});
  if (p.matin) list.push({id: 1, title: 'Ta journée t’attend', body: 'Choisis ce qui compte aujourd’hui.', schedule: {on: hm(p.matinH || '08:00')}, extra: {v: 'jour'}});
  if (p.soir) list.push({id: 2, title: 'Un mot avant de dormir ?', body: 'Quelques lignes dans ton journal suffisent.', schedule: {on: hm(p.soirH || '20:30')}, extra: {v: 'journal'}});
  if (p.taches) Object.values(S.tasks)
    .filter(t => t.date && t.time && !t.done)
    .map(t => { const [y, m, d] = t.date.split('-').map(Number), {hour, minute} = hm(t.time); return {t, at: new Date(y, m - 1, d, hour, minute)}; })
    .filter(x => x.at > now).sort((a, b) => a.at - b.at).slice(0, 50)
    .forEach((x, i) => list.push({id: 100 + i, title: x.t.t, body: 'C’est l’heure.', schedule: {at: x.at}, extra: {v: 'jour'}}));
  return list;
}

async function schedule(S) {
  const {notifications} = await LocalNotifications.getPending();
  if (notifications.length) await LocalNotifications.cancel({notifications: notifications.map(({id}) => ({id}))});
  const list = reminders(S);
  if (list.length && (await LocalNotifications.checkPermissions()).display === 'granted') await LocalNotifications.schedule({notifications: list});
}

export async function share({uri, path, data}) {
  if (phone) { try { await Share.share({title: 'Sauvegarde Éclore', files: [uri]}); } catch (e) { if (!/cancel/i.test(e?.message || '')) throw e; } return; }
  const f = new File([data], path, {type: 'application/json'});
  if (navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); } catch (e) { if (e?.name !== 'AbortError') throw e; } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], {type: 'application/json'})); a.download = path; a.click();
}

export function start(open, pause, resume) {
  if (!phone) return;
  StatusBar.setStyle({style: Style.Dark}).catch(() => {});
  App.addListener('appStateChange', ({isActive}) => isActive ? resume() : pause());
  LocalNotifications.addListener('localNotificationActionPerformed', e => open(e.notification.extra?.v === 'journal' ? 'journal' : 'jour'));
}

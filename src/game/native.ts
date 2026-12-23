import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import type Phaser from 'phaser';
import { resume, suspend } from './audio';
import { save } from './store';

const native = Capacitor.isNativePlatform();
const STYLE = { light: ImpactStyle.Light, medium: ImpactStyle.Medium, heavy: ImpactStyle.Heavy };
export function buzz(s: keyof typeof STYLE) {
  if (native && save.vibrate) void Haptics.impact({ style: STYLE[s] }).catch(() => {});
}

/** Connects the phone's back button and app switching to the game. */
export function connect(game: Phaser.Game) {
  const hidden = (h: boolean) => {
    if (h) {
      game.events.emit('background');
      suspend();
    } else resume();
  };
  document.addEventListener('visibilitychange', () => hidden(document.hidden));
  window.addEventListener('keydown', (e) => e.key === 'Escape' && game.events.emit('back'));
  if (!native) return;
  void App.addListener('backButton', () => game.events.emit('back'));
  game.events.on('exit', () => void App.exitApp());
}

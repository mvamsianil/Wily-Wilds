import '@fontsource/lilita-one/latin.css';
import '@fontsource/nunito/latin-800.css';
import Phaser from 'phaser';
import { pretendAds } from './game/ads';
import { connect } from './game/native';
import { load } from './game/store';
import { clamp, VIEW_H } from './game/world';
import { Age, Blasters, Modes, Settings, Upgrades } from './scenes/extras';
import { Guide } from './scenes/guide';
import { Hud } from './scenes/hud';
import { Hunt } from './scenes/hunt';
import { Boot, LevelMap, Menu, Trophies } from './scenes/menus';

/** The view is always 1080 high. Its width follows the screen, from 16:10 tablets to long phones. */
const viewWidth = () => Math.round(VIEW_H * clamp(innerWidth / Math.max(1, innerHeight), 1.6, 2.4));

async function start() {
  await Promise.all([load(), document.fonts.load('40px "Lilita One"'), document.fonts.load('800 40px Nunito')]);
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    backgroundColor: '#14122b',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: viewWidth(), height: VIEW_H },
    input: { activePointers: 3 },
    render: { powerPreference: 'high-performance' },
    audio: { noAudio: true },
    banner: false,
    scene: [Boot, Age, Modes, Menu, LevelMap, Trophies, Upgrades, Blasters, Hunt, Hud, Settings, Guide],
  });
  connect(game);
  let timer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      // The keyboard makes the window smaller while typing. The game behind the form stays as it is.
      if (viewWidth() === game.scale.width || document.activeElement?.matches('input, textarea')) return;
      game.scale.setGameSize(viewWidth(), VIEW_H);
      game.events.emit('relayout');
    }, 200);
  });
  if (import.meta.env.DEV) Object.assign(window, { game, pretendAds });
}
void start();

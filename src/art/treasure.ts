import type { Scene } from 'phaser';
import { ball, blob, box, curve, darker, ell, leaf, line, poly, vgrad, type Ctx } from './paint';
import { make } from './textures';

const INK = '#2b2550';

/** Things the creature likes to carry off. Each is 100 x 100 and stands on y = 90. */
const PAINT: Record<string, (c: Ctx) => void> = {
  't-vase': (c) => {
    blob(c, [[34, 22], [66, 22], [62, 36], [84, 58], [70, 92], [30, 92], [16, 58], [38, 36]], ball(c, 50, 56, 38, '#3f8fe0'), INK, 5);
    curve(c, 21, 60, 50, 74, 79, 60, '#ffffff', 6);
    ell(c, 50, 23, 19, 6, '#1c4f8f', INK, 4);
  },
  't-flower': (c) => {
    line(c, [[50, 66], [50, 34]], '#3f9a46', 6);
    leaf(c, 50, 56, 26, 11, -0.5, '#54b84a');
    for (let i = 0; i < 6; i++) ell(c, 50 + Math.cos(i * 1.047) * 14, 25 + Math.sin(i * 1.047) * 14, 10, 10, '#ff7fae', '#a8315f', 3);
    ell(c, 50, 25, 9, 9, '#ffd447');
    poly(c, [[28, 62], [72, 62], [65, 90], [35, 90]], vgrad(c, 62, 90, '#e58a4e', '#b85a28'), INK, 5);
    box(c, 24, 57, 52, 11, 4, '#f0a066', INK, 4);
  },
  't-book': (c) => {
    box(c, 12, 66, 76, 23, 5, '#d9483b', INK, 5);
    box(c, 22, 71, 64, 12, 2, '#fff6e0');
    box(c, 18, 42, 68, 23, 5, '#2fa58f', INK, 5);
    box(c, 28, 47, 56, 12, 2, '#fff6e0');
  },
  't-ball': (c) => {
    ell(c, 50, 56, 34, 34, ball(c, 50, 56, 36, '#ffc13d'), INK, 5);
    curve(c, 20, 42, 50, 58, 80, 42, '#ff5d5d', 8);
    curve(c, 20, 70, 50, 54, 80, 70, '#3fb4f0', 8);
  },
  't-teapot': (c) => {
    curve(c, 74, 48, 98, 56, 74, 76, INK, 13);
    curve(c, 74, 48, 98, 56, 74, 76, '#c48df0', 6);
    poly(c, [[26, 56], [4, 40], [12, 36], [34, 66]], '#c48df0', INK, 5);
    ell(c, 50, 64, 31, 26, ball(c, 50, 62, 34, '#c48df0'), INK, 5);
    ell(c, 50, 40, 19, 7, darker('#c48df0', 0.15), INK, 4);
    ell(c, 50, 30, 6, 6, '#ffd447', INK, 4);
  },
  't-gem': (c) => {
    poly(c, [[26, 34], [74, 34], [92, 54], [50, 90], [8, 54]], vgrad(c, 34, 90, '#8ff5e2', '#1fae9b'), INK, 5);
    line(c, [[10, 54], [90, 54]], 'rgba(255,255,255,.8)', 4);
    line(c, [[36, 54], [50, 88], [64, 54], [50, 36], [36, 54]], 'rgba(255,255,255,.6)', 3);
  },
  't-drum': (c) => {
    box(c, 16, 44, 68, 44, [4, 4, 16, 16], vgrad(c, 44, 88, '#f0584c', '#b32f2a'), INK, 5);
    line(c, [[18, 52], [34, 84], [50, 52], [66, 84], [82, 52]], '#ffd447', 4);
    ell(c, 50, 44, 34, 11, '#fff6e0', INK, 5);
    line(c, [[36, 40], [18, 16]], '#c98f5c', 6);
    line(c, [[64, 40], [82, 16]], '#c98f5c', 6);
  },
  't-lamp': (c) => {
    curve(c, 34, 30, 50, 0, 66, 30, INK, 6);
    box(c, 30, 38, 40, 42, 8, vgrad(c, 38, 80, '#fff4b0', '#ffb733'), INK, 5);
    line(c, [[50, 40], [50, 78]], INK, 4);
    box(c, 25, 28, 50, 12, 5, '#6a5acd', INK, 4);
    box(c, 23, 78, 54, 12, 5, '#6a5acd', INK, 4);
  },
};
export function treasureTextures(scene: Scene) {
  for (const [key, paint] of Object.entries(PAINT)) make(scene, key, 100, 100, paint);
}

import { ball, ell, type Ctx } from './paint';

export function wheel(c: Ctx, x: number, y: number, r: number) {
  ell(c, x, y, r, r, '#23222e');
  ell(c, x, y, r * 0.58, r * 0.58, ball(c, x, y, r * 0.6, '#c3cad6'));
  for (let i = 0; i < 5; i++) ell(c, x + Math.cos(i * 1.257) * r * 0.36, y + Math.sin(i * 1.257) * r * 0.36, r * 0.09, r * 0.09, '#59606e');
}

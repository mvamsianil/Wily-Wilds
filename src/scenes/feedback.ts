import type Phaser from 'phaser';
import { FEEDBACK_TO, mailLink, problem, VERSION, type Feedback } from '../game/feedback';
import { isChild } from '../game/modes';
import { save } from '../game/store';

/** A real web form on top of the game, because typing needs the phone's own keyboard, cursor and spell checker. */
const CSS = `
#feedback { position: fixed; inset: 0; z-index: 10; overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; background: rgba(14,11,34,.78); display: flex; padding: 10px max(10px, env(safe-area-inset-right)) 10px max(10px, env(safe-area-inset-left)); box-sizing: border-box; font: 800 16px Nunito, sans-serif; color: #fff6e0; }
#feedback form { margin: auto; width: min(780px, 100%); box-sizing: border-box; background: #2a2552; border: 3px solid #4b4488; border-radius: 22px; padding: 14px 18px; display: grid; grid-template-columns: 1.35fr 1fr; gap: 8px 18px; }
#feedback h2 { grid-column: 1 / -1; margin: 0; font: 26px "Lilita One", sans-serif; color: #ffc13d; text-align: center; }
#feedback label { display: flex; flex-direction: column; gap: 3px; font-size: 14px; }
#feedback .message { grid-row: 2 / span 4; }
#feedback textarea { flex: 1; min-height: 170px; resize: none; }
#feedback textarea, #feedback input { font: 700 16px Nunito, sans-serif; color: #1d1a38; background: #fff6e0; border: 3px solid transparent; border-radius: 12px; padding: 7px 11px; width: 100%; box-sizing: border-box; user-select: text; -webkit-user-select: text; outline: none; }
#feedback textarea:focus, #feedback input:focus { border-color: #ffc13d; }
#feedback .stars { display: flex; justify-content: space-between; align-items: center; }
#feedback .stars button { background: none; border: 0; padding: 0 3px; font-size: 34px; line-height: 42px; color: #6a63a0; }
#feedback .stars button.on { color: #ffc13d; }
#feedback .row { display: flex; gap: 10px; }
#feedback .row button { flex: 1; border: 0; border-radius: 14px; padding: 10px 0; font: 20px "Lilita One", sans-serif; color: #fff; background: #4b4488; }
#feedback .row button.go { background: #ff6b5e; }
#feedback .note { grid-column: 1 / -1; min-height: 20px; margin: 0; font-size: 14px; text-align: center; color: #cfc8ff; }
#feedback .note.bad { color: #ff9d92; }
`;
/** Not for children: the form asks for a name and an email address. */
export const canContact = () => !!FEEDBACK_TO && !isChild(save.age);
const HINT = 'Send opens your mail app with everything filled in. Name and email are optional.';

export function openFeedback(s: Phaser.Scene) {
  if (document.getElementById('feedback')) return;
  s.scene.pause();
  const root = document.createElement('div');
  root.id = 'feedback';
  root.innerHTML = `<style>${CSS}</style>
    <form novalidate>
      <h2>TELL US WHAT YOU THINK</h2>
      <label class="message">Your feedback<textarea name="message" maxlength="1500" placeholder="What do you like? What should be better?"></textarea></label>
      <div class="stars" role="group" aria-label="Rating">${[1, 2, 3, 4, 5].map((n) => `<button type="button" aria-label="${n} of 5 stars">★</button>`).join('')}</div>
      <label>Name<input name="name" maxlength="60" autocomplete="name" /></label>
      <label>Email<input name="email" type="email" maxlength="120" autocomplete="email" /></label>
      <div class="row"><button type="button" class="shut">CLOSE</button><button type="submit" class="go">SEND</button></div>
      <p class="note" role="status">${HINT}</p>
    </form>`;
  document.body.append(root);
  const form = root.querySelector('form')!;
  const note = root.querySelector<HTMLElement>('.note')!;
  const stars = [...root.querySelectorAll<HTMLButtonElement>('.stars button')];
  const field = (n: string) => (form.elements.namedItem(n) as HTMLInputElement | HTMLTextAreaElement).value;
  let rating = 0;
  stars.forEach((b, i) =>
    b.addEventListener('click', () => {
      rating = i + 1;
      stars.forEach((x, k) => x.classList.toggle('on', k <= i));
    }),
  );
  const say = (text: string, bad = false) => {
    note.textContent = text;
    note.classList.toggle('bad', bad);
  };
  // The keyboard covers half the screen, so bring the field in use above it.
  root.addEventListener('focusin', (e) => setTimeout(() => (e.target as HTMLElement).scrollIntoView({ block: 'center' }), 350));
  const close = () => {
    s.game.events.off('back', close);
    root.remove();
    s.scene.resume();
  };
  s.game.events.on('back', close);
  root.querySelector('.shut')!.addEventListener('click', close);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f: Feedback = { rating, message: field('message'), name: field('name'), email: field('email') };
    const wrong = problem(f);
    if (wrong) return say(wrong, true);
    const a = document.createElement('a');
    a.href = mailLink(FEEDBACK_TO, f, VERSION);
    root.append(a);
    a.click();
    a.remove();
    // We can't see if the mail was really sent, so don't claim it.
    say('Now press Send in your mail app. Nothing opened? Then no mail app is set up on this device.');
  });
}

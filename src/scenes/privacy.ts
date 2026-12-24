import type Phaser from 'phaser';

export const POLICY_DATE = '24 December 2026';
/** Keep this true: change it whenever the game stores, sends or asks for something new. */
export const POLICY: [string, string][] = [
  ['In short', 'Wily Wilds is free, with no purchases and no accounts. The developer collects no data about you. The game shows ads from Google, and Google receives some technical data for them. All ads are requested as ads for children: suitable for everyone, and never based on your interests. Without internet there are no ads, and the game still works.'],
  ['What stays on your device', 'Your progress, points, trophies, blasters, upgrades, settings and the age group you chose. The developer can’t see any of it. If backup is turned on for your device, your saved game may be part of your own backup, for example in your Google account.'],
  ['Your age group', 'The game asks for it once. It is only used to hide the feedback form from children aged 12 or under. It is never sent to anyone.'],
  ['Ads', 'Ads come from Google AdMob. After every third hunt and after a finished place, one ad may be shown. When time or darts run out, you can choose to watch one for a little extra help. You never have to: you can always try again for free. To show an ad, Google automatically receives your IP address, from which a rough location can be worked out, technical details about your device and the app, such as crashes and speed, an ID for apps from the same developer, and how you interact with the ad. Google uses this to show ads, count them and prevent fraud. The game does not give Google your advertising ID, your progress or your age group. An ad can open a website or a store page if you tap it. How Google uses data: policies.google.com/technologies/partner-sites'],
  ['Feedback', 'The feedback form is optional and only shown to players aged 13 and over. It opens your own mail app with a message that you can read and change. Nothing is sent until you press Send there. The developer then receives your message and email address, plus your rating and name if you gave them, and the game version. They are only used to read and answer your feedback, and are never sold or shared.'],
  ['Children', 'The game is made for all ages. Children can play all of it without giving a name, an email address or any other personal details. Every ad request, for players of any age, is marked as meant for a child, so Google shows no personalized ads.'],
  ['Deleting your data', 'Clear the game’s storage in your device settings, or uninstall the game, to delete what is saved on the device. A backup is managed in your device or account settings. To have a feedback mail deleted, reply to it or write again and ask. The developer has no ad data to delete. For data that Google holds, see Google’s privacy policy.'],
  ['Changes and questions', 'If this policy changes, the new text and date appear here. For questions, use Feedback in the settings. Parents can also use the contact address on the game’s store page.'],
];

const CSS = `
#privacy { position: fixed; inset: 0; z-index: 10; background: rgba(14,11,34,.78); display: flex; padding: 14px max(14px, env(safe-area-inset-right)) 14px max(14px, env(safe-area-inset-left)); box-sizing: border-box; font: 700 15px/1.45 Nunito, sans-serif; color: #fff6e0; }
#privacy section { margin: auto; width: min(780px, 100%); max-height: 100%; box-sizing: border-box; background: #2a2552; border: 3px solid #4b4488; border-radius: 22px; padding: 12px 18px; display: flex; flex-direction: column; gap: 8px; }
#privacy header { display: flex; align-items: center; justify-content: space-between; }
#privacy h2 { margin: 0; font: 26px "Lilita One", sans-serif; color: #ffc13d; }
#privacy button { border: 0; border-radius: 14px; padding: 9px 26px; font: 20px "Lilita One", sans-serif; color: #fff; background: #4b4488; }
#privacy .text { overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; padding-right: 10px; outline: none; }
#privacy h3 { margin: 12px 0 2px; font: 19px "Lilita One", sans-serif; color: #6fe0c8; }
#privacy p { margin: 0; }
#privacy .date { color: #cfc8ff; }
`;

/** A web page on top of the game, so the text scrolls and can be read by a screen reader. */
export function openPrivacy(s: Phaser.Scene) {
  if (document.getElementById('privacy')) return;
  s.scene.pause();
  const root = document.createElement('div');
  root.id = 'privacy';
  root.innerHTML = `<style>${CSS}</style>
    <section role="dialog" aria-label="Privacy policy">
      <header><h2>PRIVACY POLICY</h2><button type="button">CLOSE</button></header>
      <div class="text" tabindex="0"><p class="date">Wily Wilds · Developer: Vamsi · Valid from ${POLICY_DATE}</p>${POLICY.map(([head, text]) => `<h3>${head}</h3><p>${text}</p>`).join('')}</div>
    </section>`;
  document.body.append(root);
  const close = () => {
    s.game.events.off('back', close);
    root.remove();
    s.scene.resume();
  };
  s.game.events.on('back', close);
  root.querySelector('button')!.addEventListener('click', close);
}

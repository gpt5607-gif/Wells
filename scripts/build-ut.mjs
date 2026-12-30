// Makes the usability-test version (/ut) out of the real app, so both always look and work the same.
//   node scripts/build-ut.mjs             → ut.html, run it again after every change to app.html or ut-src/
//   node scripts/build-ut.mjs <out.html>  → the same page as one file that also opens without a server
// It takes app.html as it is, swaps the server for ut-src/app.js, and changes only what is listed below.
// If app.html no longer contains something listed here, it stops and says what is missing.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = (n) => readFile(path.join(ROOT, n), 'utf8');
const out = process.argv[2];
let html = (await file('app.html')).replace(/\r\n/g, '\n');
const [css, faces, app, tasks] = await Promise.all(['style.css', 'avatars.css', 'app.js', 'tasks.js'].map((n) => file('ut-src/' + n)));

const missing = (what) => { throw new Error('app.html changed. Not found: ' + String(what).slice(0, 160)); };
/* Replaces text that must be there. times: how often it must occur (0 = any number, at least once). */
function swap(from, to, times = 1) {
  const n = html.split(from).length - 1;
  if (!n || (times && n !== times)) missing(`${from} (${n} of ${times || 'any'})`);
  html = html.split(from).join(to);
}
/* Replaces everything from one text up to another. end: keep the second text. */
function between(from, to, text) {
  const a = html.indexOf(from), b = html.indexOf(to, a + from.length);
  if (a < 0 || b < 0) missing(a < 0 ? from : to);
  html = html.slice(0, a) + text + html.slice(b);
}

/* ---- page ---- */
swap('content="width=device-width,initial-scale=1"', 'content="width=device-width,initial-scale=1,viewport-fit=cover,interactive-widget=resizes-content"');
swap('<title>WELLS — App prototype</title>', '<title>wells · usability test</title><!-- Generated from app.html by scripts/build-ut.mjs. Do not edit. --><meta name="theme-color" content="#ffffff"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="wells"><meta name="robots" content="noindex">');
if (out) swap('href="fonts/pretendardvariable-dynamic-subset.css"', 'href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"');
between('html,body{margin:0;min-height:100%', '#root.no-anim .w-screen,', '');
between('@media (max-width:440px){#wells-restart', '</style>', '');
swap('</style></head>', `</style><style>\n${faces}${css}</style></head>`);
between('<button type="button" id="wells-restart"', '<template id="tpl">', '<div class="phone"><div id="testbar" hidden></div><div id="root"></div><div id="research"></div></div>\n');

/* ---- fits the phone it runs on (the app is drawn for 390 x 844) ---- */
swap('width: 390px; height: 844px; position: relative; overflow: hidden', 'width: 100%; height: 100%; position: relative; overflow: hidden');
swap('flex: none; width: 390px; height: 844px;', 'flex: none; width: 100%; height: 100%;');
swap("height: 844px; width: ' + (390 * INTRO.length) + 'px; display: flex; transform: translateX(' + (-390 * ii) + 'px)", "height: 100%; width: 100%; display: flex; transform: translateX(' + (-100 * ii) + '%)");
swap('height: 844px', 'height: 100%', 0);
swap('<main class="w-screen" style="height: 100%; padding: 54px', '<main class="w-scroll w-screen" style="height: 100%; overflow-y: auto; padding: 54px', 0);
swap('<div data-track="1"', '<div data-track="1" class="track"');
const foot = (px) => `max(${px}px, calc(var(--sb) + 10px))`;
[32, 30, 40].forEach((n) => swap(`padding: 54px 20px ${n}px`, `padding: 54px 20px ${foot(n)}`, 0));
swap('54px 20px', 'calc(var(--st) + 10px) 20px', 0);
['20px 110px', 'padding-bottom: 110px'].forEach((t) => swap(t, t.replace('110px', 'calc(94px + max(16px, var(--sb)))'), 0));
swap('padding-bottom: 92px', 'padding-bottom: calc(76px + max(16px, var(--sb)))');
swap('bottom: 102px', 'bottom: calc(86px + max(16px, var(--sb)))', 2);
swap('right: 20px; bottom: 16px; height: 70px', 'right: 20px; bottom: max(16px, var(--sb)); height: 70px');
swap('padding: 20px 20px 32px', `padding: 20px 20px ${foot(32)}`, 0);
swap('padding: 24px 24px 30px', `padding: 24px 24px ${foot(30)}`, 0);
swap('padding: 26px 20px 30px', `padding: 26px 20px ${foot(30)}`, 0);
swap('padding: 16px 20px 26px', `padding: 16px 20px ${foot(26)}`, 0);
swap('padding: 10px 16px 28px', `padding: 10px 16px ${foot(12)}`);
swap('bottom: 52px', `bottom: ${foot(52)}`); swap('right: 20px; bottom: 40px', `right: 20px; bottom: ${foot(40)}`);
swap("left: ' + XY[l][0] + 'px", "left: ' + XY[l][0] / 3.5 + '%", 2);

/* ---- logging in works without an account: the fields are filled in ---- */
swap("goLogin: () => to('login', { auth: {} })", "goLogin: () => to('login', { auth: { email: 'test@wells.kr', pw: 'wells1234' } })");

/* ---- buddies become circles and friends ---- */
swap('Find a wellness buddy.\\nNever go alone.', 'Book a class,\\nmeet your circle.', 0);
swap('Classes, buddies and circles made for international students.', 'Classes, circles and friends made for international students.', 0);
swap('Buddies see your first name and school only.</p>', 'Your circle sees your first name and school only.</p>');
swap('Log in to see your bookings and buddies.</p>', 'Log in to see your bookings and circles.</p>');
between('<section style="display: flex; align-items: center; gap: 12px; padding: 18px; border-radius: 24px; background: #F6F6F3"><span style="width: 24px; height: 24px; border-radius: 999px; background: #DCFF7A; color: #111111; font-size: 12px; font-weight: 800; display: flex; align-items: center; justify-content: center; flex: none">4</span>', '<button type="button" class="w-btn w-lime" onClick="{{runMatch}}"', '');
between('<sc-if value="{{p.hasBuddy}}"', '<button type="button" class="w-btn" onClick="{{p.open}}" style="font: inherit; font-size: 14px', `<div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 14px; background: #DCFF7A"><span style="display: flex; padding-left: 8px"><sc-for list="{{p.faces}}" as="a"><span style="{{a.style}}">{{a.initial}}</span></sc-for></span><span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 1px"><span style="font-size: 14px; font-weight: 800">{{p.booked}}</span><span style="font-size: 12px; font-weight: 600">{{p.who}}</span></span></div>
                `);
swap('>Go with a buddy</span><span style="font-size: 12px; font-weight: 800; padding: 4px 10px; border-radius: 999px; background: #DCFF7A">Step 1</span>', '>Your circle</span><span style="font-size: 14px; color: #767676; font-weight: 600">{{whoLabel}}</span>');
swap('<span style="font-size: 14px; color: #333333; line-height: 1.4">{{whoLabel}}</span>', '<span style="font-size: 14px; color: #333333; line-height: 1.4">{{whoNames}}</span>');
swap('<button type="button" class="w-btn" onClick="{{toggleBuddy}}" aria-pressed="{{buddyPressed}}" style="{{buddyStyle}}">{{buddyLabel}}</button>', '<sc-if value="{{circleOut}}"><p style="margin: 0; font-size: 14px; line-height: 1.5; color: #555555">Everyone who books this class joins one group chat. The host is there too.</p></sc-if><sc-if value="{{circleIn}}"><button type="button" class="w-btn" onClick="{{openSelRoom}}" style="font: inherit; width: 100%; font-size: 16px; font-weight: 800; padding: 16px; min-height: 56px; border-radius: 999px; border: 0; cursor: pointer; background: #111111; color: #FFFFFF">Open circle</button></sc-if>');
swap('<span style="margin-left: auto; font-size: 12px; font-weight: 800; padding: 4px 10px; border-radius: 999px; background: #DCFF7A">Step 2</span>', '');
between('<div style="display: flex; gap: 10px; position: relative">\n              <button type="button" class="w-btn w-lime" onClick="{{goCircle}}"', '<button type="button" class="w-btn" onClick="{{closeSheet}}"', `<div style="display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 20px; background: #FFFFFF; position: relative"><span style="display: flex; padding-left: 8px"><sc-for list="{{whoAvatars}}" as="a"><span style="{{a.style}}">{{a.initial}}</span></sc-for></span><span style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px"><span style="font-size: 15px; font-weight: 800">Your circle</span><span style="font-size: 13px; color: #555555">{{whoNames}}</span></span></div>
            <button type="button" class="w-btn w-lime" onClick="{{openSelRoom}}" style="font: inherit; width: 100%; font-size: 16px; font-weight: 800; padding: 17px; border-radius: 999px; border: 0; background: #DCFF7A; color: #111111; cursor: pointer; position: relative">Say hi to your circle</button>
            <div style="display: flex; gap: 10px; position: relative">
              <button type="button" class="w-btn" onClick="{{goCircle}}" style="font: inherit; flex: 1; font-size: 15px; font-weight: 700; padding: 16px; border-radius: 999px; border: 0; background: #FFFFFF; color: #111111; cursor: pointer">See my week</button>
              `);
swap('border-radius: 999px; border: 0; background: #F2F2F0; color: #111111; cursor: pointer">Done</button>', 'border-radius: 999px; border: 0; background: #FFFFFF; color: #111111; cursor: pointer">Done</button>');
swap(", ['buddy', 'Buddy deal']]", ']');
swap("name: 'Buddy up'", "name: 'Make a friend'");
swap("on: myCircles.length > 0", "on: Object.keys(s.applied).length > 0");
swap("{ k: 'Buddies', v:", "{ k: 'Friends', v:");
swap("['circles', 'Buddies',", "['circles', 'Circles',");
swap("[['buddies', 'Buddies'], ['chat', 'Chat']]", "[['chat', 'Circles'], ['buddies', 'Friends']]");
swap("commTab: k === 'feed' ? 'feed' : 'buddies'", "commTab: k === 'feed' ? 'feed' : 'chat'");
swap("<strong>Going solo?</strong> Team up with someone heading to the same session. You'll meet at the entrance with your WELLS host.", '<strong>Make friends.</strong> Add someone and their posts show up in your feed.');

between('<sc-if value="{{noBuddies}}">', '<div class="w-stagger"', '');
swap('>Buddy deal 10%<', '><');

swap("{{sel.title}} · {{sheetWhen}}. {{sel.host}} will meet you at {{sel.meetPoint}}. You'll get an English reminder the day before.", '{{sel.title}} · {{sel.dayLabel}} · {{sheetTime}}<br><span>{{meetLine}}</span> <span>You’ll get a reminder the day before.</span>'); /* in pieces, so it can be translated */

/* ---- feed: friends only ---- */
swap('color: #767676">No posts yet. Be the first to share something.</div>', 'color: #767676; display: flex; flex-direction: column; align-items: center; gap: 14px">No posts yet. Your friends’ posts show up here.<sc-if value="{{noFriends}}"><button type="button" class="w-btn" onClick="{{findFriends}}" style="font: inherit; font-size: 15px; font-weight: 800; padding: 14px 22px; border-radius: 999px; border: 0; background: #DCFF7A; color: #111111; cursor: pointer">Find friends</button></sc-if></div>');
swap('Text only · visible to WELLS members</span>', 'Text only · visible to your friends</span>');

/* ---- circles: list and group chat ---- */
swap('<span style="{{cl.avStyle}}">{{cl.initial}}</span>', '<span class="{{cl.cls}}" style="{{cl.avStyle}}">{{cl.initial}}</span>');
swap('{{cl.name}} <span style="font-size: 12px; color: #767676; font-weight: 500">· {{cl.prog}}</span>', '{{cl.name}} <span style="font-size: 12px; color: #767676; font-weight: 500">· {{cl.sub}}</span>');
swap('{{cl.last}}</span></span></button>', '{{cl.last}}</span></span><sc-if value="{{cl.dot}}"><span style="width: 10px; height: 10px; flex: none; border-radius: 999px; background: #E0574A"></span></sc-if></button>');
swap('text-align: center">No chats yet. Send a buddy request to start one.</span>', 'text-align: center">No circles yet. Book a class and its group chat opens here.</span>');
swap('<span style="{{chatAvStyle}}">{{chatInitial}}</span>', '<span class="{{chatCls}}" style="{{chatAvStyle}}">{{chatInitial}}</span>');
swap('{{chatName}} · {{chatFrom}}', '{{chatTitle}}');
const person = (list, size) => `<sc-for list="{{${list}}}" as="m"><button type="button" class="w-btn" onClick="{{m.add}}" aria-pressed="{{m.aria}}" aria-label="{{m.name}}" style="font: inherit; flex: none; width: ${size}px; border: 0; background: transparent; padding: 4px 0; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 6px; font-size: 12px; font-weight: 700; color: #111111"><span style="position: relative"><span style="{{m.av}}">{{m.initial}}</span><span style="{{m.markStyle}}">{{m.mark}}</span></span><span>{{m.name}}</span><sc-if value="{{m.off}}"><span style="font-size: 11px; color: #3D4A23">Add friend</span></sc-if><sc-if value="{{m.on}}"><span style="font-size: 11px; color: #767676">Friends</span></sc-if></button></sc-for>`;
between('</span></header><div class="w-scroll" style="flex: 1; overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 8px; scrollbar-width: none">', `<div style="padding: 10px 16px`, `</span></header><sc-if value="{{isGroup}}"><div class="w-scroll members" style="flex: none; display: flex; gap: 6px; overflow-x: auto; padding: 10px 16px; border-bottom: 1px solid #F0F0F0; scrollbar-width: none">${person('members', 76)}</div></sc-if><div id="room" class="w-scroll" style="flex: 1; min-height: 0; overflow-y: auto; padding: 16px 20px; display: flex; flex-direction: column; gap: 8px; scrollbar-width: none"><sc-for list="{{chatMsgs}}" as="cm"><div style="{{cm.row}}"><sc-if value="{{cm.hasAv}}"><span style="{{cm.av}}">{{cm.init}}</span></sc-if><div style="max-width: 78%; display: flex; flex-direction: column; gap: 4px; align-items: flex-start"><sc-if value="{{cm.who}}"><span style="font-size: 12px; font-weight: 700; color: #767676">{{cm.who}}<sc-if value="{{cm.isHost}}"> · host</sc-if></span></sc-if><span style="{{cm.bubble}}">{{cm.t}}</span></div></div></sc-for></div><div class="w-scroll quick" style="flex: none; display: flex; gap: 8px; overflow-x: auto; padding: 8px 16px 0; scrollbar-width: none"><sc-for list="{{quick}}" as="q"><button type="button" class="w-btn" onClick="{{q.pick}}" style="font: inherit; flex: none; font-size: 13px; font-weight: 700; padding: 10px 14px; min-height: 42px; border-radius: 999px; border: 0; background: #F2F2F0; color: #111111; cursor: pointer">{{q.label}}</button></sc-for></div>`);

/* ---- home: "How was it?" after a class, as in the first prototype ---- */
const label = (t) => `<span style="font-size: 14px; font-weight: 800">${t}</span>`, chips = (list) => `<div style="display: flex; flex-wrap: wrap; gap: 6px"><sc-for list="{{${list}}}" as="o"><button type="button" class="w-btn" onClick="{{o.pick}}" aria-pressed="{{o.pressed}}" style="{{o.style}}">{{o.label}}</button></sc-for></div>`;
swap('      <section style="display: flex; flex-direction: column; gap: 16px">\n      <h1 style="margin: 0; font-size: 26px', `      <sc-if value="{{fbShow}}"><section style="background: #DFE7D2; border-radius: 24px; padding: 18px; display: flex; flex-direction: column; gap: 12px">
        <div style="display: flex; justify-content: space-between; gap: 10px"><span style="display: flex; flex-direction: column; gap: 4px"><span style="font-size: 12px; font-weight: 800; color: #3D4A23">After your session</span><span style="font-size: 20px; font-weight: 800">How was it?</span><span style="font-size: 13px; color: #555555">{{fbTitle}}</span></span><button type="button" class="w-btn" onClick="{{dismissFb}}" aria-label="Dismiss" style="width: 44px; height: 44px; flex: none; margin: -6px -6px 0 0; border-radius: 999px; border: 0; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="#3D4A23" stroke-width="2.2" stroke-linecap="round"></path></svg></button></div>
        <sc-if value="{{fbAsking}}">${label('The level felt…')}${chips('fbLevels')}${label('Would you go again?')}${chips('fbAgain')}</sc-if>
        <sc-if value="{{fbDone}}"><span style="font-size: 14px; font-weight: 700; color: #3D4A23">Thanks for telling us.</span>${label('Who would you like to see again?')}<div class="w-scroll" style="display: flex; gap: 6px; overflow-x: auto; margin: 0 -18px; padding: 0 14px; scrollbar-width: none">${person('fbPeople', 76)}</div>
        <div style="display: flex; gap: 8px"><button type="button" class="w-btn" onClick="{{fbShare}}" style="font: inherit; flex: 1; font-size: 14px; font-weight: 800; padding: 14px 10px; border-radius: 999px; border: 0; background: #111111; color: #FFFFFF; cursor: pointer">Share to the feed</button><button type="button" class="w-btn" onClick="{{goMatch}}" style="font: inherit; flex: 1; font-size: 14px; font-weight: 800; padding: 14px 10px; border-radius: 999px; border: 0; background: #FFFFFF; color: #111111; cursor: pointer">Find another class</button></div></sc-if>
      </section></sc-if>
      <section style="display: flex; flex-direction: column; gap: 16px">\n      <h1 style="margin: 0; font-size: 26px`);

/* ---- script: no server, log every tap, keep the field being typed in ---- */
const inline = (js) => js.replace(/<\/script/gi, '<\\/script');
swap('</template>\n<script>\n', `</template>\n<script>\n${inline(app)}</script>\n<script>\n`);
between('const AUTH = (() => {', 'class Component extends DCLogic', 'const AUTH = UT.auth;\n');
{ /* the app's own delays go through UT.wait, so a replay can skip them */
  const a = html.indexOf('class Component extends DCLogic'), b = html.indexOf('comp=new Component({});render();'); if (b < a) missing('comp=new Component');
  html = html.slice(0, a) + html.slice(a, b).replace(/setTimeout\(/g, 'UT.wait(') + html.slice(b);
}
swap("if(typeof fn==='function')el.addEventListener(EV[n],fn);", "if(typeof fn==='function')UT.wire(el,n,EV[n],whole[1],fn,sc);");
swap('pend=false;render();', 'pend=false;render();UT.rendered();');
swap('ROOT.replaceChildren(frag);', 'const kept=UT.redraw(ROOT,frag);if(!kept)ROOT.replaceChildren(frag);');
swap('if(fid){const e=', 'if(fid&&!kept){const e=');
swap('comp=new Component({});render();', 'UT.attach(Component);comp=new Component({});UT.start();render();');
/* Swiping past the last slide goes to sign-up, like the arrow does. The tap after a swipe is dropped only if it is part of that swipe. */
swap("comp.setState({screen:'prefs',prefStep:0})", "comp.setState({screen:'welcome'})");
swap("if(Math.abs(dx)>40)ROOT.addEventListener('click',ev=>{ev.stopPropagation();ev.preventDefault();},{capture:true,once:true});", "if(Math.abs(dx)>40){UT.emit('tap','swipe|'+(dx<0?'next':'back'));const stop=ev=>{ev.stopPropagation();ev.preventDefault();};ROOT.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>ROOT.removeEventListener('click',stop,true),50);}");
swap('\nfunction seg(t,li){', '\nObject.assign(T,UT.TEXT);Object.assign(PH,UT.HINTS);RX.unshift(...UT.RULES);\nfunction seg(t,li){');
swap('</body>', `<script>\n${inline(tasks)}</script>\n</body>`);

for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(js); /* stops here if a change broke the code */
/* No buddy wording may be left where people can see it. */
const left = html.slice(html.indexOf('<template id="tpl">'), html.indexOf('</template>')).match(/>[^<{]*budd[^<{]*</gi);
if (left) throw new Error('Buddy text left in the template: ' + left.join(' '));
await writeFile(out || path.join(ROOT, 'ut.html'), html);
console.log(out || 'ut.html', Math.round(html.length / 1024) + ' KB');

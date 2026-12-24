// Sign in with email and password. Only the two players use the game: their accounts
// are added in the Firebase console (Authentication > Users), so there is no sign-up here: progress is kept in
// Firestore (users/<uid>) and follows the player to any device.
// Signed out, the game saves in this browser only, as before.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyCXNtaWDImlSWiR89_sJr1mJbUc2Yl9Yck',
  authDomain: 'devops-quest-ss.firebaseapp.com',
  projectId: 'devops-quest-ss',
  storageBucket: 'devops-quest-ss.firebasestorage.app',
  messagingSenderId: '493809789777',
  appId: '1:493809789777:web:9045ce736ca5a545658170',
});
const auth = getAuth(app), db = getFirestore(app), LQ = window.LQ;
const $ = id => document.getElementById(id);
const box = $('acct'), gate = $('signin');
const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Firebase error codes in plain words */
const WORDS = {
  'auth/invalid-email': 'That email address does not look right.',
  'auth/missing-password': 'Type your password.',
  'auth/invalid-credential': 'The email or password is wrong.',
  'auth/wrong-password': 'The email or password is wrong.',
  'auth/user-not-found': 'There is no account with that email.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
  'auth/network-request-failed': 'No internet connection. Check it and try again.',
};
const said = err => WORDS[err && err.code] || 'Something went wrong. Try again.';

/* ---------- the sign-in screen: Sign in / Forgot password ---------- */
let mode = 'in';
function form(note) {
  const T = mode === 'reset' ? 'Forgot password' : 'Sign in';
  gate.innerHTML = `<div class="gate-card"><div class="gate-brand"><svg aria-hidden="true"><use href="#pip"/></svg>Fashi DevOps Quest</div><form class="acct-form" novalidate>
    <div class="acct-head"><h1>${T}</h1></div>
    ${mode === 'reset' ? '<p class="acct-sub">Type your email and we will send you a link to set a new password.</p>' : ''}
    <label>Email<input id="af-email" type="email" autocomplete="email" required></label>
    ${mode === 'reset' ? '' : `<label>Password<input id="af-pass" type="password" autocomplete="current-password" required></label>`}
    ${mode === 'in' ? '<button type="button" class="link acct-forgot" id="af-forgot">Forgot password?</button>' : ''}
    <p class="acct-msg" id="af-msg" role="alert">${note ? esc(note) : ''}</p>
    <button class="btn go acct-go" id="af-go">${mode === 'in' ? 'Sign in' : 'Send the link'}</button>
    ${mode === 'reset' ? '<p class="acct-swap"><button type="button" class="link" id="af-in">Back to sign in</button></p>' : ''}
  </form></div>`;
  const go = m => { mode = m; form(); };
  if ($('af-forgot')) $('af-forgot').onclick = () => go('reset');
  if ($('af-in')) $('af-in').onclick = () => go('in');
  gate.querySelector('form').onsubmit = async ev => {
    ev.preventDefault();
    const email = $('af-email').value.trim(), pass = $('af-pass') ? $('af-pass').value : '';
    const msg = $('af-msg'), btn = $('af-go');
    btn.disabled = true; msg.textContent = '';
    try {
      if (mode === 'in') await signInWithEmailAndPassword(auth, email, pass);
      else { await sendPasswordResetEmail(auth, email); mode = 'in'; form('Link sent. Check your email (and the spam folder), set a new password, then sign in.'); return; }
    } catch (err) { msg.textContent = said(err); btn.disabled = false; }
  };
  $('af-email').focus();
}

/* ---------- top bar ---------- */
let timer = null, ref = null;
const upload = save => ref && setDoc(ref, { save: JSON.parse(JSON.stringify(save)), updatedAt: serverTimestamp() }).catch(err => console.warn('Could not save online', err));

/* Signed out: only the sign-in screen is shown; the game stays hidden. */
function signedOut() {
  LQ.onSave = null; ref = null; box.innerHTML = '';
  document.body.classList.add('gated');
  mode = 'in'; form();
}

function show(user) {
  const name = user.displayName || (user.email || '?').split('@')[0];
  box.innerHTML = `<button class="acct-me" id="acct-me" aria-haspopup="true" aria-expanded="false"><span class="acct-dot">${esc(name[0].toUpperCase())}</span><span class="acct-name">${esc(name.split(' ')[0])}</span></button>
  <div class="acct-menu" id="acct-menu" hidden><p><b>${esc(name)}</b>${esc(user.email)}</p><p class="acct-note">Your progress is saved to this account.</p><p class="acct-msg" id="acct-done" role="status"></p><div class="acct-row"><button class="btn line" id="acct-pw">Change password</button><button class="btn line" id="acct-out">Sign out</button></div></div>`;
  const me = $('acct-me'), menu = $('acct-menu');
  me.onclick = () => { menu.hidden = !menu.hidden; me.setAttribute('aria-expanded', String(!menu.hidden)); };
  $('acct-pw').onclick = async () => { try { await sendPasswordResetEmail(auth, user.email); $('acct-done').textContent = 'We sent a link to ' + user.email + ' to set a new password.'; } catch (err) { $('acct-done').textContent = said(err); } };
  $('acct-out').onclick = async () => {
    clearTimeout(timer); await upload(LQ.getSave());
    LQ.onSave = null; await signOut(auth);
    LQ.replaceSave({}); // the next person on this device starts clean; this player's progress is online
  };
}

async function signedIn(user) {
  ref = doc(db, 'users', user.uid);
  document.body.classList.remove('gated'); gate.innerHTML = '';
  show(user);
  try {
    const snap = await getDoc(ref);
    const merged = LQ.mergeSaves(LQ.getSave(), snap.exists() ? snap.data().save : {});
    LQ.replaceSave(merged);
    await upload(merged);
  } catch (err) { $('live').textContent = 'Could not load your saved progress. It will keep saving in this browser.'; console.warn(err); }
  LQ.onSave = save => { clearTimeout(timer); timer = setTimeout(() => upload(save), 1200); };
}

onAuthStateChanged(auth, user => { if (user) signedIn(user); else signedOut(); });

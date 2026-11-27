let nativePlayer, nativeAPI, nativeReady = false, nativeActive = !document.hidden;
const nativeStatus = document.getElementById('status');
const nativePause = document.getElementById('pause');
const nativeSound = document.getElementById('sound');
const nativeHelp = document.getElementById('help-dialog');
const nativeRestart = document.getElementById('restart-dialog');
const nativeButtons = ['pause','sound','help','restart'].map(id => document.getElementById(id));
let nativePaused = false, nativeMuted = false, twoFingerUsed = false;
try { nativeMuted = localStorage.getItem('stvg-muted') === 'true'; } catch {}

function canPlayNative() {
  return nativeReady && nativeActive && !document.hidden && !nativePaused && !nativeHelp.open && !nativeRestart.open;
}

function setNativeActive(active) {
  nativeActive = Boolean(active);
  if (!nativeReady) return;
  if (canPlayNative()) nativeAPI.resume();
  else nativeAPI.suspend();
}
function nativeSoundLabel() {
  const label = nativeMuted ? 'Bật âm thanh' : 'Tắt âm thanh';
  nativeSound.setAttribute('aria-label', label);
  nativeSound.setAttribute('aria-pressed', String(nativeMuted));
  nativeSound.title = label;
  if (nativeReady) nativeAPI.volume = nativeMuted ? 0 : 1;
}
nativePause.addEventListener('click', () => {
  nativePaused = !nativePaused;
  const label = nativePaused ? 'Chơi tiếp' : 'Tạm dừng';
  nativePause.setAttribute('aria-label', label);
  nativePause.setAttribute('aria-pressed', String(nativePaused));
  nativePause.title = label;
  setNativeActive(nativeActive);
});
nativeSound.addEventListener('click', () => {
  nativeMuted = !nativeMuted;
  try { localStorage.setItem('stvg-muted', String(nativeMuted)); } catch {}
  nativeSoundLabel();
});
for (const [id, dialog] of [['help',nativeHelp],['restart',nativeRestart]]) {
  document.getElementById(id).addEventListener('click', () => {
    dialog.showModal();
    setNativeActive(nativeActive);
  });
  dialog.addEventListener('close', () => setNativeActive(nativeActive));
}
document.getElementById('confirm-restart').addEventListener('click', () => location.reload());

function nativeKey(key) {
  if (!canPlayNative()) return;
  const canvas = nativePlayer.shadowRoot?.querySelector('canvas');
  if (!canvas) return;
  nativePlayer.focus({preventScroll:true});
  const keyCode = key === 'ArrowUp' ? 38 : 40;
  const options = {key,code:key,keyCode,which:keyCode,bubbles:true,composed:true,cancelable:true};
  canvas.dispatchEvent(new KeyboardEvent('keydown', options));
  canvas.dispatchEvent(new KeyboardEvent('keyup', options));
}
const nativeControlTarget = target => target.closest?.('button,dialog,#status,#rotate');
// ponytail: side taps map to Down once; held-key games would need key state tracking.
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch' || event.button !== 0 || nativeControlTarget(event.target) || nativePlayer?.contains(event.target)) return;
  if (!canPlayNative()) return;
  event.preventDefault();
  nativeKey('ArrowDown');
});
document.addEventListener('touchstart', event => {
  if (!canPlayNative() || Array.from(event.touches).some(touch => nativeControlTarget(touch.target))) return;
  if (event.touches.length === 2 && !twoFingerUsed) {
    twoFingerUsed = true;
    event.preventDefault();
    nativeKey('ArrowUp');
  } else if (event.touches.length === 1 && !nativePlayer.contains(event.target)) {
    event.preventDefault();
    nativeKey('ArrowDown');
  }
}, {capture:true,passive:false});
const resetNativeTouch = event => { if (!event.touches.length) twoFingerUsed = false; };
document.addEventListener('touchend', resetNativeTouch);
document.addEventListener('touchcancel', resetNativeTouch);
window.nativeGame = Object.freeze({setActive:setNativeActive});
document.addEventListener('visibilitychange', () => setNativeActive(!document.hidden));
window.addEventListener('pagehide', () => setNativeActive(false));
window.addEventListener('pageshow', () => setNativeActive(!document.hidden));

async function loadNativeGame() {
  try {
    nativePlayer = window.RufflePlayer.newest().createPlayer();
    nativePlayer.setAttribute('aria-label', 'Săn trứng vàng: chạm để hút, chạm hai ngón để ném thuốc nổ');
    nativePlayer.setAttribute('tabindex', '0');
    document.getElementById('stage').append(nativePlayer);
    nativeAPI = nativePlayer.ruffle();
    await nativeAPI.load({url:'scenery.swf', autoplay:'on', splashScreen:false,
      unmuteOverlay:'hidden', letterbox:'off', scale:'showAll', forceScale:true,
      allowScriptAccess:false, openUrlMode:'deny', allowNetworking:'internal',
      contextMenu:'off', backgroundExecutionMode:'none', logLevel:'error',
      maxExecutionDuration:3, quality:'high', scrollingBehavior:'never'});
    nativeAPI.traceObserver = message => {
      const scene = String(message).match(/^STVG_SCENE:(menu|intro|intermission|store|field)$/)?.[1];
      if (scene && document.body.dataset.scene !== scene) document.body.dataset.scene = scene;
    };
    nativeReady = true;
    nativeStatus.hidden = true;
    for (const button of nativeButtons) button.disabled = false;
    nativeSoundLabel();
    setNativeActive(nativeActive);
  } catch (error) {
    console.error('Game load failed:', error);
    nativeStatus.hidden = false;
    nativeStatus.textContent = 'Không tải được game. Chạm để thử lại.';
    nativeStatus.setAttribute('role', 'button');
    nativeStatus.tabIndex = 0;
    nativeStatus.onclick = () => location.reload();
    nativeStatus.onkeydown = (event) => { if (event.key === 'Enter' || event.key === ' ') location.reload(); };
  }
}
loadNativeGame();
// Native app loads bundled assets directly. Only the browser preview needs an offline cache.
if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

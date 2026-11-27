let nativePlayer, nativeAPI, nativeReady = false, nativeActive = !document.hidden;
const nativeStatus = document.getElementById('status');

function setNativeActive(active) {
  nativeActive = Boolean(active);
  if (!nativeReady) return;
  if (nativeActive) nativeAPI.resume();
  else nativeAPI.suspend();
}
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
    await nativeAPI.load({url:'game.swf', autoplay:'on', splashScreen:false,
      unmuteOverlay:'hidden', letterbox:'on', scale:'showAll', forceScale:true,
      allowScriptAccess:false, openUrlMode:'deny', allowNetworking:'internal',
      contextMenu:'off', backgroundExecutionMode:'none', logLevel:'error',
      maxExecutionDuration:3, quality:'high', scrollingBehavior:'never'});
    nativeReady = true;
    nativeStatus.hidden = true;
    setNativeActive(nativeActive);

    // ponytail: the original game has one keyboard-only action; two fingers map to Up without extra UI.
    let twoFingerUsed = false;
    nativePlayer.addEventListener('touchstart', (event) => {
      if (event.touches.length !== 2 || twoFingerUsed || !nativeActive) return;
      twoFingerUsed = true;
      event.preventDefault();
      const canvas = nativePlayer.shadowRoot?.querySelector('canvas');
      if (!canvas) return;
      nativePlayer.focus({preventScroll:true});
      const options = {key:'ArrowUp',code:'ArrowUp',keyCode:38,which:38,bubbles:true,composed:true,cancelable:true};
      canvas.dispatchEvent(new KeyboardEvent('keydown', options));
      canvas.dispatchEvent(new KeyboardEvent('keyup', options));
    }, {capture:true,passive:false});
    const resetTouch = (event) => { if (!event.touches.length) twoFingerUsed = false; };
    nativePlayer.addEventListener('touchend', resetTouch);
    nativePlayer.addEventListener('touchcancel', resetTouch);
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

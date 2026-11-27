const $ = (id) => document.getElementById(id);
const host = $('player');
let player, api, ready = false, started = false, paused = true, muted = false, dialogWasPaused = true;
let generation = 0;
try { muted = localStorage.getItem('stvg-muted') === 'true'; } catch {}

function cover(title, text, action) {
  $('cover-title').textContent = title;
  $('cover-text').textContent = text;
  $('enter').textContent = action || '';
  $('enter').hidden = !action;
  $('cover').hidden = false;
}
function soundLabel() {
  $('sound').setAttribute('aria-pressed', String(muted));
  $('sound').setAttribute('aria-label', muted ? 'Bật âm thanh' : 'Tắt âm thanh');
  $('sound').title = muted ? 'Bật âm thanh' : 'Tắt âm thanh';
  $('sound').style.color = muted ? '#b7c6b2' : '';
  if (api) api.volume = muted ? 0 : 1;
}
function setPaused(value) {
  if (!ready || !started) return;
  paused = value;
  for (const id of ['shoot', 'throw']) $(id).disabled = value;
  $('pause').setAttribute('aria-label', value ? 'Chơi tiếp' : 'Tạm dừng');
  $('pause').title = value ? 'Chơi tiếp (P)' : 'Tạm dừng (P)';
  $('pause').querySelector('span').textContent = value ? 'Chơi tiếp' : 'Tạm dừng';
  if (value) {
    api.suspend();
    cover('Nghỉ tay một chút', 'Game đã tạm dừng. Lượt chơi vẫn ở đây.', 'Chơi tiếp');
  } else {
    $('cover').hidden = true;
    api.resume();
    player.focus({preventScroll: true});
  }
}
async function boot() {
  const current = ++generation;
  ready = false; started = false; paused = true;
  for (const id of ['pause', 'sound', 'shoot', 'throw']) $(id).disabled = true;
  cover('Săn trứng vàng', 'Đang tải game…');
  host.replaceChildren();
  try {
    if (!window.RufflePlayer?.newest) throw new Error('Trình phát chưa tải được.');
    player = window.RufflePlayer.newest().createPlayer();
    player.setAttribute('aria-label', 'Game Săn trứng vàng');
    player.setAttribute('tabindex', '0');
    host.append(player);
    api = player.ruffle();
    await api.load({url:'game.swf', autoplay:'off', splashScreen:false,
      unmuteOverlay:'hidden', letterbox:'on', scale:'showAll', forceScale:true,
      allowScriptAccess:false, openUrlMode:'deny', allowNetworking:'internal',
      contextMenu:'off', backgroundExecutionMode:'none', logLevel:'error',
      maxExecutionDuration:3, quality:'high', scrollingBehavior:'never'});
    if (current !== generation) return;
    ready = true;
    soundLabel();
    $('sound').disabled = false;
    cover('Săn trứng vàng', 'Canh hướng ống giác, hút trứng, nối liên hoàn.', 'Vào game');
  } catch (error) {
    if (current !== generation) return;
    console.error('Không tải được game:', error);
    cover('Chưa tải được game', 'Kiểm tra kết nối rồi thử lại. Nếu mở file trực tiếp, hãy dùng máy chủ web theo hướng dẫn.', 'Thử lại');
  }
}
$('enter').addEventListener('click', () => {
  if (!ready) { boot(); return; }
  started = true;
  for (const id of ['pause', 'shoot', 'throw']) $(id).disabled = false;
  setPaused(false);
});
$('pause').addEventListener('click', () => setPaused(!paused));
$('sound').addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem('stvg-muted', String(muted)); } catch {}
  soundLabel();
});

// ponytail: one-shot keys cover the original game's two actions; held-key games need a key state map.
function gameKey(key, code, keyCode) {
  if (!ready || !started || paused) return;
  const target = player.shadowRoot?.querySelector('canvas');
  if (!target) return;
  player.focus({preventScroll:true});
  const options = {key, code, keyCode, which:keyCode, bubbles:true, composed:true, cancelable:true};
  target.dispatchEvent(new KeyboardEvent('keydown', options));
  target.dispatchEvent(new KeyboardEvent('keyup', options));
}
$('shoot').addEventListener('click', () => gameKey('ArrowDown','ArrowDown',40));
$('throw').addEventListener('click', () => gameKey('ArrowUp','ArrowUp',38));
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || $('help-dialog').open || $('restart-dialog').open) return;
  if (event.code === 'KeyP' || event.code === 'Escape') { event.preventDefault(); setPaused(!paused); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
window.addEventListener('pagehide', () => setPaused(true));
window.addEventListener('blur', () => setPaused(true));

$('help').addEventListener('click', () => {
  dialogWasPaused = paused;
  setPaused(true);
  $('help-dialog').showModal();
});
$('help-dialog').addEventListener('close', () => { if (!dialogWasPaused && !$('restart-dialog').open) setPaused(false); });
$('restart').addEventListener('click', () => { $('restart-dialog').showModal(); });
$('cancel-restart').addEventListener('click', () => $('restart-dialog').close());
$('confirm-restart').addEventListener('click', () => {
  dialogWasPaused = true;
  $('restart-dialog').close(); $('help-dialog').close();
  boot();
});
$('fullscreen').addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
      try { await screen.orientation.lock('landscape'); } catch {}
    } else {
      document.body.classList.toggle('expanded');
    }
  } catch {
    document.body.classList.toggle('expanded');
  }
});

soundLabel();
boot();
if ('serviceWorker' in navigator && window.isSecureContext) {
  let updateReady = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    updateReady = started;
    if (!started) boot();
    else $('offline-status').textContent = 'Đã cập nhật — tải lại để dùng bản mới';
  });
  navigator.serviceWorker.register('sw.js').then(async (registration) => {
    const installed = () => { if (!updateReady) $('offline-status').textContent = 'Sẵn sàng offline'; };
    if (registration.active) installed();
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => { if (worker.state === 'activated') installed(); });
    });
    await navigator.serviceWorker.ready;
    installed();
  }).catch(() => { $('offline-status').textContent = 'Chơi trực tuyến'; });
}

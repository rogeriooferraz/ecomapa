// Repete a restauração até o mapa embutido confirmar que aplicou o estado.
// Isso também cobre a pausa temporária do WebView atrás do modal no Android.
function createMapRestore(
  inject,
  schedule = setTimeout,
  cancel = clearTimeout,
) {
  let token = 0;
  let timer = null;

  function stop() {
    if (timer != null) cancel(timer);
    timer = null;
  }

  function begin(state) {
    stop();
    const current = ++token;
    let attempts = 0;
    function attempt() {
      if (current !== token) return;
      if (attempts++ >= 20) {
        timer = null;
        return;
      }
      inject(
        `window.restoreMapState(${JSON.stringify(state)}); window.ReactNativeWebView?.postMessage('restored:${current}'); true;`,
      );
      timer = schedule(attempt, 300);
    }
    attempt();
    return current;
  }

  function acknowledge(value) {
    if (Number(value) !== token) return false;
    stop();
    return true;
  }

  function dispose() {
    stop();
    token++;
  }

  return { begin, acknowledge, dispose };
}

module.exports = { createMapRestore };

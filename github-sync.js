(() => {
  const owner = '4mthvmpmtv-cloud';
  const repo = 'Volleyball-Statistiken';
  const branch = 'match-archive';
  const filePath = 'data/match-archive.json';
  const api = `https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`;
  let pending = null;
  let remoteSha = null;
  let activeToken = '';

  function status(message, error = false) {
    window.dispatchEvent(new CustomEvent('github-archive-status108',{detail:message}));
    for (const id of ['githubSyncStatus108','githubArchiveStatus108']) {
      const element = $(id);
      if (!element) continue;
      element.textContent = message;
      element.dataset.state = error ? 'error' : 'ok';
    }
  }

  function decodeBase64(value) {
    const binary = atob(String(value).replace(/\s/g,''));
    const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  function encodeBase64(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = '';
    for (let start = 0; start < bytes.length; start += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
    }
    return btoa(binary);
  }

  function gameTime(game) {
    const time = Date.parse(game.updatedAt || game.date || 0);
    return Number.isFinite(time) ? time : 0;
  }

  function mergeGames(local, remote) {
    const merged = new Map();
    for (const game of remote || []) if (game?.id) merged.set(game.id, game);
    for (const game of local || []) {
      if (!game?.id) continue;
      const old = merged.get(game.id);
      if (!old || gameTime(game) >= gameTime(old)) merged.set(game.id, game);
    }
    return [...merged.values()].sort((a,b) => gameTime(a) - gameTime(b));
  }

  async function readRemote(token) {
    const response = await fetch(`${api}?ref=${encodeURIComponent(branch)}&ts=${Date.now()}`, {
      cache:'no-store',
      headers:{Accept:'application/vnd.github+json',...(token?{Authorization:`Bearer ${token}`}:{})}
    });
    if (response.status === 404) return {games:[],sha:null};
    if (!response.ok) throw new Error(`GitHub-Lesen fehlgeschlagen (${response.status}).`);
    const file = await response.json();
    const parsed = JSON.parse(decodeBase64(file.content || ''));
    if (!Array.isArray(parsed.games)) throw new Error('Das GitHub-Archiv hat ein ungültiges Format.');
    return {games:parsed.games,sha:file.sha||null};
  }

  async function writeRemote(token, games, sha) {
    const content = JSON.stringify({schema:1,updatedAt:new Date().toISOString(),games},null,2);
    const response = await fetch(api, {
      method:'PUT',
      headers:{
        Accept:'application/vnd.github+json',
        Authorization:`Bearer ${token}`,
        'Content-Type':'application/json',
        'X-GitHub-Api-Version':'2022-11-28'
      },
      body:JSON.stringify({message:'Update volleyball match archive',content:encodeBase64(content),branch,...(sha?{sha}:{})})
    });
    if (!response.ok) {
      const detail = await response.json().catch(()=>({}));
      const reason = detail.message || `GitHub-Speichern fehlgeschlagen (${response.status}).`;
      const error = new Error(reason);
      error.conflict = response.status === 409 || response.status === 422;
      throw error;
    }
    return response.json();
  }

  function persistLocal(games) {
    const encoded = JSON.stringify(games);
    if (localStorage.getItem(archiveKey100) !== encoded) localStorage.setItem(archiveKey100,encoded);
    archive100 = games;
  }

  async function syncNow() {
    if (pending) return pending.then(() => syncNow());
    pending = (async() => {
      const token = activeToken;
      try {
        let remote = await readRemote(token);
        let remoteData = JSON.stringify(mergeGames([],remote.games));
        let merged = mergeGames(archive100,remote.games);
        const localBefore = JSON.stringify(archive100);
        const mergedData = JSON.stringify(merged);
        if (mergedData !== localBefore) {
          persistLocal(merged);
          if (!$('analysis').hidden) charts();
        }
        remoteSha = remote.sha;
        if (!token) {
          status(mergedData !== remoteData
            ? `${merged.length} Spiel${merged.length===1?'':'e'} lokal verfügbar; lokale Änderungen warten auf Upload. Für den Upload GitHub verbinden.`
            : remote.games.length
              ? `${remote.games.length} GitHub-Spiel${remote.games.length===1?'':'e'} geladen. Für neue Uploads auf diesem Gerät GitHub verbinden.`
              : 'Noch kein GitHub-Archiv vorhanden. Zum ersten Upload GitHub verbinden.');
          return;
        }
        if (!merged.length) {
          status('GitHub verbunden. Archiv ist bereit; nach dem ersten abgeschlossenen Spiel wird es synchronisiert.');
          return;
        }
        if (mergedData === remoteData && remote.sha) {
          status(`${merged.length} Spiel${merged.length===1?'':'e'} mit GitHub synchronisiert.`);
          return;
        }
        for (let attempt=0; attempt<3; attempt++) {
          try {
            const result = await writeRemote(token,merged,remoteSha);
            remoteSha = result.content?.sha || remoteSha;
            status(`${merged.length} Spiel${merged.length===1?'':'e'} mit GitHub synchronisiert.`);
            return;
          } catch (error) {
            if (!error.conflict || attempt===2) throw error;
            remote = await readRemote(token);
            remoteData = JSON.stringify(mergeGames([],remote.games));
            merged = mergeGames(merged,remote.games);
            remoteSha = remote.sha;
            persistLocal(merged);
          }
        }
      } catch (error) {
        status(`GitHub-Sync fehlgeschlagen: ${error.message}`,true);
      } finally {
        pending = null;
      }
    })();
    return pending;
  }

  const tokenInput = $('githubToken108');
  $('githubConnect108')?.addEventListener('click',async() => {
    const token = $('githubToken108').value.trim();
    if (!token) { status('Bitte zuerst ein GitHub-Token eingeben.',true); return; }
    activeToken = token;
    status('GitHub wird verbunden …');
    await syncNow();
  });
  $('githubSyncNow108')?.addEventListener('click',() => syncNow());
  $('githubForget108')?.addEventListener('click',() => {
    activeToken = '';
    if ($('githubToken108')) $('githubToken108').value = '';
    status('GitHub-Token von diesem Gerät entfernt. Das öffentliche Archiv bleibt lesbar.');
  });
  window.addEventListener('volleyball-archive-changed',() => syncNow());

  syncNow();
})();

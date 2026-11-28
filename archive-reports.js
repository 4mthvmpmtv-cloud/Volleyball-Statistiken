(() => {
  const selectedForDay = new Set();
  const number = value => Math.max(0, Number(value) || 0);
  const statsFor = player => Array.from({length: f.length}, (_, i) => number(player?.stats?.[i]));
  const totalFor = game => {
    const total = zero();
    for (const player of game.players || []) statsFor(player).forEach((value, i) => total[i] += value);
    return total;
  };
  const gameScore = game => {
    const home = (game.sets || []).filter(set => number(set.home) > number(set.away)).length;
    const away = (game.sets || []).filter(set => number(set.away) > number(set.home)).length;
    return `${home} : ${away}`;
  };
  const day = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'Ohne Datum' : date.toLocaleDateString('de-DE');
  };
  const playerName = player => player?.name || squad8.find(q => q.id === player?.id)?.first || 'Unbekannt';
  const partText = (stats, category) => {
    const values = parts(stats)[category];
    const positive = successes[category](values);
    const attempts = category === 1 ? sum(values.slice(0, 3)) : sum(values);
    return `${positive}/${attempts} · ${fmt(attempts ? positive / attempts : null)}`;
  };

  function archiveRows() {
    if (!archive100.length) return '<p>Noch keine Spiele archiviert.</p>';
    return '<div class="archiveTools108"><button id="dayPdf108" type="button">Tagesverlauf-PDF für Auswahl</button><span id="dayPdfHint108" role="status">Spiele markieren, anschließend den Tagesverlauf erstellen.</span></div>' +
      '<div class="archiveImport108"><button id="archiveImportButton108" type="button">Archivspiele von anderem Gerät übernehmen</button><input id="archiveImportFile108" type="file" accept=".json,application/json" hidden><span id="archiveImportStatus108" role="status">Import ergänzt nur Spiele; Kader und aktuelles Spiel bleiben erhalten.</span></div>' +
      '<table><thead><tr><th>Auswahl</th><th>Spiel</th><th>Datum</th><th>Saison</th><th>Ergebnis</th><th>Aktion</th></tr></thead><tbody>' +
      [...archive100].sort((a,b) => new Date(b.date) - new Date(a.date)).map(game =>
        '<tr><td><input type="checkbox" data-day-game108="' + esc(game.id) + '" aria-label="' + esc(game.name) + ' für Tagesbericht auswählen" ' + (selectedForDay.has(game.id) ? 'checked' : '') + '></td>' +
        '<td>' + esc(game.name || 'Spiel ohne Namen') + '</td><td>' + day(game.date) + '</td><td>' + season100(game) + '</td>' +
        '<td>' + esc(gameScore(game)) + '<small class="archiveSets108">' + (game.sets || []).map((set, i) => `S${i+1} ${esc(set.home)}:${esc(set.away)}`).join(' · ') + '</small></td>' +
        '<td><button type="button" data-open-archive108="' + esc(game.id) + '">Analyse öffnen</button></td></tr>'
      ).join('') + '</tbody></table>';
  }

  function archiveAnalysis(game) {
    const players = game.players || [];
    const totals = totalFor(game);
    const selectedPlayer = players.find(player => player.id === selectedPlayer100) || players[0];
    const heading = '<div class="archivedHead108"><div><small>ARCHIVIERTE SPIELANALYSE · ' + day(game.date) + '</small><h2>' + esc(game.name || 'Spiel ohne Namen') + '</h2><strong>' + esc(gameScore(game)) + '</strong></div><label>Spiel<select id="archiveMatch108"><option value="current">Aktuelles Spiel</option>' + archive100.map(item => '<option value="' + esc(item.id) + '" ' + (item.id === game.id ? 'selected' : '') + '>' + esc((item.name || 'Spiel ohne Namen') + ' · ' + day(item.date)) + '</option>').join('') + '</select></label></div>';
    let body = '';
    if (tab === 'overview') {
      body = '<h3>Sätze</h3><table><thead><tr><th>Satz</th><th>Ergebnis</th><th>Wechsel</th><th>Court-Punkte</th></tr></thead><tbody>' + (game.sets || []).map((set, i) => '<tr><td>Satz ' + (i+1) + '</td><td>' + esc(set.home) + ' : ' + esc(set.away) + '</td><td>' + (set.changes || []).length + '</td><td>' + (set.court || []).length + '</td></tr>').join('') + '</tbody></table><h3>Teamaktionen · ' + sum(totals) + ' erfasste Aktionen</h3>' + details(totals) + '<h3>Spieler im Spiel</h3>' + archivedCompare(game);
    } else if (tab === 'details') {
      body = '<h3>Teamdetails</h3>' + details(totals);
    } else if (tab === 'compare') {
      body = archivedCompare(game);
    } else if (tab === 'player') {
      body = players.length ? '<label>Spieler<select id="archivePlayer108">' + players.map(player => '<option value="' + esc(player.id) + '" ' + (player.id === selectedPlayer?.id ? 'selected' : '') + '>' + esc(playerName(player)) + '</option>').join('') + '</select></label><h3>' + esc(playerName(selectedPlayer)) + ' · ' + sum(statsFor(selectedPlayer)) + ' Aktionen</h3><article class="chart">' + radar(statsFor(selectedPlayer)) + '</article>' + details(statsFor(selectedPlayer)) : '<p>Für dieses Spiel sind keine Spielerdaten gespeichert.</p>';
    } else if (tab === 'timeline') {
      body = timeline100(game);
    } else if (tab === 'rotation') {
      body = rotations100(game);
    } else if (tab === 'archive') {
      body = archiveRows();
    }
    return '<div class="analysis100 archiveAnalysis108">' + heading + body + '</div>';
  }

  archiveView100 = function() {
    return '<h3>Spielarchiv</h3><button id="save100">Aktuelles Spiel archivieren</button><button id="backup100">Datensicherung exportieren</button><button id="restore100">Sicherung wiederherstellen</button><input id="file100" type="file" accept=".json" hidden>' + archiveRows();
  };

  function archivedCompare(game) {
    const players = game.players || [];
    if (!players.length) return '<p>Für dieses Spiel sind keine Spielerdaten gespeichert.</p>';
    return '<div class="heatwrap"><table class="heat"><thead><tr><th>Spieler</th>' + g.map(([name]) => '<th>' + name + '</th>').join('') + '</tr></thead><tbody>' + players.map(player => {
      const stats = statsFor(player);
      return '<tr><th>' + esc(playerName(player)) + '</th>' + parts(stats).map((part, category) => {
        const value = rate(part, category);
        return '<td class="' + (value === null ? 'none' : value >= .8 ? 'good' : value >= .6 ? 'mid' : 'low') + '">' + fmt(value) + '<small>' + successes[category](part) + ' / ' + (category === 1 ? sum(part.slice(0,3)) : sum(part)) + '</small></td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
  }

  const previousCharts = charts;
  charts = function() {
    const archived = selectedMatch100 !== 'current' ? archive100.find(game => game.id === selectedMatch100) : null;
    if (!archived) { $('fullpdf').hidden = false; return previousCharts(); }
    if (fullReport) return previousCharts();
    $('fullpdf').hidden = true;
    $('whoLabel').hidden = true;
    $('scopeLabel119').hidden = true;
    $('matchReport').textContent = (archived.name || 'Spiel ohne Namen') + ' · ' + gameScore(archived);
    $('personReport').textContent = 'Archiviertes Spiel';
    $('summary').textContent = sum(totalFor(archived)) + ' erfasste Spieleraktionen';
    document.querySelectorAll('[data-tab]').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
    $('charts').innerHTML = archiveAnalysis(archived);
    const selectGame = event => { selectedMatch100 = event.target.value; selectedSet100 = 0; charts(); };
    if ($('archiveMatch108')) $('archiveMatch108').onchange = selectGame;
    if ($('match100')) $('match100').onchange = selectGame;
    if ($('archivePlayer108')) $('archivePlayer108').onchange = event => { selectedPlayer100 = event.target.value; charts(); };
    if ($('set100')) $('set100').onchange = event => { selectedSet100 = Number(event.target.value); charts(); };
    attachArchiveControls();
  };

  const chartsWithArchiveAnalysis = charts;
  charts = function() {
    chartsWithArchiveAnalysis();
    if (tab === 'archive') attachArchiveControls();
  };

  function showArchive(gameId) {
    if (!archive100.some(game => game.id === gameId)) return;
    selectedMatch100 = gameId;
    selectedSet100 = 0;
    tab = 'overview';
    view(true);
  }

  function attachArchiveControls() {
    for (const checkbox of document.querySelectorAll('[data-day-game108]')) checkbox.onchange = event => {
      const id = event.target.dataset.dayGame108;
      if (event.target.checked) selectedForDay.add(id); else selectedForDay.delete(id);
      const hint = $('dayPdfHint108');
      if (hint) hint.textContent = selectedForDay.size + ' Spiel' + (selectedForDay.size === 1 ? '' : 'e') + ' ausgewählt.';
    };
    for (const button of document.querySelectorAll('[data-open-archive108]')) button.onclick = () => showArchive(button.dataset.openArchive108);
    if ($('dayPdf108')) $('dayPdf108').onclick = createDayPdf;
    if ($('archiveImportButton108')) $('archiveImportButton108').onclick = () => $('archiveImportFile108').click();
    if ($('archiveImportFile108')) $('archiveImportFile108').onchange = importArchiveBackup;
  }

  async function importArchiveBackup(event) {
    const input = event.currentTarget;
    const status = $('archiveImportStatus108');
    const file = input.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      let source = Array.isArray(backup) ? backup : backup?.data?.[archiveKey100];
      if (typeof source === 'string') source = JSON.parse(source);
      if (!Array.isArray(source)) throw new Error('Archivdaten fehlen.');
      const valid = source.filter(game => game && typeof game.id === 'string' && Array.isArray(game.sets) && Array.isArray(game.players));
      if (!valid.length) throw new Error('Die Sicherung enthält keine gültigen archivierten Spiele.');
      const existing = new Set(archive100.map(game => game.id));
      const additions = valid.filter(game => !existing.has(game.id));
      if (!additions.length) {
        status.textContent = 'Diese Spiele sind bereits im Archiv. Es wurden keine Daten geändert.';
        return;
      }
      const imported = JSON.parse(JSON.stringify(additions));
      for (const game of imported) {
        for (const player of game.players || []) player.stats = clean(player.stats, game.schema);
        for (const set of game.sets || []) if (set.stats) set.stats = set.stats.map(row => clean(row, game.schema));
        game.schema = 111;
      }
      const merged = [...archive100, ...imported];
      localStorage.setItem(archiveKey100, JSON.stringify(merged));
      archive100 = merged;
      selectedForDay.clear();
      const message = additions.length + ' Spiel' + (additions.length === 1 ? '' : 'e') + ' übernommen. Vorhandene Spiele und andere lokale Daten blieben erhalten.';
      charts();
      if ($('archiveImportStatus108')) $('archiveImportStatus108').textContent = message;
    } catch (error) {
      status.textContent = 'Import nicht möglich: ' + (error.message || 'Datei konnte nicht gelesen werden.');
    } finally {
      input.value = '';
    }
  }

  function createDayPdf() {
    const games = [...selectedForDay].map(id => archive100.find(game => game.id === id)).filter(Boolean).sort((a,b) => new Date(a.date) - new Date(b.date));
    if (!games.length) {
      $('dayPdfHint108').textContent = 'Bitte zuerst mindestens ein archiviertes Spiel auswählen.';
      return;
    }
    const players = new Map();
    for (const game of games) for (const player of game.players || []) {
      if (!players.has(player.id)) players.set(player.id, {id:player.id,name:playerName(player)});
    }
    const root = document.createElement('div');
    root.className = 'dayReport108';
    const title = document.createElement('h1');
    title.textContent = 'Volleyball · Tagesverlauf';
    root.append(title);
    const subtitle = document.createElement('p');
    subtitle.textContent = `${games.length} Spiele · ${day(games[0].date)}${day(games.at(-1).date) !== day(games[0].date) ? ' bis ' + day(games.at(-1).date) : ''}`;
    root.append(subtitle);
    let index = 0;
    for (const player of players.values()) {
      const section = document.createElement('section');
      if (index++) section.className = 'pdf-break108';
      const heading = document.createElement('h2');
      heading.textContent = player.name;
      section.append(heading);
      const note = document.createElement('p');
      note.textContent = 'Verlauf über die ausgewählten Spiele · Werte als erfolgreiche Aktionen / Versuche · ' + games.filter(game => (game.players || []).some(item => item.id === player.id)).length + ' Spiele';
      section.append(note);
      const table = document.createElement('table');
      const head = document.createElement('thead');
      const header = document.createElement('tr');
      for (const label of ['Spiel / Ergebnis','Sätze','Aufschlag','Zuspiel','Angriff','Annahme','Block','Aktionen']) {
        const cell = document.createElement('th'); cell.textContent = label; header.append(cell);
      }
      head.append(header); table.append(head);
      const body = document.createElement('tbody');
      const combined = zero();
      for (const game of games) {
        const member = (game.players || []).find(item => item.id === player.id);
        if (!member) continue;
        const stats = statsFor(member);
        stats.forEach((value, i) => combined[i] += value);
        const row = document.createElement('tr');
        const values = [
          `${game.name || 'Spiel ohne Namen'} · ${day(game.date)} · ${gameScore(game)}`,
          (game.sets || []).map((set, i) => `S${i+1} ${set.home}:${set.away}`).join(' · ') || '–',
          ...[0,1,2,3,4].map(category => partText(stats, category)),
          String(sum(stats))
        ];
        for (const value of values) { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); }
        body.append(row);
      }
      const totalRow = document.createElement('tr');
      const totalCells = ['Tagesgesamt','',...[0,1,2,3,4].map(category => partText(combined, category)),String(sum(combined))];
      for (const value of totalCells) { const cell = document.createElement('th'); cell.textContent = value; totalRow.append(cell); }
      body.append(totalRow); table.append(body); section.append(table); root.append(section);
    }
    window.createVolleyballPdf({
      title:'Spieltag · Spielerberichte',
      name:'Volleyball-Tagesverlauf',
      report:'Einzelverlauf je Spieler',
      context:[`${games.length} ausgewählte Spiele`, `${players.size} Spieler`],
      chartNodes:[root]
    });
  }

  const archiveStyles = document.createElement('style');
  archiveStyles.textContent = '.archiveTools108,.archiveImport108{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0}.archiveTools108 [role=status],.archiveImport108 [role=status]{font-size:12px;color:var(--muted9)}.archiveSets108{display:block;color:var(--muted9);font-size:11px;margin-top:4px}.archiveAnalysis108{display:grid;gap:10px}.archiveAnalysis108 table{min-width:0;table-layout:auto}.archivedHead108{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;padding:14px;border:1px solid var(--edge9);border-radius:14px;background:var(--soft9)}.archivedHead108 small{color:var(--muted9);letter-spacing:.08em;font-size:10px}.archivedHead108 h2{margin:4px 0}.archivedHead108 strong{font-size:24px;color:var(--green9)}.archivedHead108 label{display:grid;gap:4px}.dayReport108{font-family:Arial,sans-serif;color:#183b2c}.dayReport108 table{width:100%;min-width:0;table-layout:fixed;border-collapse:collapse;font-size:10px}.dayReport108 th,.dayReport108 td{min-width:0;padding:5px;border:1px solid #d5e0d7;overflow-wrap:anywhere;text-align:left}.dayReport108 th:first-child,.dayReport108 td:first-child{width:25%;position:static}.dayReport108 tr>*:nth-child(2){width:15%}.dayReport108 tr>*:last-child{width:7%;text-align:center}.pdf-break108{break-before:page}';
  document.head.append(archiveStyles);

  attachArchiveControls();
})();

(() => {
  'use strict';
  const display = document.getElementById('d');
  const start = document.getElementById('start');
  const reset = document.getElementById('reset');
  const lap = document.getElementById('cc-lap');
  const download = document.getElementById('cc-lap-export');
  const rows = document.getElementById('cc-lap-rows');
  const status = document.getElementById('cc-lap-status');
  const table = document.getElementById('cc-lap-table');
  const originalLabel = start.textContent;
  let running = false, begun = 0, accumulated = 0, frame = 0;
  let laps = [];
  const elapsed = () => accumulated + (running ? performance.now() - begun : 0);
  const format = (ms) => {
    const n = Math.max(0, Math.floor(ms));
    return [Math.floor(n/3600000), Math.floor(n/60000)%60, Math.floor(n/1000)%60].map(v=>String(v).padStart(2,'0')).join(':') + '.' + String(n%1000).padStart(3,'0');
  };
  function update() {
    display.textContent = format(elapsed());
    if (running) frame = requestAnimationFrame(update);
  }
  function controls() {
    start.textContent = running ? start.dataset.pause : accumulated > 0 ? start.dataset.resume : originalLabel;
    lap.disabled = !running || laps.length >= 200;
    download.disabled = laps.length === 0;
    table.hidden = laps.length === 0;
    status.textContent = laps.length >= 200 ? status.dataset.limit : laps.length ? status.dataset.count.replace('{n}', String(laps.length)) : status.dataset.empty;
    document.querySelector('.seo-head h1')?.classList.toggle('is-running', running);
  }
  start.addEventListener('click', () => {
    if (running) {
      accumulated = elapsed();
      running = false;
      cancelAnimationFrame(frame);
    } else {
      begun = performance.now();
      running = true;
    }
    update();
    controls();
  });
  reset.addEventListener('click', () => {
    if (laps.length && !window.confirm(reset.dataset.confirm)) return;
    running = false;
    cancelAnimationFrame(frame);
    accumulated = 0; laps = [];
    rows.replaceChildren();
    update(); controls();
  });
  lap.addEventListener('click', () => {
    if (!running || laps.length >= 200) return;
    const total = Math.floor(elapsed());
    const split = total - (laps.length ? laps[laps.length-1].total : 0);
    laps.push({ total, split });
    const row = document.createElement('tr');
    [String(laps.length), format(split), format(total)].forEach(value => {
      const cell = document.createElement('td');
      cell.textContent = value;
      row.append(cell);
    });
    rows.append(row); controls();
  });
  download.addEventListener('click', () => {
    if (!laps.length) return;
    const csv = ['lap,split_ms,elapsed_ms', ...laps.map((v,i)=>[i+1,v.split,v.total].join(','))].join('\r\n')+'\r\n';
    const url = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    const a = document.createElement('a');
    a.href = url; a.download = 'cclock-stopwatch-laps.csv';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  update(); controls();
})();

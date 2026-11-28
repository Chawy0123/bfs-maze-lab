const mapSelect = document.querySelector('#map');
const startSelect = document.querySelector('#start');
const results = document.querySelector('#results');

starts.forEach(([r, c], i) => startSelect.add(new Option(`起點 ${i + 1}（${r}, ${c}）`, i)));
startSelect.value = '5';

function draw(boardId, grid, start, result) {
  const order = new Map(result.order.map((cell, i) => [String(cell), i + 1]));
  const path = new Set(result.path.map(String));
  const cells = [];
  grid.forEach((row, r) => [...row].forEach((tile, c) => {
    const key = String([r, c]);
    const cell = document.createElement('span');
    const step = order.get(key);
    const marker = key === String(start) ? 'S' : key === String(goal) ? 'E' : '';
    cell.className = 'cell';
    if (tile === '#') cell.classList.add('wall');
    else if (path.has(key)) cell.classList.add('path');
    else if (step) cell.classList.add('seen');
    if (marker) cell.classList.add(marker === 'S' ? 'start' : 'goal');
    cell.textContent = marker ? marker + (step || '') : (step || '');
    cell.title = `(${r}, ${c}) ${marker ? marker + ' ' : ''}${tile === '#' ? '牆' : step ? '走訪第 ' + step + ' 格' : '未走訪'}`;
    cells.push(cell);
  }));
  document.querySelector('#' + boardId).replaceChildren(...cells);
  document.querySelector('#' + boardId + '-stat').textContent =
    (result.steps < 0 ? '無解' : result.steps + ' 步') + '／' + result.order.length + ' 格';
}

function render() {
  const grid = maps[Number(mapSelect.value)];
  const selected = Number(startSelect.value);
  const rows = starts.map((start, i) => {
    const bfs = search(grid, start, goal, 'BFS');
    const dfs = search(grid, start, goal, 'DFS');
    const row = document.createElement('tr');
    row.classList.toggle('selected', i === selected);
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = `起點 ${i + 1}（${start.join(', ')}）`;
    row.append(heading);
    for (const value of [bfs.steps, bfs.order.length, dfs.steps, dfs.order.length]) {
      const cell = document.createElement('td');
      cell.textContent = value < 0 ? '無解（−1）' : value;
      row.append(cell);
    }
    if (i === selected) {
      draw('bfs', grid, start, bfs);
      draw('dfs', grid, start, dfs);
    }
    return row;
  });
  results.replaceChildren(...rows);
  document.querySelector('#status').textContent =
    `${mapSelect.selectedOptions[0].text}已完成六組測試，圖中顯示起點 ${selected + 1}。`;
}

mapSelect.addEventListener('change', render);
startSelect.addEventListener('change', render);
document.querySelector('#run').addEventListener('click', render);
render();

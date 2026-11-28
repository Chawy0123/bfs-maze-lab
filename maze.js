const original = ['..#.......', '.#.###.##.', '.#.....#..', '.####.##.#', '........#E'];
const outlet = original.with(3, '.####.##..');
const maps = [original, outlet, outlet.with(3, '.####.#...')];
const starts = [[0,0], [0,3], [1,0], [2,2], [2,5], [4,7]];
const goal = [4,9];
const directions = [[-1,0], [1,0], [0,-1], [0,1]];

function search(grid, start, end, mode) {
  const width = grid[0].length;
  const index = ([r, c]) => r * width + c;
  const point = id => [Math.floor(id / width), id % width];
  const source = index(start);
  const target = index(end);
  const frontier = [source];
  const parent = new Map([[source, null]]);
  const order = [];
  let front = 0;
  while (front < frontier.length) {
    const current = mode === 'BFS' ? frontier[front++] : frontier.pop();
    const [r, c] = point(current);
    order.push([r, c]);
    if (current === target) {
      const path = [];
      for (let cell = target; cell !== null; cell = parent.get(cell)) path.push(point(cell));
      path.reverse();
      return { steps: path.length - 1, path, order };
    }
    for (const [dr, dc] of directions) {
      const next = [r + dr, c + dc];
      const tile = grid[next[0]]?.[next[1]];
      if (tile === undefined || tile === '#') continue;
      const id = index(next);
      if (parent.has(id)) continue;
      parent.set(id, current);
      frontier.push(id);
    }
  }
  return { steps: -1, path: [], order };
}

if (typeof module !== 'undefined') module.exports = { maps, starts, goal, search };

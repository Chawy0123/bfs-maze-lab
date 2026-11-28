const assert = require('node:assert/strict');
const { maps, starts, goal, search } = require('./maze.js');
const expected = [
  [[-1,32,-1,32],[-1,32,-1,32],[-1,32,-1,32],[-1,32,-1,32],[-1,32,-1,32],[-1,32,-1,32]],
  [[21,33,21,27],[10,25,10,13],[20,33,20,25],[13,31,13,16],[10,31,10,13],[14,33,14,27]],
  [[15,30,15,17],[10,25,10,34],[14,30,14,15],[11,31,13,30],[8,31,10,27],[4,11,14,27]]
];
for (const [m, map] of maps.entries()) {
  for (const [s, start] of starts.entries()) {
    const results = ['BFS', 'DFS'].map(mode => {
      const result = search(map, start, goal, mode);
      assert.equal(new Set(result.order.map(String)).size, result.order.length);
      if (result.steps < 0) assert.deepEqual(result.path, []);
      else {
        assert.equal(result.path.length - 1, result.steps);
        assert.deepEqual(result.path[0], start);
        assert.deepEqual(result.path.at(-1), goal);
        for (const [i, [r, c]] of result.path.entries()) {
          assert.notEqual(map[r][c], '#');
          if (i) {
            const [pr, pc] = result.path[i - 1];
            assert.equal(Math.abs(r - pr) + Math.abs(c - pc), 1);
          }
        }
      }
      return [result.steps, result.order.length];
    });
    assert.deepEqual(results.flat(), expected[m][s]);
  }
}
assert.equal(search(maps[0], goal, goal, 'BFS').steps, 0);

#include <algorithm>
#include <array>
#include <deque>
#include <iostream>
#include <string>
#include <utility>
#include <vector>

using Cell = std::pair<int, int>;
using Grid = std::array<std::string, 5>;

struct Result {
    int steps;
    std::vector<Cell> path;
    std::vector<Cell> order;
};

Result search(const Grid& grid, Cell start, Cell goal, bool bfs) {
    constexpr Cell missing{-1, -1};
    constexpr std::array<Cell, 4> directions{{{-1,0}, {1,0}, {0,-1}, {0,1}}};
    std::array<std::array<Cell, 10>, 5> parent;
    for (auto& row : parent) row.fill(missing);
    parent[start.first][start.second] = start;
    std::deque<Cell> frontier{start};
    Result result{-1, {}, {}};

    while (!frontier.empty()) {
        const Cell current = bfs ? frontier.front() : frontier.back();
        if (bfs) frontier.pop_front();
        else frontier.pop_back();
        result.order.push_back(current);
        if (current == goal) {
            for (Cell p = goal; p != start; p = parent[p.first][p.second]) {
                result.path.push_back(p);
            }
            result.path.push_back(start);
            std::reverse(result.path.begin(), result.path.end());
            result.steps = static_cast<int>(result.path.size()) - 1;
            return result;
        }

        for (auto [dr, dc] : directions) {
            const auto [r, c] = current;
            const int nr = r + dr, nc = c + dc;
            if (nr < 0 || nr >= 5 || nc < 0 || nc >= 10) continue;
            if (grid[nr][nc] == '#' || parent[nr][nc] != missing) continue;
            parent[nr][nc] = current;
            frontier.emplace_back(nr, nc);
        }
    }

    return result;
}

int main() {
    const Grid original{"..#.......", ".#.###.##.", ".#.....#..", ".####.##.#", "........#E"};
    Grid outlet = original;
    outlet[3][9] = '.';
    Grid shortcut = outlet;
    shortcut[3][7] = '.';
    const std::array<Cell, 6> starts{{{0,0}, {0,3}, {1,0}, {2,2}, {2,5}, {4,7}}};
    const Cell goal{4,9};
    int map = 0;
    std::cout << "map,start,bfs_steps,bfs_visited,dfs_steps,dfs_visited\n";
    for (const Grid& grid : {original, outlet, shortcut}) {
        ++map;
        int startNumber = 0;
        for (Cell start : starts) {
            const Result bfs = search(grid, start, goal, true);
            const Result dfs = search(grid, start, goal, false);
            std::cout << map << ',' << ++startNumber << ',' << bfs.steps << ','
                      << bfs.order.size() << ',' << dfs.steps << ',' << dfs.order.size() << '\n';
        }
    }
}

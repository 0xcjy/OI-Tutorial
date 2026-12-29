#include <algorithm>
#include <iostream>
#include <utility>
#include <vector>

constexpr int MAXN = 200005;
constexpr int LOG = 20;
constexpr int INF = 1000000000;

struct Edge {
  int to;
  int next;
};

int n, q, edge_count;
int head[MAXN], centroid_parent[MAXN], subtree_size[MAXN];
int ancestor[LOG][MAXN], distance_to_ancestor[LOG][MAXN];
bool removed[MAXN];
int best[MAXN];
Edge edges[2 * MAXN];

void add_edge(int u, int v) {
  edges[++edge_count] = {v, head[u]};
  head[u] = edge_count;
}

int find_centroid(int start) {
  std::vector<int> order;
  order.push_back(start);
  centroid_parent[start] = 0;
  for (int i = 0; i < static_cast<int>(order.size()); ++i) {
    int u = order[i];
    for (int e = head[u]; e; e = edges[e].next) {
      int v = edges[e].to;
      if (removed[v] || v == centroid_parent[u]) continue;
      centroid_parent[v] = u;
      order.push_back(v);
    }
  }
  for (auto it = order.rbegin(); it != order.rend(); ++it) {
    int u = *it;
    subtree_size[u] = 1;
    for (int e = head[u]; e; e = edges[e].next) {
      int v = edges[e].to;
      if (removed[v] || centroid_parent[v] != u) continue;
      subtree_size[u] += subtree_size[v];
    }
  }
  int total = static_cast<int>(order.size());
  for (int u : order) {
    int largest = total - subtree_size[u];
    for (int e = head[u]; e; e = edges[e].next) {
      int v = edges[e].to;
      if (removed[v] || centroid_parent[v] != u) continue;
      largest = std::max(largest, subtree_size[v]);
    }
    if (largest * 2 <= total) return u;
  }
  return start;
}

void record_distances(int start, int parent, int centroid, int level) {
  std::vector<std::pair<int, int>> stack{{start, parent}};
  std::vector<int> distances{1};
  while (!stack.empty()) {
    std::pair<int, int> item = stack.back();
    int u = item.first, p = item.second;
    int distance = distances.back();
    stack.pop_back();
    distances.pop_back();
    ancestor[level][u] = centroid;
    distance_to_ancestor[level][u] = distance;
    for (int e = head[u]; e; e = edges[e].next) {
      int v = edges[e].to;
      if (removed[v] || v == p) continue;
      stack.push_back({v, u});
      distances.push_back(distance + 1);
    }
  }
}

void build(int start, int parent, int level) {
  int centroid = find_centroid(start);
  ancestor[level][centroid] = centroid;
  distance_to_ancestor[level][centroid] = 0;
  if (parent != 0) centroid_parent[centroid] = parent;
  removed[centroid] = true;

  for (int e = head[centroid]; e; e = edges[e].next) {
    int v = edges[e].to;
    if (!removed[v]) record_distances(v, centroid, centroid, level);
  }
  for (int e = head[centroid]; e; e = edges[e].next) {
    int v = edges[e].to;
    if (!removed[v]) build(v, centroid, level + 1);
  }
}

void update(int x) {
  for (int level = 0; level < LOG; ++level) {
    if (ancestor[level][x] == 0) break;
    int centroid = ancestor[level][x];
    best[centroid] = std::min(best[centroid], distance_to_ancestor[level][x]);
  }
}

int query(int x) {
  int answer = INF;
  for (int level = 0; level < LOG; ++level) {
    if (ancestor[level][x] == 0) break;
    int centroid = ancestor[level][x];
    answer = std::min(answer, best[centroid] + distance_to_ancestor[level][x]);
  }
  return answer == INF ? -1 : answer;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);

  std::cin >> n >> q;
  for (int i = 1; i < n; ++i) {
    int u, v;
    std::cin >> u >> v;
    add_edge(u, v);
    add_edge(v, u);
  }
  std::fill(best, best + n + 1, INF);
  build(1, 0, 0);
  while (q--) {
    char operation;
    int x;
    std::cin >> operation >> x;
    if (operation == 'M') update(x);
    else if (operation == 'Q') std::cout << query(x) << '\n';
  }
  return 0;
}

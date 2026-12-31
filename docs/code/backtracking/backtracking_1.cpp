#include<bits/stdc++.h>
using namespace std;

constexpr int N = 10;
int n, a[N];
bool used[N];

void dfs(int dep) {
  if (dep > n) {
    for (int i = 1; i <= n; ++i) cout << setw(5) << a[i];
    cout << '\n';
    return;
  }
  for (int x = 1; x <= n; ++x) {
    if (used[x]) continue;
    a[dep] = x;
    used[x] = true;
    dfs(dep + 1);
    used[x] = false;
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  dfs(1);
  return 0;
}

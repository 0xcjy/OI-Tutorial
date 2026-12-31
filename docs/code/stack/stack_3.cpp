#include<bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  cin >> n >> m;
  queue<int> q;
  for (int i = 1; i <= n; ++i) q.push(i);
  for (int i = 0; i < n; ++i) {
    int k = (m - 1) % static_cast<int>(q.size());
    for (int j = 0; j < k; ++j) {
      int x = q.front();
      q.pop();
      q.push(x);
    }
    if (i > 0) cout << ' ';
    cout << q.front();
    q.pop();
  }
  cout << '\n';
  return 0;
}

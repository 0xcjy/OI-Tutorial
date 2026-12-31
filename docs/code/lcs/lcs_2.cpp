#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005;
int n, pos[N], t[N], len;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) {
    int x;
    cin >> x;
    pos[x] = i;
  }
  for (int i = 1; i <= n; ++i) {
    int x;
    cin >> x;
    int k = lower_bound(t + 1, t + len + 1, pos[x]) - t;
    t[k] = pos[x];
    if (k > len) len = k;
  }
  cout << len << '\n';
  return 0;
}

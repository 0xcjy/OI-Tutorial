#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int V = 10005;
constexpr ll LIM = 2147483648LL;
ll f[V];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, c;
  cin >> n >> c;
  f[0] = 1;
  for (int i = 1; i <= n; ++i) {
    int w;
    cin >> w;
    for (int j = c; j >= w; --j) {
      f[j] = min(LIM, f[j] + f[j - w]);
    }
  }
  cout << f[c] << '\n';
  return 0;
}

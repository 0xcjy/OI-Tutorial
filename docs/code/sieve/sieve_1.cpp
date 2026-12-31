#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000005;
bool vis[N];

int main() {
  int n;
  cin >> n;
  for (int i = 2; i <= n / i; ++i) {
    if (vis[i]) continue;
    for (int j = i * i; j <= n; j += i) vis[j] = true;
  }
  int cnt = 0;
  for (int i = 2; i <= n; ++i) {
    if (!vis[i]) ++cnt;
  }
  cout << cnt << '\n';
  return 0;
}

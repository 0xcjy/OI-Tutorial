#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 200005;
int q[N];
ll f[N];
bool ok[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, l, r;
  cin >> n >> l >> r;
  ok[0] = true;
  f[0] = 0;
  int head = 0, tail = 0;
  for (int i = 1; i <= n; ++i) {
    ll a;
    cin >> a;
    while (head < tail && q[head] < i - r) ++head;
    int j = i - l;
    if (j >= 0 && ok[j]) {
      while (head < tail && f[q[tail - 1]] <= f[j]) --tail;
      q[tail++] = j;
    }
    if (head < tail) {
      ok[i] = true;
      f[i] = f[q[head]] + a;
    }
  }
  if (ok[n]) {
    cout << f[n] << '\n';
  } else {
    cout << "Impossible\n";
  }
  return 0;
}

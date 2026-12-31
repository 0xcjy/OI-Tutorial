#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 500005;
ll s[N];
int q[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m, head = 0, tail = 1;
  cin >> n >> m;
  ll ans = numeric_limits<ll>::lowest();
  for (int i = 1; i <= n; ++i) {
    int x;
    cin >> x;
    s[i] = s[i - 1] + x;
    while (q[head] < i - m) ++head;
    ans = max(ans, s[i] - s[q[head]]);
    while (head < tail && s[q[tail - 1]] >= s[i]) --tail;
    q[tail++] = i;
  }
  cout << ans << '\n';
  return 0;
}

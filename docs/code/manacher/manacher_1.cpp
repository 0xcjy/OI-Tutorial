#include<bits/stdc++.h>
using namespace std;
using ll = long long;

constexpr int N = 1000005;
int n, odd[N], even[N];
string s;

void manacher() {
  int l = 0, r = -1;
  for (int i = 0; i < n; ++i) {
    int k = 1;
    if (i <= r) k = min(odd[l + r - i], r - i + 1);
    while (i - k >= 0 && i + k < n && s[i - k] == s[i + k]) ++k;
    odd[i] = k;
    if (i + k - 1 > r) {
      l = i - k + 1;
      r = i + k - 1;
    }
  }
  l = 0;
  r = -1;
  for (int i = 0; i < n; ++i) {
    int k = 0;
    if (i <= r) k = min(even[l + r - i + 1], r - i + 1);
    while (i - k - 1 >= 0 && i + k < n && s[i - k - 1] == s[i + k]) {
      ++k;
    }
    even[i] = k;
    if (k > 0 && i + k - 1 > r) {
      l = i - k;
      r = i + k - 1;
    }
  }
}

bool check(int a, int b) {
  int len = b - a + 1, i = a + len / 2;
  if (len % 2 == 1) return odd[i] >= len / 2 + 1;
  return even[i] >= len / 2;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> s >> q;
  n = static_cast<int>(s.size());
  manacher();
  int ans = 0;
  ll cnt = 0;
  for (int i = 0; i < n; ++i) {
    ans = max(ans, 2 * odd[i] - 1);
    ans = max(ans, 2 * even[i]);
    cnt += odd[i] + even[i];
  }
  cout << ans << ' ' << cnt << '\n';
  while (q--) {
    int a, b;
    cin >> a >> b;
    cout << (check(a, b) ? "Yes" : "No") << '\n';
  }
  return 0;
}

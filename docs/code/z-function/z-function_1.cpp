#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000005;
int z[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  string s;
  cin >> s;
  int n = static_cast<int>(s.size());
  z[0] = n;
  for (int i = 1, l = 0, r = 0; i < n; ++i) {
    if (i < r) z[i] = min(z[i - l], r - i);
    while (i + z[i] < n && s[z[i]] == s[i + z[i]]) ++z[i];
    if (i + z[i] > r) {
      l = i;
      r = i + z[i];
    }
  }
  for (int i = 0; i < n; ++i) {
    if (i) cout << ' ';
    cout << z[i];
  }
  cout << '\n';
  return 0;
}

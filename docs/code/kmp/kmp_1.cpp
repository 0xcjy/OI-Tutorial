#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000005;
int pi[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  string s, p;
  cin >> s >> p;
  int n = static_cast<int>(s.size()), m = static_cast<int>(p.size());
  for (int i = 1, j = 0; i < m; ++i) {
    while (j && p[i] != p[j]) j = pi[j - 1];
    if (p[i] == p[j]) ++j;
    pi[i] = j;
  }
  for (int i = 0, j = 0; i < n; ++i) {
    while (j && s[i] != p[j]) j = pi[j - 1];
    if (s[i] == p[j]) ++j;
    if (j == m) {
      cout << i - m + 2 << '\n';
      j = pi[m - 1];
    }
  }
  for (int i = 0; i < m; ++i) {
    if (i) cout << ' ';
    cout << pi[i];
  }
  cout << '\n';
  return 0;
}

#include<bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  ll seq = 0, pairs = 0;
  int halves = 0;
  for (int i = 1; i <= n; ++i) ++seq;
  for (int i = 1; i <= n; ++i) ++seq;
  for (int i = 1; i <= n; ++i) {
    for (int j = i + 1; j <= n; ++j) ++pairs;
  }
  for (int k = n; k > 0; k /= 2) ++halves;
  cout << seq << ' ' << pairs << ' ' << halves << '\n';
}

#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000001;
int nxt[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> q;
  while (q--) {
    int op, x;
    cin >> op >> x;
    if (op == 1) {
      int y;
      cin >> y;
      nxt[y] = nxt[x];
      nxt[x] = y;
    } else if (op == 2) {
      cout << nxt[x] << '\n';
    } else if (nxt[x] != 0) {
      nxt[x] = nxt[nxt[x]];
    }
  }
}

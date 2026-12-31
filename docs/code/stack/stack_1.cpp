#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005;
int a[N], b[N];
int t, l, r;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> q;
  for (int i = 0; i < q; ++i) {
    char ds, op;
    cin >> ds >> op;
    if (op == 'I') {
      int x;
      cin >> x;
      if (ds == 'S') {
        a[t++] = x;
      } else {
        b[r++] = x;
      }
    } else if (ds == 'S') {
      if (t == 0) {
        cout << "EMPTY\n";
      } else {
        cout << a[t - 1] << '\n';
        if (op == 'O') --t;
      }
    } else {
      if (l == r) {
        cout << "EMPTY\n";
      } else {
        cout << b[l] << '\n';
        if (op == 'O') ++l;
      }
    }
  }
  return 0;
}

#include<bits/stdc++.h>
using namespace std;
using ull = unsigned long long;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  ull x;
  long q;
  cin >> x >> q;
  for (long i = 0; i < q; ++i) {
    int op, k;
    cin >> op >> k;
    ull m = 1ULL << k;
    if (op == 1) {
      x |= m;
    } else if (op == 2) {
      x &= ~m;
    } else if (op == 3) {
      x ^= m;
    } else {
      cout << ((x & m) != 0) << '\n';
    }
  }
  cout << x << '\n';
}

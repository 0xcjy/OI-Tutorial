#include<bits/stdc++.h>
using namespace std;

constexpr int N = 100005;
int cap, a[N], l, len;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> cap >> q;
  for (int i = 0; i < q; ++i) {
    string op;
    cin >> op;
    if (op == "PF" || op == "PB") {
      int x;
      cin >> x;
      if (len == cap) {
        cout << "FULL\n";
        continue;
      }
      if (op == "PF") {
        l = (l + cap - 1) % cap;
        a[l] = x;
      } else {
        a[(l + len) % cap] = x;
      }
      ++len;
    } else {
      if (len == 0) {
        cout << "EMPTY\n";
        continue;
      }
      int r = (l + len - 1) % cap;
      cout << (op == "F" || op == "DF" ? a[l] : a[r]) << '\n';
      if (op == "DF") {
        l = (l + 1) % cap;
        --len;
      } else if (op == "DB") {
        --len;
      }
    }
  }
  return 0;
}

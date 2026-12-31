#include<bits/stdc++.h>
using namespace std;

constexpr int N = 200005;
int n, a[N];

void up(int i) {
  while (i > 1 && a[i] < a[i / 2]) {
    swap(a[i], a[i / 2]);
    i /= 2;
  }
}

void down(int i) {
  while (2 * i <= n) {
    int j = 2 * i;
    if (j + 1 <= n && a[j + 1] < a[j]) ++j;
    if (a[i] <= a[j]) break;
    swap(a[i], a[j]);
    i = j;
  }
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int q;
  cin >> n >> q;
  for (int i = 1; i <= n; ++i) cin >> a[i];
  for (int i = n / 2; i >= 1; --i) down(i);
  for (int i = 0; i < q; ++i) {
    int op;
    cin >> op;
    if (op == 1) {
      int x;
      cin >> x;
      a[++n] = x;
      up(n);
    } else if (n == 0) {
      cout << "EMPTY\n";
    } else if (op == 2) {
      cout << a[1] << '\n';
    } else {
      a[1] = a[n];
      --n;
      if (n > 0) down(1);
    }
  }
  return 0;
}

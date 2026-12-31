#include<bits/stdc++.h>
using namespace std;
using ull = unsigned long long;

constexpr int W = 64;
ull basis[W];
ull ord[W];
int r;

void insert(ull x) {
  for (int b = W - 1; b >= 0; --b) {
    if (((x >> b) & 1ULL) == 0) continue;
    if (basis[b] == 0) {
      basis[b] = x;
      ++r;
      return;
    }
    x ^= basis[b];
  }
}

ull getmax() {
  ull ans = 0;
  for (int b = W - 1; b >= 0; --b) {
    if ((ans ^ basis[b]) > ans) ans ^= basis[b];
  }
  return ans;
}

bool has(ull x) {
  for (int b = W - 1; b >= 0; --b) {
    if (((x >> b) & 1ULL) == 0) continue;
    if (basis[b] == 0) return false;
    x ^= basis[b];
  }
  return true;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, q;
  cin >> n >> q;
  for (int i = 0; i < n; ++i) {
    ull x;
    cin >> x;
    insert(x);
  }
  for (int b = W - 1; b >= 0; --b) {
    if (basis[b] == 0) continue;
    for (int j = b - 1; j >= 0; --j) {
      if ((basis[b] >> j) & 1ULL) basis[b] ^= basis[j];
    }
  }
  int z = 0;
  for (int b = 0; b < W; ++b) {
    if (basis[b] != 0) ord[z++] = basis[b];
  }
  while (q--) {
    string op;
    cin >> op;
    if (op == "MAX") {
      cout << getmax() << '\n';
    } else if (op == "HAS") {
      ull x;
      cin >> x;
      cout << (has(x) ? "YES\n" : "NO\n");
    } else {
      ull k;
      cin >> k;
      if (r < 64 && k >= (1ULL << r)) {
        cout << "NONE\n";
        continue;
      }
      ull ans = 0;
      for (int i = 0; i < r; ++i) {
        if ((k >> i) & 1ULL) ans ^= ord[i];
      }
      cout << ans << '\n';
    }
  }
}

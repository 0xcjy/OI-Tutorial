#include<bits/stdc++.h>
using namespace std;

constexpr long N = 100005;
long a[N], b[N];

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  long n;
  cin >> n;
  for (long i = 0; i < n; ++i) {
    cin >> a[i];
    b[i] = a[i];
  }
  sort(b, b + n);
  long m = unique(b, b + n) - b;
  for (long i = 0; i < n; ++i) {
    long k = lower_bound(b, b + m, a[i]) - b;
    cout << k << (i + 1 == n ? '\n' : ' ');
  }
}

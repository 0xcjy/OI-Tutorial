#include<bits/stdc++.h>
using namespace std;

constexpr int N = 1000005;
struct Event {
  int l, r;
};
Event a[N];
int n;

bool cmp(const Event &x, const Event &y) {
  return x.r < y.r;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  cin >> n;
  for (int i = 1; i <= n; ++i) cin >> a[i].l >> a[i].r;
  sort(a + 1, a + n + 1, cmp);
  int last = 0, ans = 0;
  for (int i = 1; i <= n; ++i) {
    if (a[i].l >= last) {
      last = a[i].r;
      ++ans;
    }
  }
  cout << ans << '\n';
  return 0;
}

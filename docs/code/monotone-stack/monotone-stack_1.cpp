#include<bits/stdc++.h>
using namespace std;

constexpr int N = 3000005;
int a[N], st[N], ans[N], top;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  for (int i = 1; i <= n; ++i) {
    cin >> a[i];
    while (top > 0 && a[st[top]] < a[i]) ans[st[top--]] = i;
    st[++top] = i;
  }
  for (int i = 1; i <= n; ++i) {
    cout << ans[i] << (i == n ? '\n' : ' ');
  }
  return 0;
}

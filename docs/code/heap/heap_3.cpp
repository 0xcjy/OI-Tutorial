#include<bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  priority_queue<int> lo;
  priority_queue<int, vector<int>, greater<int>> hi;
  for (int i = 1; i <= n; ++i) {
    int x;
    cin >> x;
    if (lo.empty() || x <= lo.top()) {
      lo.push(x);
    } else {
      hi.push(x);
    }
    if (lo.size() > hi.size() + 1) {
      hi.push(lo.top());
      lo.pop();
    } else if (hi.size() > lo.size()) {
      lo.push(hi.top());
      hi.pop();
    }
    if (i % 2 == 1) cout << lo.top() << '\n';
  }
  return 0;
}

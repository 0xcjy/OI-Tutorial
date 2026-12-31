#include<bits/stdc++.h>
using namespace std;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  string s;
  int q;
  cin >> s >> q;
  deque<char> d(s.begin(), s.end());
  bool rev = false;
  for (int i = 0; i < q; ++i) {
    int t;
    cin >> t;
    if (t == 1) {
      rev = !rev;
    } else {
      int f;
      char c;
      cin >> f >> c;
      if ((f == 1) != rev) {
        d.push_front(c);
      } else {
        d.push_back(c);
      }
    }
  }
  if (rev) {
    for (auto it = d.rbegin(); it != d.rend(); ++it) cout << *it;
  } else {
    for (char c : d) cout << c;
  }
  cout << '\n';
  return 0;
}

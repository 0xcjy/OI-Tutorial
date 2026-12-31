#include<bits/stdc++.h>
using namespace std;

void print(const string &s, int lim) {
  int w = 0, l = 0;
  for (char c : s) {
    if (c == 'W') {
      ++w;
    } else {
      ++l;
    }
    if ((w >= lim || l >= lim) && abs(w - l) >= 2) {
      cout << w << ':' << l << '\n';
      w = 0;
      l = 0;
    }
  }
  cout << w << ':' << l << '\n';
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  string s;
  char c;
  while (cin >> c && c != 'E') s += c;
  print(s, 11);
  cout << '\n';
  print(s, 21);
}

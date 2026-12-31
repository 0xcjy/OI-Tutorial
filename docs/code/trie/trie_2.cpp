#include<bits/stdc++.h>
using namespace std;

constexpr int N = 500002;
int ch[N][26], tot = 1;
bool fin[N], seen[N];

void add(const string &s) {
  int u = 1;
  for (char c : s) {
    int k = c - 'a';
    if (ch[u][k] == 0) ch[u][k] = ++tot;
    u = ch[u][k];
  }
  fin[u] = true;
}

int find(const string &s) {
  int u = 1;
  for (char c : s) {
    u = ch[u][c - 'a'];
    if (u == 0) return 0;
  }
  return u;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n, m;
  string s;
  cin >> n;
  while (n--) {
    cin >> s;
    add(s);
  }
  cin >> m;
  while (m--) {
    cin >> s;
    int u = find(s);
    if (!fin[u]) {
      cout << "WRONG\n";
    } else if (seen[u]) {
      cout << "REPEAT\n";
    } else {
      cout << "OK\n";
      seen[u] = true;
    }
  }
}

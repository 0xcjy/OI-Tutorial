#include<bits/stdc++.h>
using namespace std;
using ll = long long;

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  string s;
  cin >> s;
  stack<ll> st;
  ll x = 0;
  for (char c : s) {
    if (c == '@') break;
    if (c >= '0' && c <= '9') {
      x = x * 10 + (c - '0');
    } else if (c == '.') {
      st.push(x);
      x = 0;
    } else {
      ll b = st.top();
      st.pop();
      ll a = st.top();
      st.pop();
      if (c == '+') {
        st.push(a + b);
      } else if (c == '-') {
        st.push(a - b);
      } else if (c == '*') {
        st.push(a * b);
      } else {
        st.push(a / b);
      }
    }
  }
  cout << st.top() << '\n';
  return 0;
}

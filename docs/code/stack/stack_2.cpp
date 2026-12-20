#include <iostream>
#include <stack>
#include <string>

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  std::string s;
  if (!(std::cin >> s)) return 0;
  std::stack<long long> st;
  long long x = 0;
  for (char c : s) {
    if (c == '@') break;
    if (c >= '0' && c <= '9') {
      x = x * 10 + (c - '0');
    } else if (c == '.') {
      st.push(x);
      x = 0;
    } else {
      long long b = st.top();
      st.pop();
      long long a = st.top();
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
  std::cout << st.top() << '\n';
  return 0;
}

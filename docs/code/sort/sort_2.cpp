#include<bits/stdc++.h>
using namespace std;

constexpr int N = 305;
struct Stu {
  int id, sum, ch;
};
Stu a[N];

bool cmp(const Stu& x, const Stu& y) {
  if (x.sum != y.sum) return x.sum > y.sum;
  if (x.ch != y.ch) return x.ch > y.ch;
  return x.id < y.id;
}

int main() {
  ios::sync_with_stdio(false);
  cin.tie(nullptr);
  int n;
  cin >> n;
  for (int i = 0; i < n; ++i) {
    int ch, ma, en;
    cin >> ch >> ma >> en;
    a[i] = Stu{i + 1, ch + ma + en, ch};
  }
  sort(a, a + n, cmp);
  for (int i = 0; i < 5; ++i) {
    cout << a[i].id << ' ' << a[i].sum << '\n';
  }
}

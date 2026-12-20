#include <algorithm>
#include <iostream>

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
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int n;
  if (!(std::cin >> n)) return 0;
  for (int i = 0; i < n; ++i) {
    int ch, ma, en;
    std::cin >> ch >> ma >> en;
    a[i] = Stu{i + 1, ch + ma + en, ch};
  }
  std::sort(a, a + n, cmp);
  for (int i = 0; i < 5; ++i) {
    std::cout << a[i].id << ' ' << a[i].sum << '\n';
  }
}

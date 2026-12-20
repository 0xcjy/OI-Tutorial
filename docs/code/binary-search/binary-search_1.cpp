#include <iostream>

constexpr int N = 100005;
int n, a[N];

int query(int x) {
  int l = 1, r = n;
  while (l <= r) {  // 两端都是尚未排除的位置
    int mid = l + (r - l) / 2;
    if (a[mid] < x) {
      l = mid + 1;
    } else if (a[mid] > x) {
      r = mid - 1;
    } else {
      return mid;
    }
  }
  return -1;
}

int main() {
  int x;
  std::cin >> n >> x;
  for (int i = 1; i <= n; ++i) std::cin >> a[i];
  std::cout << query(x) << '\n';
  return 0;
}

#include <algorithm>
#include <iostream>
#include <utility>

constexpr long N = 100005;
struct Item {
  long key, id;
};
Item a[N];

void bubble(long n) {
  for (long r = n - 1; r > 0; --r) {
    bool moved = false;
    for (long i = 0; i < r; ++i) {
      if (a[i].key > a[i + 1].key) {
        std::swap(a[i], a[i + 1]);
        moved = true;
      }
    }
    if (!moved) break;
  }
}

void select(long n) {
  for (long i = 0; i + 1 < n; ++i) {
    long p = i;
    for (long j = i + 1; j < n; ++j) {
      if (a[j].key < a[p].key) p = j;
    }
    if (i != p) std::swap(a[i], a[p]);
  }
}

void insert(long n) {
  for (long i = 1; i < n; ++i) {
    Item x = a[i];
    long j = i;
    while (j > 0 && x.key < a[j - 1].key) {
      a[j] = a[j - 1];
      --j;
    }
    a[j] = x;
  }
}

bool cmp(const Item& x, const Item& y) {
  if (x.key != y.key) return x.key < y.key;
  return x.id < y.id;
}

int main() {
  std::ios::sync_with_stdio(false);
  std::cin.tie(nullptr);
  int mode;
  long n;
  if (!(std::cin >> mode >> n)) return 0;
  for (long i = 0; i < n; ++i) {
    std::cin >> a[i].key;
    a[i].id = i + 1;
  }
  if (mode == 1) {
    bubble(n);
  } else if (mode == 2) {
    select(n);
  } else if (mode == 3) {
    insert(n);
  } else {
    std::sort(a, a + n, cmp);
  }
  for (long i = 0; i < n; ++i) {
    std::cout << a[i].key << (i + 1 == n ? '\n' : ' ');
  }
  for (long i = 0; i < n; ++i) {
    std::cout << a[i].id << (i + 1 == n ? '\n' : ' ');
  }
}

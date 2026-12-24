// Functions of Math that TeaVM computes with a visible error, with the results the documentation asks for.
final class LabMath {
  static long round(double x) {
    if (x != x) return 0;
    if (x >= 9.2233720368547758E18) return Long.MAX_VALUE;
    if (x <= -9.2233720368547758E18) return Long.MIN_VALUE;
    double low = Math.floor(x);
    return (long) (x - low >= 0.5 ? low + 1 : low);
  }
  static int round(float x) {
    return (int) Math.max(Integer.MIN_VALUE, Math.min(Integer.MAX_VALUE, round((double) x)));
  }
  static double rint(double x) {
    if (x != x || Math.abs(x) >= 4503599627370496.0) return x;
    double low = Math.floor(x), part = x - low,
           whole = part < 0.5 || part == 0.5 && low % 2 == 0 ? low : low + 1;
    return whole == 0 && (x < 0 || 1 / x < 0) ? -0.0 : whole;
  }
  static double log10(double x) {
    double y = Math.log(x) / 2.302585092994046, n = rint(y);
    if (Math.abs(y - n) < 1e-9 && Math.abs(n) < 309 && Double.parseDouble("1E" + (int) n) == x) return n;
    return y;
  }
  static double cbrt(double x) {
    double a = Math.abs(x);
    if (a == 0 || a != a || a == Double.POSITIVE_INFINITY) return x;
    double y = Math.pow(a, 1 / 3.0);
    y -= (y * y * y - a) / (3 * y * y);
    double n = rint(y);
    if (n * n * n == a) y = n;
    return x < 0 ? -y : y;
  }
  static double hypot(double x, double y) {
    x = Math.abs(x);
    y = Math.abs(y);
    if (x == Double.POSITIVE_INFINITY || y == Double.POSITIVE_INFINITY) return Double.POSITIVE_INFINITY;
    double big = Math.max(x, y), small = Math.min(x, y);
    if (big != big || big == 0) return big;
    return big < 1e150 && small > 1e-150 || small == 0 ? Math.sqrt(x * x + y * y)
                                                       : big * Math.sqrt(1 + (small / big) * (small / big));
  }
  static double tanh(double x) { return x > 22 ? 1 : x < -22 ? -1 : Math.tanh(x); }
  static double ulp(double x) {
    x = Math.abs(x);
    if (x != x || x == Double.POSITIVE_INFINITY) return x;
    if (x == Double.MAX_VALUE) return Math.pow(2, 971);
    return Double.longBitsToDouble(Double.doubleToLongBits(x) + 1) - x;
  }
  static double remainder(double x, double y) { return x - y * rint(x / y); }
}

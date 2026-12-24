// The generator documented for java.util.Random: with the same seed, the same numbers as any other Java.
class LabRandom extends java.util.Random {
  private long state;
  private boolean ready;
  private double spare;
  private boolean hasSpare;
  LabRandom() { this((long) (Math.random() * (1L << 53))); }
  LabRandom(long seed) {
    super(0L);
    ready = true;
    setSeed(seed);
  }
  @Override
  public void setSeed(long seed) {
    if (!ready) return;
    state = (seed ^ 0x5DEECE66DL) & ((1L << 48) - 1);
    hasSpare = false;
  }
  @Override
  protected int next(int bits) {
    state = (state * 0x5DEECE66DL + 0xBL) & ((1L << 48) - 1);
    return (int) (state >>> (48 - bits));
  }
  @Override
  public void nextBytes(byte[] bytes) {
    for (int i = 0; i < bytes.length;)
      for (int r = nextInt(), n = Math.min(bytes.length - i, 4); n-- > 0; r >>= 8) bytes[i++] = (byte) r;
  }
  @Override
  public int nextInt() {
    return next(32);
  }
  @Override
  public int nextInt(int bound) {
    if (bound <= 0) throw new IllegalArgumentException("bound must be positive");
    int r = next(31), m = bound - 1;
    if ((bound & m) == 0) return (int) ((bound * (long) r) >> 31);
    for (int u = r; u - (r = u % bound) + m < 0; u = next(31)) {
    }
    return r;
  }
  @Override
  public int nextInt(int origin, int bound) {
    if (origin >= bound) throw new IllegalArgumentException("bound must be greater than origin");
    int r = nextInt(), n = bound - origin, m = n - 1;
    if ((n & m) == 0) return (r & m) + origin;
    if (n > 0) {
      for (int u = r >>> 1; u + m - (r = u % n) < 0; u = nextInt() >>> 1) {
      }
      return r + origin;
    }
    while (r < origin || r >= bound) r = nextInt();
    return r;
  }
  @Override
  public long nextLong() {
    return ((long) next(32) << 32) + next(32);
  }
  @Override
  public boolean nextBoolean() {
    return next(1) != 0;
  }
  @Override
  public float nextFloat() {
    return next(24) / (float) (1 << 24);
  }
  @Override
  public double nextDouble() {
    return (((long) next(26) << 27) + next(27)) * 1.1102230246251565E-16;
  }
  @Override
  public double nextGaussian() {
    if (hasSpare) {
      hasSpare = false;
      return spare;
    }
    double a, b, s;
    do {
      a = 2 * nextDouble() - 1;
      b = 2 * nextDouble() - 1;
      s = a * a + b * b;
    } while (s >= 1 || s == 0);
    double factor = StrictMath.sqrt(-2 * StrictMath.log(s) / s);
    spare = b * factor;
    hasSpare = true;
    return a * factor;
  }
}

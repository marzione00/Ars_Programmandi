package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ThreadLocalRandom extends Random {
  private static ThreadLocalRandom only;
  private ThreadLocalRandom() {}
  public static ThreadLocalRandom current() {
    if (only == null) only = new ThreadLocalRandom();
    return only;
  }
  @Override
  public int nextInt(int from, int to) {
    if (from >= to) throw new IllegalArgumentException("bound must be greater than origin");
    return (int) (from + (long) (nextDouble() * ((long) to - from)));
  }
  @Override
  public long nextLong(long to) {
    return nextLong(0, to);
  }
  @Override
  public long nextLong(long from, long to) {
    if (from >= to) throw new IllegalArgumentException("bound must be greater than origin");
    return from + Math.floorMod(super.nextLong(), to - from);
  }
  @Override
  public double nextDouble(double to) {
    return nextDouble() * to;
  }
  @Override
  public double nextDouble(double from, double to) {
    return from + nextDouble() * (to - from);
  }
}

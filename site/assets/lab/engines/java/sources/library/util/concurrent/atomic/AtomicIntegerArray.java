package labj.util.concurrent.atomic;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class AtomicIntegerArray {
  private final int[] values;
  public AtomicIntegerArray(int size) { values = new int[size]; }
  public AtomicIntegerArray(int[] values) { this.values = values.clone(); }
  public int length() { return values.length; }
  public int get(int i) { return values[i]; }
  public void set(int i, int value) { values[i] = value; }
  public int getAndSet(int i, int value) {
    int old = values[i];
    values[i] = value;
    return old;
  }
  public boolean compareAndSet(int i, int old, int value) {
    if (values[i] != old) return false;
    values[i] = value;
    return true;
  }
  public int getAndAdd(int i, int more) {
    int old = values[i];
    values[i] += more;
    return old;
  }
  public int addAndGet(int i, int more) { return values[i] += more; }
  public int getAndIncrement(int i) { return values[i]++; }
  public int incrementAndGet(int i) { return ++values[i]; }
  public int getAndDecrement(int i) { return values[i]--; }
  public int decrementAndGet(int i) { return --values[i]; }
  public int updateAndGet(int i, IntUnaryOperator change) { return values[i] = change.applyAsInt(values[i]); }
  public int accumulateAndGet(int i, int other, IntBinaryOperator change) {
    return values[i] = change.applyAsInt(values[i], other);
  }
  @Override
  public String toString() {
    return Arrays.toString(values);
  }
}

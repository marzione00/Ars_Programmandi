package labj.util.concurrent.atomic;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class AtomicLongArray {
  private final long[] values;
  public AtomicLongArray(int size) { values = new long[size]; }
  public AtomicLongArray(long[] values) { this.values = values.clone(); }
  public int length() { return values.length; }
  public long get(int i) { return values[i]; }
  public void set(int i, long value) { values[i] = value; }
  public long getAndAdd(int i, long more) {
    long old = values[i];
    values[i] += more;
    return old;
  }
  public long addAndGet(int i, long more) { return values[i] += more; }
  public long getAndIncrement(int i) { return values[i]++; }
  public long incrementAndGet(int i) { return ++values[i]; }
  public boolean compareAndSet(int i, long old, long value) {
    if (values[i] != old) return false;
    values[i] = value;
    return true;
  }
  @Override
  public String toString() {
    return Arrays.toString(values);
  }
}

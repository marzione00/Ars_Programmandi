package labj.util.concurrent.atomic;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class LongAdder extends Number {
  private long value;
  public void add(long more) { value += more; }
  public void increment() { value++; }
  public void decrement() { value--; }
  public long sum() { return value; }
  public void reset() { value = 0; }
  public long sumThenReset() {
    long found = value;
    value = 0;
    return found;
  }
  public int intValue() { return (int) value; }
  public long longValue() { return value; }
  public float floatValue() { return value; }
  public double doubleValue() { return value; }
  @Override
  public String toString() {
    return Long.toString(value);
  }
}

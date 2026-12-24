// A queue whose readers wait for an element, and whose writers wait for room.
package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class LinkedBlockingQueue<E> extends AbstractQueue<E> implements BlockingQueue<E> {
  protected Queue<E> items = new LinkedList<>();
  private final int capacity;
  public LinkedBlockingQueue() { this(Integer.MAX_VALUE); }
  public LinkedBlockingQueue(int capacity) {
    if (capacity <= 0) throw new IllegalArgumentException();
    this.capacity = capacity;
  }
  public LinkedBlockingQueue(Collection<? extends E> values) {
    this();
    addAll(values);
  }
  public synchronized boolean offer(E value) {
    Objects.requireNonNull(value);
    if (items.size() >= capacity) return false;
    items.add(value);
    notifyAll();
    return true;
  }
  public synchronized void put(E value) throws InterruptedException {
    Objects.requireNonNull(value);
    while (items.size() >= capacity) wait();
    items.add(value);
    notifyAll();
  }
  public synchronized boolean offer(E value, long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (items.size() >= capacity) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) return false;
      wait(left);
    }
    return offer(value);
  }
  public synchronized E take() throws InterruptedException {
    while (items.isEmpty()) wait();
    return poll();
  }
  public synchronized E poll(long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (items.isEmpty()) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) return null;
      wait(left);
    }
    return poll();
  }
  public synchronized E poll() {
    E value = items.poll();
    if (value != null) notifyAll();
    return value;
  }
  public synchronized E peek() { return items.peek(); }
  public synchronized int size() { return items.size(); }
  public synchronized int remainingCapacity() {
    return capacity == Integer.MAX_VALUE ? capacity : capacity - items.size();
  }
  public synchronized boolean remove(Object value) {
    boolean found = items.remove(value);
    if (found) notifyAll();
    return found;
  }
  public synchronized void clear() {
    items.clear();
    notifyAll();
  }
  public int drainTo(Collection<? super E> other) { return drainTo(other, Integer.MAX_VALUE); }
  public synchronized int drainTo(Collection<? super E> other, int most) {
    int n = 0;
    for (; n < most && !items.isEmpty(); n++) other.add(items.poll());
    if (n > 0) notifyAll();
    return n;
  }
  public synchronized Iterator<E> iterator() { return new ArrayList<>(items).iterator(); }
}

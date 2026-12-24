package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ConcurrentLinkedQueue<E> extends AbstractQueue<E> {
  private final LinkedList<E> items = new LinkedList<>();
  public ConcurrentLinkedQueue() {}
  public ConcurrentLinkedQueue(Collection<? extends E> values) { addAll(values); }
  public boolean offer(E value) { return items.add(Objects.requireNonNull(value)); }
  public E poll() { return items.poll(); }
  public E peek() { return items.peek(); }
  public int size() { return items.size(); }
  public boolean remove(Object value) { return items.remove(value); }
  public Iterator<E> iterator() { return new ArrayList<>(items).iterator(); }
}

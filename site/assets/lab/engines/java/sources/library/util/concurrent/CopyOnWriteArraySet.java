package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class CopyOnWriteArraySet<E> extends AbstractSet<E> {
  private final CopyOnWriteArrayList<E> items = new CopyOnWriteArrayList<>();
  public CopyOnWriteArraySet() {}
  public CopyOnWriteArraySet(Collection<? extends E> values) { addAll(values); }
  @Override
  public boolean add(E value) {
    return !items.contains(value) && items.add(value);
  }
  @Override
  public boolean remove(Object value) {
    return items.remove(value);
  }
  @Override
  public boolean contains(Object value) {
    return items.contains(value);
  }
  public Iterator<E> iterator() { return items.iterator(); }
  public int size() { return items.size(); }
}

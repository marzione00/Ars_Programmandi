package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ConcurrentSkipListMap<K, V> extends TreeMap<K, V> implements ConcurrentMap<K, V> {
  public ConcurrentSkipListMap() {}
  public ConcurrentSkipListMap(Comparator<? super K> order) { super(order); }
  public ConcurrentSkipListMap(Map<? extends K, ? extends V> values) { putAll(values); }
  @Override
  public V putIfAbsent(K key, V value) {
    V old = get(key);
    if (old == null) put(key, value);
    return old;
  }
  @Override
  public boolean remove(Object key, Object value) {
    if (!containsKey(key) || !Objects.equals(get(key), value)) return false;
    remove(key);
    return true;
  }
  @Override
  public V replace(K key, V value) {
    return containsKey(key) ? put(key, value) : null;
  }
  @Override
  public boolean replace(K key, V old, V value) {
    if (!containsKey(key) || !Objects.equals(get(key), old)) return false;
    put(key, value);
    return true;
  }
}

package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ConcurrentSkipListSet<E> extends TreeSet<E> {
  public ConcurrentSkipListSet() {}
  public ConcurrentSkipListSet(Comparator<? super E> order) { super(order); }
  public ConcurrentSkipListSet(Collection<? extends E> values) { super(values); }
}

package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ConcurrentLinkedDeque<E> extends ArrayDeque<E> {
  public ConcurrentLinkedDeque() {}
  public ConcurrentLinkedDeque(Collection<? extends E> values) { super(values); }
}

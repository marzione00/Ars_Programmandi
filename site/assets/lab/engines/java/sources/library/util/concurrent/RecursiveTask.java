package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public abstract class RecursiveTask<V> extends ForkJoinTask<V> {
  protected abstract V compute();
  final V work() { return compute(); }
}

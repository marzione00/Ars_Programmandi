package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface RunnableFuture<V> extends Runnable, Future<V> {
  void run();
}

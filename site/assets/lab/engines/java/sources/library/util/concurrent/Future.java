package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface Future<V> {
  boolean cancel(boolean interrupt);
  boolean isCancelled();
  boolean isDone();
  V get() throws InterruptedException, ExecutionException;
  V get(long time, TimeUnit unit) throws InterruptedException, ExecutionException, TimeoutException;
  enum State { RUNNING, SUCCESS, FAILED, CANCELLED }
  default V resultNow() {
    if (!isDone()) throw new IllegalStateException("Task has not completed");
    try {
      return get();
    } catch (InterruptedException | ExecutionException error) {
      throw new IllegalStateException("Task completed with exception");
    }
  }
  default State state() {
    if (!isDone()) return State.RUNNING;
    if (isCancelled()) return State.CANCELLED;
    try {
      get();
      return State.SUCCESS;
    } catch (InterruptedException | ExecutionException error) {
      return State.FAILED;
    }
  }
}

// The part of a problem given to someone else: here it is computed by the first thread that asks for its
// result, or at the end of the problem it belongs to.
package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public abstract class ForkJoinTask<V> implements Future<V> {
  private static final ArrayDeque<ForkJoinTask<?>> left = new ArrayDeque<>();
  private boolean given, started, done;
  private Throwable failure;
  private V value;
  abstract V work();
  private void solve() {
    synchronized (this) {
      if (started) return;
      started = true;
    }
    try {
      value = work();
    } catch (Throwable error) {
      failure = error;
    }
    synchronized (this) {
      done = true;
      notifyAll();
    }
  }
  // The work of a thread of the pool: this task, and those that it has left to others and nobody has asked
  // for.
  final Runnable handed() {
    given = true;
    return () -> {
      solve();
      while (!left.isEmpty()) left.pollLast().solve();
    };
  }
  public final ForkJoinTask<V> fork() {
    left.add(this);
    return this;
  }
  public final V join() {
    if (!given) solve();
    synchronized (this) {
      while (!done) try {
          wait();
        } catch (InterruptedException error) {
        }
    }
    if (failure instanceof RuntimeException) throw (RuntimeException) failure;
    if (failure instanceof Error) throw (Error) failure;
    return value;
  }
  public final V invoke() { return join(); }
  public static void invokeAll(ForkJoinTask<?> first, ForkJoinTask<?> second) {
    first.join();
    second.join();
  }
  public static void invokeAll(ForkJoinTask<?>... tasks) {
    for (ForkJoinTask<?> task : tasks) task.join();
  }
  public static <T extends ForkJoinTask<?>> Collection<T> invokeAll(Collection<T> tasks) {
    for (T task : tasks) task.join();
    return tasks;
  }
  public boolean cancel(boolean interrupt) { return false; }
  public boolean isCancelled() { return false; }
  public boolean isDone() { return done; }
  public final boolean isCompletedAbnormally() { return failure != null; }
  public V get() throws InterruptedException, ExecutionException {
    try {
      return join();
    } catch (RuntimeException | Error error) {
      throw new ExecutionException(error);
    }
  }
  public V get(long time, TimeUnit unit) throws InterruptedException, ExecutionException { return get(); }
  public V getRawResult() { return value; }
}

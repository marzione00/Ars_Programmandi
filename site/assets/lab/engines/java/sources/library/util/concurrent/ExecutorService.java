package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface ExecutorService extends Executor, AutoCloseable {
  void shutdown();
  List<Runnable> shutdownNow();
  boolean isShutdown();
  boolean isTerminated();
  boolean awaitTermination(long time, TimeUnit unit) throws InterruptedException;
  default<T> Future<T> submit(Callable<T> work) {
    FutureTask<T> task = new FutureTask<>(work);
    execute(task);
    return task;
  }
  default<T> Future<T> submit(Runnable work, T value) {
    FutureTask<T> task = new FutureTask<>(work, value);
    execute(task);
    return task;
  }
  default Future<?> submit(Runnable work) {
    FutureTask<Object> task = new FutureTask<>(work, null);
    execute(task);
    return task;
  }
  default<T> List<Future<T>> invokeAll(Collection<? extends Callable<T>> works) throws InterruptedException {
    List<Future<T>> out = new ArrayList<>();
    for (Callable<T> work : works) out.add(submit(work));
    for (Future<T> task : out) try {
        task.get();
      } catch (ExecutionException | CancellationException ignored) {
      }
    return out;
  }
  default<T> T invokeAny(Collection<? extends Callable<T>> works)
      throws InterruptedException, ExecutionException {
    ExecutionException last = null;
    for (Callable<T> work : works) try {
        return submit(work).get();
      } catch (ExecutionException error) {
        last = error;
      }
    if (last == null) throw new IllegalArgumentException();
    throw last;
  }
  default void close() {
    shutdown();
    boolean ended = false;
    while (!ended) try {
        ended = awaitTermination(1, TimeUnit.DAYS);
      } catch (InterruptedException error) {
        shutdownNow();
      }
  }
}

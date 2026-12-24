package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class CompletableFuture<T> implements Future<T>, CompletionStage<T> {
  private T value;
  private Throwable failure;
  private boolean done;
  private List<Runnable> after = new ArrayList<>();
  public static <U> CompletableFuture<U> supplyAsync(Supplier<U> work) {
    return supplyAsync(work, ForkJoinPool.commonPool());
  }
  public static <U> CompletableFuture<U> supplyAsync(Supplier<U> work, Executor place) {
    CompletableFuture<U> out = new CompletableFuture<>();
    place.execute(() -> {
      try {
        out.complete(work.get());
      } catch (Throwable error) {
        out.fail(error);
      }
    });
    return out;
  }
  public static CompletableFuture<Void> runAsync(Runnable work) {
    return runAsync(work, ForkJoinPool.commonPool());
  }
  public static CompletableFuture<Void> runAsync(Runnable work, Executor place) {
    return supplyAsync(() -> {
      work.run();
      return null;
    }, place);
  }
  public static <U> CompletableFuture<U> completedFuture(U value) {
    CompletableFuture<U> out = new CompletableFuture<>();
    out.complete(value);
    return out;
  }
  public static <U> CompletableFuture<U> failedFuture(Throwable error) {
    CompletableFuture<U> out = new CompletableFuture<>();
    out.completeExceptionally(error);
    return out;
  }
  private boolean finish(T found, Throwable error) {
    List<Runnable> next;
    synchronized (this) {
      if (done) return false;
      value = found;
      failure = error;
      done = true;
      next = after;
      after = null;
      notifyAll();
    }
    for (Runnable work : next) work.run();
    return true;
  }
  public boolean complete(T found) { return finish(found, null); }
  public boolean completeExceptionally(Throwable error) {
    return finish(null, Objects.requireNonNull(error));
  }
  private void fail(Throwable error) {
    finish(null,
        error instanceof CompletionException || error instanceof CancellationException
            ? error
            : new CompletionException(error));
  }
  private void then(Runnable work) {
    synchronized (this) {
      if (!done) {
        after.add(work);
        return;
      }
    }
    work.run();
  }
  // What follows: work receives the value and the error, and its result completes the new future.
  private <U> CompletableFuture<U> next(Executor place, BiFunction<T, Throwable, U> work, boolean always) {
    CompletableFuture<U> out = new CompletableFuture<>();
    Runnable step = () -> {
      if (failure != null && !always) {
        out.fail(failure);
        return;
      }
      try {
        out.complete(work.apply(value, failure));
      } catch (Throwable error) {
        out.fail(error);
      }
    };
    then(place == null ? step : () -> place.execute(step));
    return out;
  }
  private static Executor common() { return ForkJoinPool.commonPool(); }
  public <U> CompletableFuture<U> thenApply(Function<? super T, ? extends U> work) {
    return next(null, (v, e) -> work.apply(v), false);
  }
  public <U> CompletableFuture<U> thenApplyAsync(Function<? super T, ? extends U> work) {
    return thenApplyAsync(work, common());
  }
  public <U> CompletableFuture<U> thenApplyAsync(Function<? super T, ? extends U> work, Executor place) {
    return next(place, (v, e) -> work.apply(v), false);
  }
  public CompletableFuture<Void> thenAccept(Consumer<? super T> work) {
    return next(null, (v, e) -> {
      work.accept(v);
      return null;
    }, false);
  }
  public CompletableFuture<Void> thenAcceptAsync(Consumer<? super T> work) {
    return thenAcceptAsync(work, common());
  }
  public CompletableFuture<Void> thenAcceptAsync(Consumer<? super T> work, Executor place) {
    return next(place, (v, e) -> {
      work.accept(v);
      return null;
    }, false);
  }
  public CompletableFuture<Void> thenRun(Runnable work) {
    return next(null, (v, e) -> {
      work.run();
      return null;
    }, false);
  }
  public CompletableFuture<Void> thenRunAsync(Runnable work) {
    return next(common(), (v, e) -> {
      work.run();
      return null;
    }, false);
  }
  public <U> CompletableFuture<U> handle(BiFunction<? super T, Throwable, ? extends U> work) {
    return next(null, (v, e) -> work.apply(v, e), true);
  }
  public <U> CompletableFuture<U> handleAsync(BiFunction<? super T, Throwable, ? extends U> work) {
    return next(common(), (v, e) -> work.apply(v, e), true);
  }
  public CompletableFuture<T> exceptionally(Function<Throwable, ? extends T> work) {
    return next(null, (v, e) -> e == null ? v : work.apply(e), true);
  }
  public CompletableFuture<T> whenComplete(BiConsumer<? super T, ? super Throwable> work) {
    CompletableFuture<T> out = new CompletableFuture<>();
    then(() -> {
      try {
        work.accept(value, failure);
      } catch (Throwable error) {
        if (failure == null) {
          out.fail(error);
          return;
        }
      }
      if (failure != null)
        out.fail(failure);
      else
        out.complete(value);
    });
    return out;
  }
  public CompletableFuture<T> whenCompleteAsync(BiConsumer<? super T, ? super Throwable> work) {
    return whenComplete(work);
  }
  public <U> CompletableFuture<U> thenCompose(Function<? super T, ? extends CompletionStage<U>> work) {
    CompletableFuture<U> out = new CompletableFuture<>();
    then(() -> {
      if (failure != null) {
        out.fail(failure);
        return;
      }
      try {
        CompletableFuture<U> inner = work.apply(value).toCompletableFuture();
        inner.then(() -> {
          if (inner.failure != null)
            out.fail(inner.failure);
          else
            out.complete(inner.value);
        });
      } catch (Throwable error) {
        out.fail(error);
      }
    });
    return out;
  }
  public <U> CompletableFuture<U> thenComposeAsync(Function<? super T, ? extends CompletionStage<U>> work) {
    return thenCompose(work);
  }
  public <U, V> CompletableFuture<V> thenCombine(
      CompletionStage<? extends U> other, BiFunction<? super T, ? super U, ? extends V> work) {
    CompletableFuture<? extends U> second = other.toCompletableFuture();
    return thenCompose(a -> {
      CompletableFuture<V> out = second.next(null, (b, e) -> work.apply(a, b), false);
      return out;
    });
  }
  public <U, V> CompletableFuture<V> thenCombineAsync(
      CompletionStage<? extends U> other, BiFunction<? super T, ? super U, ? extends V> work) {
    return thenCombine(other, work);
  }
  public <U> CompletableFuture<Void> thenAcceptBoth(
      CompletionStage<? extends U> other, BiConsumer<? super T, ? super U> work) {
    return thenCombine(other, (a, b) -> {
      work.accept(a, b);
      return null;
    });
  }
  public static CompletableFuture<Void> allOf(CompletableFuture<?>... all) {
    CompletableFuture<Void> out = new CompletableFuture<>();
    int[] missing = {all.length};
    Throwable[] first = {null};
    if (all.length == 0) out.complete(null);
    for (CompletableFuture<?> one : all)
      one.then(() -> {
        if (one.failure != null && first[0] == null) first[0] = one.failure;
        if (--missing[0] == 0) {
          if (first[0] != null)
            out.fail(first[0]);
          else
            out.complete(null);
        }
      });
    return out;
  }
  public static CompletableFuture<Object> anyOf(CompletableFuture<?>... all) {
    CompletableFuture<Object> out = new CompletableFuture<>();
    for (CompletableFuture<?> one : all)
      one.then(() -> {
        if (one.failure != null)
          out.fail(one.failure);
        else
          out.complete(one.value);
      });
    return out;
  }
  public CompletableFuture<T> toCompletableFuture() { return this; }
  public synchronized T join() {
    while (!done) try {
        wait();
      } catch (InterruptedException error) {
      }
    if (failure instanceof CancellationException) throw (CancellationException) failure;
    if (failure instanceof CompletionException) throw (CompletionException) failure;
    if (failure != null) throw new CompletionException(failure);
    return value;
  }
  private T answer() throws ExecutionException {
    if (failure instanceof CancellationException) throw (CancellationException) failure;
    if (failure != null)
      throw new ExecutionException(failure instanceof CompletionException && failure.getCause() != null
              ? failure.getCause()
              : failure);
    return value;
  }
  public synchronized T get() throws InterruptedException, ExecutionException {
    while (!done) wait();
    return answer();
  }
  public synchronized T get(long time, TimeUnit unit)
      throws InterruptedException, ExecutionException, TimeoutException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (!done) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) throw new TimeoutException();
      wait(left);
    }
    return answer();
  }
  public T getNow(T other) { return done ? join() : other; }
  private void later(long time, TimeUnit unit, Runnable work) {
    Thread clock = new Thread(() -> {
      try {
        unit.sleep(time);
      } catch (InterruptedException error) {
        return;
      }
      work.run();
    }, "CompletableFutureDelayScheduler");
    clock.setDaemon(true);
    clock.start();
  }
  public CompletableFuture<T> orTimeout(long time, TimeUnit unit) {
    later(time, unit, () -> completeExceptionally(new TimeoutException()));
    return this;
  }
  public CompletableFuture<T> completeOnTimeout(T other, long time, TimeUnit unit) {
    later(time, unit, () -> complete(other));
    return this;
  }
  public boolean cancel(boolean interrupt) {
    return finish(null, new CancellationException()) || isCancelled();
  }
  public boolean isCancelled() { return failure instanceof CancellationException; }
  public boolean isDone() { return done; }
  public boolean isCompletedExceptionally() { return done && failure != null; }
  @Override
  public String toString() {
    return super.toString()
        + (!done                  ? "[Not completed]"
                : failure != null ? "[Completed exceptionally: " + failure + "]"
                                  : "[Completed normally]");
  }
}

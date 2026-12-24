package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class FutureTask<V> implements RunnableFuture<V> {
  private Callable<V> work;
  private V value;
  private Throwable failure;
  private boolean done, cancelled;
  private Thread runner;
  public FutureTask(Callable<V> work) { this.work = Objects.requireNonNull(work); }
  public FutureTask(Runnable work, V value) {
    Objects.requireNonNull(work);
    this.work = () -> {
      work.run();
      return value;
    };
  }
  public void run() {
    synchronized (this) {
      if (done || runner != null) return;
      runner = Thread.currentThread();
    }
    try {
      V found = work.call();
      set(found);
    } catch (Throwable error) {
      setException(error);
    }
  }
  // The work of a task that is repeated: it can run again, unless it has failed.
  protected boolean runAndReset() {
    if (isDone()) return false;
    try {
      work.call();
      return !isDone();
    } catch (Throwable error) {
      setException(error);
      return false;
    }
  }
  protected void set(V found) { finish(found, null, false); }
  protected void setException(Throwable error) { finish(null, error, false); }
  protected void done() {}
  private boolean finish(V found, Throwable error, boolean stopped) {
    synchronized (this) {
      if (done) return false;
      value = found;
      failure = error;
      cancelled = stopped;
      done = true;
      notifyAll();
    }
    done();
    return true;
  }
  public boolean cancel(boolean interrupt) {
    Thread running = runner;
    if (!finish(null, null, true)) return false;
    if (interrupt && running != null) running.interrupt();
    return true;
  }
  public synchronized boolean isCancelled() { return cancelled; }
  public synchronized boolean isDone() { return done; }
  public synchronized V get() throws InterruptedException, ExecutionException {
    while (!done) wait();
    return answer();
  }
  public synchronized V get(long time, TimeUnit unit)
      throws InterruptedException, ExecutionException, TimeoutException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (!done) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) throw new TimeoutException();
      wait(left);
    }
    return answer();
  }
  private V answer() throws ExecutionException {
    if (cancelled) throw new CancellationException();
    if (failure != null) throw new ExecutionException(failure);
    return value;
  }
}

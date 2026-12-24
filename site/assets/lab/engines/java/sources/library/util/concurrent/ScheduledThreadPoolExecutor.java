package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ScheduledThreadPoolExecutor implements ScheduledExecutorService {
  private final class Task<V> extends FutureTask<V> implements ScheduledFuture<V> {
    long at, every;
    final long order = count++;
    Task(Callable<V> work, long at, long every) {
      super(work);
      this.at = at;
      this.every = every;
    }
    public long getDelay(TimeUnit unit) {
      return unit.convert(at - System.currentTimeMillis(), TimeUnit.MILLISECONDS);
    }
    public int compareTo(Delayed other) {
      Task<?> o = (Task<?>) other;
      return at != o.at ? Long.compare(at, o.at) : Long.compare(order, o.order);
    }
    @Override
    public void run() {
      if (every == 0) {
        super.run();
        return;
      }
      if (runAndReset() && !closed) {
        at = every > 0 ? at + every : System.currentTimeMillis() - every;
        add(this);
      }
    }
  }
  private long count;
  private final int size;
  private final ThreadFactory factory;
  private final PriorityQueue<Task<?>> queue = new PriorityQueue<>();
  private final List<Thread> threads = new ArrayList<>();
  private boolean closed;
  public ScheduledThreadPoolExecutor(int size) { this(size, ThreadPoolExecutor.named()); }
  public ScheduledThreadPoolExecutor(int size, ThreadFactory factory) {
    this.size = Math.max(1, size);
    this.factory = factory;
  }
  private <T extends Task<?>> T add(T task) {
    synchronized (queue) {
      queue.add(task);
      if (threads.size() < size) {
        Thread thread = factory.newThread(this::serve);
        threads.add(thread);
        thread.start();
      }
      queue.notifyAll();
    }
    return task;
  }
  private void serve() {
    for (;;) {
      Task<?> task;
      synchronized (queue) {
        for (;;) {
          if (closed) queue.removeIf(item -> item.every != 0 || item.isDone());
          if (queue.isEmpty() && closed) {
            threads.remove(Thread.currentThread());
            queue.notifyAll();
            return;
          }
          long left = queue.isEmpty() ? 0 : queue.peek().at - System.currentTimeMillis();
          if (!queue.isEmpty() && left <= 0) break;
          try {
            queue.wait(Math.max(0, left));
          } catch (InterruptedException error) {
          }
        }
        task = queue.poll();
      }
      task.run();
    }
  }
  private long later(long delay, TimeUnit unit) {
    if (closed) throw new RejectedExecutionException("Task rejected from " + this);
    return System.currentTimeMillis() + Math.max(0, unit.toMillis(delay));
  }
  public ScheduledFuture<?> schedule(Runnable work, long delay, TimeUnit unit) {
    return add(new Task<Object>(() -> {
      work.run();
      return null;
    }, later(delay, unit), 0));
  }
  public <V> ScheduledFuture<V> schedule(Callable<V> work, long delay, TimeUnit unit) {
    return add(new Task<V>(work, later(delay, unit), 0));
  }
  public ScheduledFuture<?> scheduleAtFixedRate(Runnable work, long delay, long period, TimeUnit unit) {
    return add(new Task<Object>(() -> {
      work.run();
      return null;
    }, later(delay, unit), Math.max(1, unit.toMillis(period))));
  }
  public ScheduledFuture<?> scheduleWithFixedDelay(Runnable work, long delay, long pause, TimeUnit unit) {
    return add(new Task<Object>(() -> {
      work.run();
      return null;
    }, later(delay, unit), -Math.max(1, unit.toMillis(pause))));
  }
  public void execute(Runnable work) { schedule(work, 0, TimeUnit.MILLISECONDS); }
  public void shutdown() {
    synchronized (queue) {
      closed = true;
      queue.notifyAll();
    }
  }
  public List<Runnable> shutdownNow() {
    synchronized (queue) {
      closed = true;
      List<Runnable> left = new ArrayList<>(queue);
      queue.clear();
      for (Thread thread : threads) thread.interrupt();
      queue.notifyAll();
      return left;
    }
  }
  public boolean isShutdown() { return closed; }
  public boolean isTerminated() {
    synchronized (queue) {
      return closed && threads.isEmpty();
    }
  }
  public boolean awaitTermination(long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    synchronized (queue) {
      while (!(closed && threads.isEmpty())) {
        long left = end - System.currentTimeMillis();
        if (left <= 0) return false;
        queue.wait(Math.min(left, 1L << 30));
      }
      return true;
    }
  }
}

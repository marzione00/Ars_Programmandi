package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ThreadPoolExecutor implements ExecutorService {
  public static class AbortPolicy implements RejectedExecutionHandler {
    public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) {
      throw new RejectedExecutionException("Task " + work + " rejected from " + pool);
    }
  }
  public static class CallerRunsPolicy implements RejectedExecutionHandler {
    public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) {
      if (!pool.closed) work.run();
    }
  }
  public static class DiscardPolicy implements RejectedExecutionHandler {
    public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) {}
  }
  public static class DiscardOldestPolicy implements RejectedExecutionHandler {
    public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) {
      if (!pool.closed) {
        pool.queue.poll();
        pool.execute(work);
      }
    }
  }
  private static int pools;
  private final int most;
  private final long patience;
  private final BlockingQueue<Runnable> limit;
  private final LinkedList<Runnable> queue = new LinkedList<>();
  private final List<Thread> threads = new ArrayList<>();
  private final ThreadFactory factory;
  private RejectedExecutionHandler refuse = new AbortPolicy();
  private int core, idle, largest;
  private long completed;
  private boolean closed;
  static ThreadFactory named() {
    final int pool = ++pools, count[] = {0};
    return work -> new Thread(work, "pool-" + pool + "-thread-" + ++count[0]);
  }
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue) {
    this(core, most, time, unit, queue, named());
  }
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue,
      RejectedExecutionHandler refuse) {
    this(core, most, time, unit, queue, named(), refuse);
  }
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue,
      ThreadFactory factory, RejectedExecutionHandler refuse) {
    this(core, most, time, unit, queue, factory);
    this.refuse = refuse;
  }
  public ThreadPoolExecutor(
      int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue, ThreadFactory factory) {
    if (core < 0 || most <= 0 || most < core || time < 0) throw new IllegalArgumentException();
    this.core = core;
    this.most = most;
    patience = unit.toMillis(time);
    limit = queue;
    this.factory = factory;
  }
  // How many tasks can wait before another thread is created: none, for a pool without a queue.
  private boolean room() { return limit != null && queue.size() < limit.remainingCapacity(); }
  public void execute(Runnable work) {
    Objects.requireNonNull(work);
    synchronized (queue) {
      if (!closed) {
        if (threads.size() < core) {
          add(work);
          return;
        }
        if (idle > queue.size() || room()) {
          queue.add(work);
          queue.notify();
          if (threads.isEmpty()) add(null);
          return;
        }
        if (threads.size() < most) {
          add(work);
          return;
        }
      }
    }
    refuse.rejectedExecution(work, this);
  }
  private void add(Runnable first) {
    Thread thread = factory.newThread(() -> serve(first));
    threads.add(thread);
    largest = Math.max(largest, threads.size());
    thread.start();
  }
  private void serve(Runnable work) {
    Throwable failure = null;
    while (failure == null && (work != null || (work = next()) != null)) {
      beforeExecute(Thread.currentThread(), work);
      try {
        work.run();
      } catch (Throwable error) {
        failure = error;
      }
      afterExecute(work, failure);
      completed++;
      work = null;
    }
    synchronized (queue) {
      threads.remove(Thread.currentThread());
      if (failure != null && !closed) add(null);
      queue.notifyAll();
    }
    if (failure instanceof RuntimeException) throw (RuntimeException) failure;
    if (failure instanceof Error) throw (Error) failure;
  }
  private Runnable next() {
    synchronized (queue) {
      long end = System.currentTimeMillis() + patience;
      while (queue.isEmpty()) {
        if (closed) return null;
        idle++;
        try {
          if (threads.size() <= core)
            queue.wait();
          else {
            long left = end - System.currentTimeMillis();
            if (left <= 0) return null;
            queue.wait(left);
          }
        } catch (InterruptedException error) {
          if (closed) return null;
        } finally {
          idle--;
        }
      }
      return queue.removeFirst();
    }
  }
  protected void beforeExecute(Thread thread, Runnable work) {}
  protected void afterExecute(Runnable work, Throwable error) {}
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
  public int getPoolSize() { return threads.size(); }
  public int getCorePoolSize() { return core; }
  public void setCorePoolSize(int size) { core = size; }
  public int getMaximumPoolSize() { return most; }
  public int getLargestPoolSize() { return largest; }
  public int getActiveCount() { return threads.size() - idle; }
  public long getCompletedTaskCount() { return completed; }
  public long getTaskCount() { return completed + queue.size() + getActiveCount(); }
  @Override
  public String toString() {
    return super.toString() + "["
        + (!closed                  ? "Running"
                : threads.isEmpty() ? "Terminated"
                                    : "Shutting down")
        + ", pool size = " + threads.size() + ", active threads = " + getActiveCount()
        + ", queued tasks = " + queue.size() + ", completed tasks = " + completed + "]";
  }
}

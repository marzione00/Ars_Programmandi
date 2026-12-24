package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public final class Executors {
  private Executors() {}
  private static ExecutorService pool(int core, int most, ThreadFactory factory) {
    return new ThreadPoolExecutor(
        core, most, 60, TimeUnit.SECONDS, core == 0 ? null : new LinkedBlockingQueue<>(), factory);
  }
  public static ExecutorService newFixedThreadPool(int size) {
    return newFixedThreadPool(size, ThreadPoolExecutor.named());
  }
  public static ExecutorService newFixedThreadPool(int size, ThreadFactory factory) {
    return pool(size, size, factory);
  }
  public static ExecutorService newCachedThreadPool() {
    return newCachedThreadPool(ThreadPoolExecutor.named());
  }
  public static ExecutorService newCachedThreadPool(ThreadFactory factory) {
    return pool(0, Integer.MAX_VALUE, factory);
  }
  public static ExecutorService newSingleThreadExecutor() { return newFixedThreadPool(1); }
  public static ExecutorService newSingleThreadExecutor(ThreadFactory factory) {
    return newFixedThreadPool(1, factory);
  }
  public static ExecutorService newWorkStealingPool() { return new ForkJoinPool(); }
  public static ExecutorService newWorkStealingPool(int size) { return new ForkJoinPool(size); }
  public static ExecutorService newVirtualThreadPerTaskExecutor() {
    return newThreadPerTaskExecutor(work -> new Thread(work, ""));
  }
  public static ExecutorService newThreadPerTaskExecutor(ThreadFactory factory) {
    return new ThreadPoolExecutor(0, Integer.MAX_VALUE, 0, TimeUnit.SECONDS, null, factory);
  }
  public static ScheduledExecutorService newScheduledThreadPool(int size) {
    return new ScheduledThreadPoolExecutor(size);
  }
  public static ScheduledExecutorService newScheduledThreadPool(int size, ThreadFactory factory) {
    return new ScheduledThreadPoolExecutor(size, factory);
  }
  public static ScheduledExecutorService newSingleThreadScheduledExecutor() {
    return new ScheduledThreadPoolExecutor(1);
  }
  public static ThreadFactory defaultThreadFactory() { return ThreadPoolExecutor.named(); }
  public static Callable<Object> callable(Runnable work) {
    return () -> {
      work.run();
      return null;
    };
  }
  public static <T> Callable<T> callable(Runnable work, T value) {
    return () -> {
      work.run();
      return value;
    };
  }
}

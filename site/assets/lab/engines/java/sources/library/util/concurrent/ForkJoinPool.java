package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ForkJoinPool extends ThreadPoolExecutor {
  private static int pools;
  private static ForkJoinPool common;
  private final int size;
  public ForkJoinPool() { this(4); }
  public ForkJoinPool(int size) { this(size, "ForkJoinPool-" + ++pools + "-worker-"); }
  private ForkJoinPool(int size, String name) {
    super(size, size, 60, TimeUnit.SECONDS, new LinkedBlockingQueue<>(), workers(name));
    this.size = size;
  }
  private static ThreadFactory workers(String name) {
    final int[] count = {0};
    return work -> {
      Thread thread = new Thread(work, name + ++count[0]);
      thread.setDaemon(true);
      return thread;
    };
  }
  public static ForkJoinPool commonPool() {
    if (common == null) common = new ForkJoinPool(3, "ForkJoinPool.commonPool-worker-");
    return common;
  }
  public static int getCommonPoolParallelism() { return 3; }
  public int getParallelism() { return size; }
  public <T> T invoke(ForkJoinTask<T> task) {
    execute(task);
    return task.join();
  }
  public <T> ForkJoinTask<T> submit(ForkJoinTask<T> task) {
    execute(task);
    return task;
  }
  public void execute(ForkJoinTask<?> task) { execute(task.handed()); }
}

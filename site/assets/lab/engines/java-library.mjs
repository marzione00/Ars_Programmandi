// Classes of the Java library that TeaVM does not have, written in Java: java.util.concurrent, MessageDigest,
// HexFormat. javac does not accept a source in a package of Java, so theirs begins with «labj» in place of «java»:
// borrowed() changes the name in the programs, which keeps its length, and the engine changes it back in what is read.
// Each source is compiled the first time that a program names it, or names a class that needs it.
export const PAUSE = 7777777777777;
export const THREADS = 'labj/lang/Ending';
const CONCURRENT = 'labj/util/concurrent/';
const LOCKS = CONCURRENT + 'locks/';
const ATOMIC = CONCURRENT + 'atomic/';
const head = folder =>
  `package ${folder.slice(0, -1).replaceAll('/', '.')};import java.util.*;import java.util.function.*;import java.util.concurrent.*;`;
const LIBRARY = {
  'labj/lang/': {
    IllegalThreadStateException: `public class IllegalThreadStateException extends IllegalArgumentException { }`,
    // After main: the program ends with its last thread that is not a daemon, whatever the daemons are doing. The time of
    // this wait is one that the laboratory knows: it ends very soon, and does not count as something still to come.
    Ending: `public final class Ending {
  private static final ArrayList<Thread> started = new ArrayList<>();
  public static void begins(Thread thread) { started.add(thread); }
  public static void last(boolean failed) {
    for (;;) {
      boolean working = false;
      for (int i = started.size(); i-- > 0; ) if (!started.get(i).isAlive()) started.remove(i); else if (!started.get(i).isDaemon()) working = true;
      if (started.isEmpty()) return;
      if (!working) { if (failed) System.err.print("\\u0003!\\u0003\\n"); System.exit(0); }
      try { Thread.sleep(${PAUSE}L); } catch (InterruptedException error) { }
    }
  }
}`,
  },
  [CONCURRENT]: {
    Future: `public interface Future<V> {
  boolean cancel(boolean interrupt);
  boolean isCancelled();
  boolean isDone();
  V get() throws InterruptedException, ExecutionException;
  V get(long time, TimeUnit unit) throws InterruptedException, ExecutionException, TimeoutException;
  enum State { RUNNING, SUCCESS, FAILED, CANCELLED }
  default V resultNow() {
    if (!isDone()) throw new IllegalStateException("Task has not completed");
    try { return get(); } catch (InterruptedException | ExecutionException error) { throw new IllegalStateException("Task completed with exception"); }
  }
  default State state() {
    if (!isDone()) return State.RUNNING;
    if (isCancelled()) return State.CANCELLED;
    try { get(); return State.SUCCESS; } catch (InterruptedException | ExecutionException error) { return State.FAILED; }
  }
}`,
    RunnableFuture: `public interface RunnableFuture<V> extends Runnable, Future<V> { void run(); }`,
    Delayed: `public interface Delayed extends Comparable<Delayed> { long getDelay(TimeUnit unit); }`,
    ScheduledFuture: `public interface ScheduledFuture<V> extends Delayed, Future<V> { }`,
    TimeoutException: `public class TimeoutException extends Exception {
  public TimeoutException() { }
  public TimeoutException(String message) { super(message); }
}`,
    RejectedExecutionException: `public class RejectedExecutionException extends RuntimeException {
  public RejectedExecutionException() { }
  public RejectedExecutionException(String message) { super(message); }
}`,
    CompletionException: `public class CompletionException extends RuntimeException {
  public CompletionException(String message) { super(message); }
  public CompletionException(String message, Throwable cause) { super(message, cause); }
  public CompletionException(Throwable cause) { super(cause); }
}`,
    BrokenBarrierException: `public class BrokenBarrierException extends Exception {
  public BrokenBarrierException() { }
  public BrokenBarrierException(String message) { super(message); }
}`,
    ThreadFactory: `public interface ThreadFactory { Thread newThread(Runnable work); }`,
    FutureTask: `public class FutureTask<V> implements RunnableFuture<V> {
  private Callable<V> work;
  private V value;
  private Throwable failure;
  private boolean done, cancelled;
  private Thread runner;
  public FutureTask(Callable<V> work) { this.work = Objects.requireNonNull(work); }
  public FutureTask(Runnable work, V value) { Objects.requireNonNull(work); this.work = () -> { work.run(); return value; }; }
  public void run() {
    synchronized (this) { if (done || runner != null) return; runner = Thread.currentThread(); }
    try { V found = work.call(); set(found); } catch (Throwable error) { setException(error); }
  }
  // The work of a task that is repeated: it can run again, unless it has failed.
  protected boolean runAndReset() {
    if (isDone()) return false;
    try { work.call(); return !isDone(); } catch (Throwable error) { setException(error); return false; }
  }
  protected void set(V found) { finish(found, null, false); }
  protected void setException(Throwable error) { finish(null, error, false); }
  protected void done() { }
  private boolean finish(V found, Throwable error, boolean stopped) {
    synchronized (this) {
      if (done) return false;
      value = found; failure = error; cancelled = stopped; done = true;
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
  public synchronized V get(long time, TimeUnit unit) throws InterruptedException, ExecutionException, TimeoutException {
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
}`,
    ExecutorService: `public interface ExecutorService extends Executor, AutoCloseable {
  void shutdown();
  List<Runnable> shutdownNow();
  boolean isShutdown();
  boolean isTerminated();
  boolean awaitTermination(long time, TimeUnit unit) throws InterruptedException;
  default <T> Future<T> submit(Callable<T> work) { FutureTask<T> task = new FutureTask<>(work); execute(task); return task; }
  default <T> Future<T> submit(Runnable work, T value) { FutureTask<T> task = new FutureTask<>(work, value); execute(task); return task; }
  default Future<?> submit(Runnable work) { FutureTask<Object> task = new FutureTask<>(work, null); execute(task); return task; }
  default <T> List<Future<T>> invokeAll(Collection<? extends Callable<T>> works) throws InterruptedException {
    List<Future<T>> out = new ArrayList<>();
    for (Callable<T> work : works) out.add(submit(work));
    for (Future<T> task : out) try { task.get(); } catch (ExecutionException | CancellationException ignored) { }
    return out;
  }
  default <T> T invokeAny(Collection<? extends Callable<T>> works) throws InterruptedException, ExecutionException {
    ExecutionException last = null;
    for (Callable<T> work : works) try { return submit(work).get(); } catch (ExecutionException error) { last = error; }
    if (last == null) throw new IllegalArgumentException();
    throw last;
  }
  default void close() {
    shutdown();
    boolean ended = false;
    while (!ended) try { ended = awaitTermination(1, TimeUnit.DAYS); } catch (InterruptedException error) { shutdownNow(); }
  }
}`,
    RejectedExecutionHandler: `public interface RejectedExecutionHandler { void rejectedExecution(Runnable work, ThreadPoolExecutor pool); }`,
    ThreadPoolExecutor: `public class ThreadPoolExecutor implements ExecutorService {
  public static class AbortPolicy implements RejectedExecutionHandler {
    public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) { throw new RejectedExecutionException("Task " + work + " rejected from " + pool); }
  }
  public static class CallerRunsPolicy implements RejectedExecutionHandler { public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) { if (!pool.closed) work.run(); } }
  public static class DiscardPolicy implements RejectedExecutionHandler { public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) { } }
  public static class DiscardOldestPolicy implements RejectedExecutionHandler { public void rejectedExecution(Runnable work, ThreadPoolExecutor pool) { if (!pool.closed) { pool.queue.poll(); pool.execute(work); } } }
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
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue) { this(core, most, time, unit, queue, named()); }
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue, RejectedExecutionHandler refuse) { this(core, most, time, unit, queue, named(), refuse); }
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue, ThreadFactory factory, RejectedExecutionHandler refuse) { this(core, most, time, unit, queue, factory); this.refuse = refuse; }
  public ThreadPoolExecutor(int core, int most, long time, TimeUnit unit, BlockingQueue<Runnable> queue, ThreadFactory factory) {
    if (core < 0 || most <= 0 || most < core || time < 0) throw new IllegalArgumentException();
    this.core = core; this.most = most; patience = unit.toMillis(time); limit = queue; this.factory = factory;
  }
  // How many tasks can wait before another thread is created: none, for a pool without a queue.
  private boolean room() { return limit != null && queue.size() < limit.remainingCapacity(); }
  public void execute(Runnable work) {
    Objects.requireNonNull(work);
    synchronized (queue) {
      if (!closed) {
        if (threads.size() < core) { add(work); return; }
        if (idle > queue.size() || room()) { queue.add(work); queue.notify(); if (threads.isEmpty()) add(null); return; }
        if (threads.size() < most) { add(work); return; }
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
      try { work.run(); } catch (Throwable error) { failure = error; }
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
          if (threads.size() <= core) queue.wait();
          else {
            long left = end - System.currentTimeMillis();
            if (left <= 0) return null;
            queue.wait(left);
          }
        } catch (InterruptedException error) { if (closed) return null; }
        finally { idle--; }
      }
      return queue.removeFirst();
    }
  }
  protected void beforeExecute(Thread thread, Runnable work) { }
  protected void afterExecute(Runnable work, Throwable error) { }
  public void shutdown() { synchronized (queue) { closed = true; queue.notifyAll(); } }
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
  public boolean isTerminated() { synchronized (queue) { return closed && threads.isEmpty(); } }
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
  @Override public String toString() {
    return super.toString() + "[" + (!closed ? "Running" : threads.isEmpty() ? "Terminated" : "Shutting down") + ", pool size = " + threads.size() + ", active threads = " + getActiveCount() + ", queued tasks = " + queue.size() + ", completed tasks = " + completed + "]";
  }
}`,
    ScheduledExecutorService: `public interface ScheduledExecutorService extends ExecutorService {
  ScheduledFuture<?> schedule(Runnable work, long delay, TimeUnit unit);
  <V> ScheduledFuture<V> schedule(Callable<V> work, long delay, TimeUnit unit);
  ScheduledFuture<?> scheduleAtFixedRate(Runnable work, long delay, long period, TimeUnit unit);
  ScheduledFuture<?> scheduleWithFixedDelay(Runnable work, long delay, long pause, TimeUnit unit);
}`,
    ScheduledThreadPoolExecutor: `public class ScheduledThreadPoolExecutor implements ScheduledExecutorService {
  private final class Task<V> extends FutureTask<V> implements ScheduledFuture<V> {
    long at, every; final long order = count++;
    Task(Callable<V> work, long at, long every) { super(work); this.at = at; this.every = every; }
    public long getDelay(TimeUnit unit) { return unit.convert(at - System.currentTimeMillis(), TimeUnit.MILLISECONDS); }
    public int compareTo(Delayed other) { Task<?> o = (Task<?>) other; return at != o.at ? Long.compare(at, o.at) : Long.compare(order, o.order); }
    @Override public void run() {
      if (every == 0) { super.run(); return; }
      if (runAndReset() && !closed) { at = every > 0 ? at + every : System.currentTimeMillis() - every; add(this); }
    }
  }
  private long count;
  private final int size;
  private final ThreadFactory factory;
  private final PriorityQueue<Task<?>> queue = new PriorityQueue<>();
  private final List<Thread> threads = new ArrayList<>();
  private boolean closed;
  public ScheduledThreadPoolExecutor(int size) { this(size, ThreadPoolExecutor.named()); }
  public ScheduledThreadPoolExecutor(int size, ThreadFactory factory) { this.size = Math.max(1, size); this.factory = factory; }
  private <T extends Task<?>> T add(T task) {
    synchronized (queue) {
      queue.add(task);
      if (threads.size() < size) { Thread thread = factory.newThread(this::serve); threads.add(thread); thread.start(); }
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
          if (queue.isEmpty() && closed) { threads.remove(Thread.currentThread()); queue.notifyAll(); return; }
          long left = queue.isEmpty() ? 0 : queue.peek().at - System.currentTimeMillis();
          if (!queue.isEmpty() && left <= 0) break;
          try { queue.wait(Math.max(0, left)); } catch (InterruptedException error) { }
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
  public ScheduledFuture<?> schedule(Runnable work, long delay, TimeUnit unit) { return add(new Task<Object>(() -> { work.run(); return null; }, later(delay, unit), 0)); }
  public <V> ScheduledFuture<V> schedule(Callable<V> work, long delay, TimeUnit unit) { return add(new Task<V>(work, later(delay, unit), 0)); }
  public ScheduledFuture<?> scheduleAtFixedRate(Runnable work, long delay, long period, TimeUnit unit) { return add(new Task<Object>(() -> { work.run(); return null; }, later(delay, unit), Math.max(1, unit.toMillis(period)))); }
  public ScheduledFuture<?> scheduleWithFixedDelay(Runnable work, long delay, long pause, TimeUnit unit) { return add(new Task<Object>(() -> { work.run(); return null; }, later(delay, unit), -Math.max(1, unit.toMillis(pause)))); }
  public void execute(Runnable work) { schedule(work, 0, TimeUnit.MILLISECONDS); }
  public void shutdown() { synchronized (queue) { closed = true; queue.notifyAll(); } }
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
  public boolean isTerminated() { synchronized (queue) { return closed && threads.isEmpty(); } }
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
}`,
    Executors: `public final class Executors {
  private Executors() { }
  private static ExecutorService pool(int core, int most, ThreadFactory factory) {
    return new ThreadPoolExecutor(core, most, 60, TimeUnit.SECONDS, core == 0 ? null : new LinkedBlockingQueue<>(), factory);
  }
  public static ExecutorService newFixedThreadPool(int size) { return newFixedThreadPool(size, ThreadPoolExecutor.named()); }
  public static ExecutorService newFixedThreadPool(int size, ThreadFactory factory) { return pool(size, size, factory); }
  public static ExecutorService newCachedThreadPool() { return newCachedThreadPool(ThreadPoolExecutor.named()); }
  public static ExecutorService newCachedThreadPool(ThreadFactory factory) { return pool(0, Integer.MAX_VALUE, factory); }
  public static ExecutorService newSingleThreadExecutor() { return newFixedThreadPool(1); }
  public static ExecutorService newSingleThreadExecutor(ThreadFactory factory) { return newFixedThreadPool(1, factory); }
  public static ExecutorService newWorkStealingPool() { return new ForkJoinPool(); }
  public static ExecutorService newWorkStealingPool(int size) { return new ForkJoinPool(size); }
  public static ExecutorService newVirtualThreadPerTaskExecutor() { return newThreadPerTaskExecutor(work -> new Thread(work, "")); }
  public static ExecutorService newThreadPerTaskExecutor(ThreadFactory factory) { return new ThreadPoolExecutor(0, Integer.MAX_VALUE, 0, TimeUnit.SECONDS, null, factory); }
  public static ScheduledExecutorService newScheduledThreadPool(int size) { return new ScheduledThreadPoolExecutor(size); }
  public static ScheduledExecutorService newScheduledThreadPool(int size, ThreadFactory factory) { return new ScheduledThreadPoolExecutor(size, factory); }
  public static ScheduledExecutorService newSingleThreadScheduledExecutor() { return new ScheduledThreadPoolExecutor(1); }
  public static ThreadFactory defaultThreadFactory() { return ThreadPoolExecutor.named(); }
  public static Callable<Object> callable(Runnable work) { return () -> { work.run(); return null; }; }
  public static <T> Callable<T> callable(Runnable work, T value) { return () -> { work.run(); return value; }; }
}`,
    ForkJoinPool: `public class ForkJoinPool extends ThreadPoolExecutor {
  private static int pools;
  private static ForkJoinPool common;
  private final int size;
  public ForkJoinPool() { this(4); }
  public ForkJoinPool(int size) { this(size, "ForkJoinPool-" + ++pools + "-worker-"); }
  private ForkJoinPool(int size, String name) { super(size, size, 60, TimeUnit.SECONDS, new LinkedBlockingQueue<>(), workers(name)); this.size = size; }
  private static ThreadFactory workers(String name) {
    final int[] count = {0};
    return work -> { Thread thread = new Thread(work, name + ++count[0]); thread.setDaemon(true); return thread; };
  }
  public static ForkJoinPool commonPool() { if (common == null) common = new ForkJoinPool(3, "ForkJoinPool.commonPool-worker-"); return common; }
  public static int getCommonPoolParallelism() { return 3; }
  public int getParallelism() { return size; }
  public <T> T invoke(ForkJoinTask<T> task) { execute(task); return task.join(); }
  public <T> ForkJoinTask<T> submit(ForkJoinTask<T> task) { execute(task); return task; }
  public void execute(ForkJoinTask<?> task) { execute(task.handed()); }
}`,
    // The part of a problem given to someone else: here it is computed by the first thread that asks for its result, or
    // at the end of the problem it belongs to.
    ForkJoinTask: `public abstract class ForkJoinTask<V> implements Future<V> {
  private static final ArrayDeque<ForkJoinTask<?>> left = new ArrayDeque<>();
  private boolean given, started, done;
  private Throwable failure;
  private V value;
  abstract V work();
  private void solve() {
    synchronized (this) { if (started) return; started = true; }
    try { value = work(); } catch (Throwable error) { failure = error; }
    synchronized (this) { done = true; notifyAll(); }
  }
  // The work of a thread of the pool: this task, and those that it has left to others and nobody has asked for.
  final Runnable handed() { given = true; return () -> { solve(); while (!left.isEmpty()) left.pollLast().solve(); }; }
  public final ForkJoinTask<V> fork() { left.add(this); return this; }
  public final V join() {
    if (!given) solve();
    synchronized (this) { while (!done) try { wait(); } catch (InterruptedException error) { } }
    if (failure instanceof RuntimeException) throw (RuntimeException) failure;
    if (failure instanceof Error) throw (Error) failure;
    return value;
  }
  public final V invoke() { return join(); }
  public static void invokeAll(ForkJoinTask<?> first, ForkJoinTask<?> second) { first.join(); second.join(); }
  public static void invokeAll(ForkJoinTask<?>... tasks) { for (ForkJoinTask<?> task : tasks) task.join(); }
  public static <T extends ForkJoinTask<?>> Collection<T> invokeAll(Collection<T> tasks) { for (T task : tasks) task.join(); return tasks; }
  public boolean cancel(boolean interrupt) { return false; }
  public boolean isCancelled() { return false; }
  public boolean isDone() { return done; }
  public final boolean isCompletedAbnormally() { return failure != null; }
  public V get() throws InterruptedException, ExecutionException { try { return join(); } catch (RuntimeException | Error error) { throw new ExecutionException(error); } }
  public V get(long time, TimeUnit unit) throws InterruptedException, ExecutionException { return get(); }
  public V getRawResult() { return value; }
}`,
    RecursiveTask: `public abstract class RecursiveTask<V> extends ForkJoinTask<V> { protected abstract V compute(); final V work() { return compute(); } }`,
    RecursiveAction: `public abstract class RecursiveAction extends ForkJoinTask<Void> { protected abstract void compute(); final Void work() { compute(); return null; } }`,
    CountDownLatch: `public class CountDownLatch {
  private long count;
  public CountDownLatch(int count) { if (count < 0) throw new IllegalArgumentException("count < 0"); this.count = count; }
  public synchronized void countDown() { if (count > 0 && --count == 0) notifyAll(); }
  public synchronized long getCount() { return count; }
  public synchronized void await() throws InterruptedException { while (count > 0) wait(); }
  public synchronized boolean await(long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (count > 0) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) return false;
      wait(left);
    }
    return true;
  }
  @Override public String toString() { return super.toString() + "[Count = " + count + "]"; }
}`,
    CyclicBarrier: `public class CyclicBarrier {
  private final int parties;
  private final Runnable action;
  private int missing, turn;
  private boolean broken;
  public CyclicBarrier(int parties) { this(parties, null); }
  public CyclicBarrier(int parties, Runnable action) { if (parties <= 0) throw new IllegalArgumentException(); this.parties = missing = parties; this.action = action; }
  public synchronized int await() throws InterruptedException, BrokenBarrierException {
    if (broken) throw new BrokenBarrierException();
    int index = --missing, mine = turn;
    if (index == 0) {
      try { if (action != null) action.run(); } catch (RuntimeException | Error error) { broken = true; notifyAll(); throw error; }
      missing = parties; turn++; notifyAll();
      return 0;
    }
    try { while (turn == mine && !broken) wait(); } catch (InterruptedException error) { broken = true; notifyAll(); throw error; }
    if (turn == mine) throw new BrokenBarrierException();
    return index;
  }
  public int await(long time, TimeUnit unit) throws InterruptedException, BrokenBarrierException { return await(); }
  public int getParties() { return parties; }
  public synchronized int getNumberWaiting() { return parties - missing; }
  public synchronized boolean isBroken() { return broken; }
  public synchronized void reset() { if (missing < parties) broken = true; notifyAll(); missing = parties; turn++; broken = false; }
}`,
    Semaphore: `public class Semaphore {
  private int permits;
  private final boolean fair;
  public Semaphore(int permits) { this(permits, false); }
  public Semaphore(int permits, boolean fair) { this.permits = permits; this.fair = fair; }
  public void acquire() throws InterruptedException { acquire(1); }
  public synchronized void acquire(int count) throws InterruptedException { while (permits < count) wait(); permits -= count; }
  public synchronized void acquireUninterruptibly() { while (permits < 1) try { wait(); } catch (InterruptedException error) { } permits--; }
  public boolean tryAcquire() { return tryAcquire(1); }
  public synchronized boolean tryAcquire(int count) { if (permits < count) return false; permits -= count; return true; }
  public boolean tryAcquire(long time, TimeUnit unit) throws InterruptedException { return tryAcquire(1, time, unit); }
  public synchronized boolean tryAcquire(int count, long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (permits < count) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) return false;
      wait(left);
    }
    permits -= count;
    return true;
  }
  public void release() { release(1); }
  public synchronized void release(int count) { permits += count; notifyAll(); }
  public synchronized int availablePermits() { return permits; }
  public synchronized int drainPermits() { int found = permits; permits = 0; return found; }
  public boolean isFair() { return fair; }
  @Override public String toString() { return super.toString() + "[Permits = " + permits + "]"; }
}`,
    // A queue whose readers wait for an element, and whose writers wait for room.
    LinkedBlockingQueue: `public class LinkedBlockingQueue<E> extends AbstractQueue<E> implements BlockingQueue<E> {
  protected Queue<E> items = new LinkedList<>();
  private final int capacity;
  public LinkedBlockingQueue() { this(Integer.MAX_VALUE); }
  public LinkedBlockingQueue(int capacity) { if (capacity <= 0) throw new IllegalArgumentException(); this.capacity = capacity; }
  public LinkedBlockingQueue(Collection<? extends E> values) { this(); addAll(values); }
  public synchronized boolean offer(E value) { Objects.requireNonNull(value); if (items.size() >= capacity) return false; items.add(value); notifyAll(); return true; }
  public synchronized void put(E value) throws InterruptedException { Objects.requireNonNull(value); while (items.size() >= capacity) wait(); items.add(value); notifyAll(); }
  public synchronized boolean offer(E value, long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (items.size() >= capacity) { long left = end - System.currentTimeMillis(); if (left <= 0) return false; wait(left); }
    return offer(value);
  }
  public synchronized E take() throws InterruptedException { while (items.isEmpty()) wait(); return poll(); }
  public synchronized E poll(long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (items.isEmpty()) { long left = end - System.currentTimeMillis(); if (left <= 0) return null; wait(left); }
    return poll();
  }
  public synchronized E poll() { E value = items.poll(); if (value != null) notifyAll(); return value; }
  public synchronized E peek() { return items.peek(); }
  public synchronized int size() { return items.size(); }
  public synchronized int remainingCapacity() { return capacity == Integer.MAX_VALUE ? capacity : capacity - items.size(); }
  public synchronized boolean remove(Object value) { boolean found = items.remove(value); if (found) notifyAll(); return found; }
  public synchronized void clear() { items.clear(); notifyAll(); }
  public int drainTo(Collection<? super E> other) { return drainTo(other, Integer.MAX_VALUE); }
  public synchronized int drainTo(Collection<? super E> other, int most) { int n = 0; for (; n < most && !items.isEmpty(); n++) other.add(items.poll()); if (n > 0) notifyAll(); return n; }
  public synchronized Iterator<E> iterator() { return new ArrayList<>(items).iterator(); }
}`,
    PriorityBlockingQueue: `public class PriorityBlockingQueue<E> extends LinkedBlockingQueue<E> {
  public PriorityBlockingQueue() { items = new PriorityQueue<>(); }
  public PriorityBlockingQueue(int size) { this(); }
  public PriorityBlockingQueue(int size, Comparator<? super E> order) { items = new PriorityQueue<>(Math.max(1, size), order); }
}`,
    SynchronousQueue: `public class SynchronousQueue<E> extends LinkedBlockingQueue<E> {
  private int readers;
  public SynchronousQueue() { }
  public SynchronousQueue(boolean fair) { }
  @Override public synchronized boolean offer(E value) { return readers > items.size() && super.offer(value); }
  @Override public synchronized void put(E value) throws InterruptedException { items.add(value); notifyAll(); while (items.contains(value)) wait(); }
  @Override public synchronized E take() throws InterruptedException { readers++; try { return super.take(); } finally { readers--; } }
  @Override public synchronized E poll(long time, TimeUnit unit) throws InterruptedException { readers++; try { return super.poll(time, unit); } finally { readers--; } }
  @Override public int size() { return 0; }
  @Override public int remainingCapacity() { return 0; }
}`,
    ConcurrentLinkedQueue: `public class ConcurrentLinkedQueue<E> extends AbstractQueue<E> {
  private final LinkedList<E> items = new LinkedList<>();
  public ConcurrentLinkedQueue() { }
  public ConcurrentLinkedQueue(Collection<? extends E> values) { addAll(values); }
  public boolean offer(E value) { return items.add(Objects.requireNonNull(value)); }
  public E poll() { return items.poll(); }
  public E peek() { return items.peek(); }
  public int size() { return items.size(); }
  public boolean remove(Object value) { return items.remove(value); }
  public Iterator<E> iterator() { return new ArrayList<>(items).iterator(); }
}`,
    ConcurrentLinkedDeque: `public class ConcurrentLinkedDeque<E> extends ArrayDeque<E> {
  public ConcurrentLinkedDeque() { }
  public ConcurrentLinkedDeque(Collection<? extends E> values) { super(values); }
}`,
    ConcurrentSkipListMap: `public class ConcurrentSkipListMap<K, V> extends TreeMap<K, V> implements ConcurrentMap<K, V> {
  public ConcurrentSkipListMap() { }
  public ConcurrentSkipListMap(Comparator<? super K> order) { super(order); }
  public ConcurrentSkipListMap(Map<? extends K, ? extends V> values) { putAll(values); }
  @Override public V putIfAbsent(K key, V value) { V old = get(key); if (old == null) put(key, value); return old; }
  @Override public boolean remove(Object key, Object value) { if (!containsKey(key) || !Objects.equals(get(key), value)) return false; remove(key); return true; }
  @Override public V replace(K key, V value) { return containsKey(key) ? put(key, value) : null; }
  @Override public boolean replace(K key, V old, V value) { if (!containsKey(key) || !Objects.equals(get(key), old)) return false; put(key, value); return true; }
}`,
    ConcurrentSkipListSet: `public class ConcurrentSkipListSet<E> extends TreeSet<E> {
  public ConcurrentSkipListSet() { }
  public ConcurrentSkipListSet(Comparator<? super E> order) { super(order); }
  public ConcurrentSkipListSet(Collection<? extends E> values) { super(values); }
}`,
    CopyOnWriteArraySet: `public class CopyOnWriteArraySet<E> extends AbstractSet<E> {
  private final CopyOnWriteArrayList<E> items = new CopyOnWriteArrayList<>();
  public CopyOnWriteArraySet() { }
  public CopyOnWriteArraySet(Collection<? extends E> values) { addAll(values); }
  @Override public boolean add(E value) { return !items.contains(value) && items.add(value); }
  @Override public boolean remove(Object value) { return items.remove(value); }
  @Override public boolean contains(Object value) { return items.contains(value); }
  public Iterator<E> iterator() { return items.iterator(); }
  public int size() { return items.size(); }
}`,
    ThreadLocalRandom: `public class ThreadLocalRandom extends Random {
  private static ThreadLocalRandom only;
  private ThreadLocalRandom() { }
  public static ThreadLocalRandom current() { if (only == null) only = new ThreadLocalRandom(); return only; }
  @Override public int nextInt(int from, int to) { if (from >= to) throw new IllegalArgumentException("bound must be greater than origin"); return (int) (from + (long) (nextDouble() * ((long) to - from))); }
  @Override public long nextLong(long to) { return nextLong(0, to); }
  @Override public long nextLong(long from, long to) { if (from >= to) throw new IllegalArgumentException("bound must be greater than origin"); return from + Math.floorMod(super.nextLong(), to - from); }
  @Override public double nextDouble(double to) { return nextDouble() * to; }
  @Override public double nextDouble(double from, double to) { return from + nextDouble() * (to - from); }
}`,
    CompletionStage: `public interface CompletionStage<T> { CompletableFuture<T> toCompletableFuture(); }`,
    CompletableFuture: `public class CompletableFuture<T> implements Future<T>, CompletionStage<T> {
  private T value;
  private Throwable failure;
  private boolean done;
  private List<Runnable> after = new ArrayList<>();
  public static <U> CompletableFuture<U> supplyAsync(Supplier<U> work) { return supplyAsync(work, ForkJoinPool.commonPool()); }
  public static <U> CompletableFuture<U> supplyAsync(Supplier<U> work, Executor place) {
    CompletableFuture<U> out = new CompletableFuture<>();
    place.execute(() -> { try { out.complete(work.get()); } catch (Throwable error) { out.fail(error); } });
    return out;
  }
  public static CompletableFuture<Void> runAsync(Runnable work) { return runAsync(work, ForkJoinPool.commonPool()); }
  public static CompletableFuture<Void> runAsync(Runnable work, Executor place) { return supplyAsync(() -> { work.run(); return null; }, place); }
  public static <U> CompletableFuture<U> completedFuture(U value) { CompletableFuture<U> out = new CompletableFuture<>(); out.complete(value); return out; }
  public static <U> CompletableFuture<U> failedFuture(Throwable error) { CompletableFuture<U> out = new CompletableFuture<>(); out.completeExceptionally(error); return out; }
  private boolean finish(T found, Throwable error) {
    List<Runnable> next;
    synchronized (this) {
      if (done) return false;
      value = found; failure = error; done = true; next = after; after = null;
      notifyAll();
    }
    for (Runnable work : next) work.run();
    return true;
  }
  public boolean complete(T found) { return finish(found, null); }
  public boolean completeExceptionally(Throwable error) { return finish(null, Objects.requireNonNull(error)); }
  private void fail(Throwable error) { finish(null, error instanceof CompletionException || error instanceof CancellationException ? error : new CompletionException(error)); }
  private void then(Runnable work) { synchronized (this) { if (!done) { after.add(work); return; } } work.run(); }
  // What follows: work receives the value and the error, and its result completes the new future.
  private <U> CompletableFuture<U> next(Executor place, BiFunction<T, Throwable, U> work, boolean always) {
    CompletableFuture<U> out = new CompletableFuture<>();
    Runnable step = () -> {
      if (failure != null && !always) { out.fail(failure); return; }
      try { out.complete(work.apply(value, failure)); } catch (Throwable error) { out.fail(error); }
    };
    then(place == null ? step : () -> place.execute(step));
    return out;
  }
  private static Executor common() { return ForkJoinPool.commonPool(); }
  public <U> CompletableFuture<U> thenApply(Function<? super T, ? extends U> work) { return next(null, (v, e) -> work.apply(v), false); }
  public <U> CompletableFuture<U> thenApplyAsync(Function<? super T, ? extends U> work) { return thenApplyAsync(work, common()); }
  public <U> CompletableFuture<U> thenApplyAsync(Function<? super T, ? extends U> work, Executor place) { return next(place, (v, e) -> work.apply(v), false); }
  public CompletableFuture<Void> thenAccept(Consumer<? super T> work) { return next(null, (v, e) -> { work.accept(v); return null; }, false); }
  public CompletableFuture<Void> thenAcceptAsync(Consumer<? super T> work) { return thenAcceptAsync(work, common()); }
  public CompletableFuture<Void> thenAcceptAsync(Consumer<? super T> work, Executor place) { return next(place, (v, e) -> { work.accept(v); return null; }, false); }
  public CompletableFuture<Void> thenRun(Runnable work) { return next(null, (v, e) -> { work.run(); return null; }, false); }
  public CompletableFuture<Void> thenRunAsync(Runnable work) { return next(common(), (v, e) -> { work.run(); return null; }, false); }
  public <U> CompletableFuture<U> handle(BiFunction<? super T, Throwable, ? extends U> work) { return next(null, (v, e) -> work.apply(v, e), true); }
  public <U> CompletableFuture<U> handleAsync(BiFunction<? super T, Throwable, ? extends U> work) { return next(common(), (v, e) -> work.apply(v, e), true); }
  public CompletableFuture<T> exceptionally(Function<Throwable, ? extends T> work) { return next(null, (v, e) -> e == null ? v : work.apply(e), true); }
  public CompletableFuture<T> whenComplete(BiConsumer<? super T, ? super Throwable> work) {
    CompletableFuture<T> out = new CompletableFuture<>();
    then(() -> {
      try { work.accept(value, failure); } catch (Throwable error) { if (failure == null) { out.fail(error); return; } }
      if (failure != null) out.fail(failure); else out.complete(value);
    });
    return out;
  }
  public CompletableFuture<T> whenCompleteAsync(BiConsumer<? super T, ? super Throwable> work) { return whenComplete(work); }
  public <U> CompletableFuture<U> thenCompose(Function<? super T, ? extends CompletionStage<U>> work) {
    CompletableFuture<U> out = new CompletableFuture<>();
    then(() -> {
      if (failure != null) { out.fail(failure); return; }
      try { CompletableFuture<U> inner = work.apply(value).toCompletableFuture(); inner.then(() -> { if (inner.failure != null) out.fail(inner.failure); else out.complete(inner.value); }); } catch (Throwable error) { out.fail(error); }
    });
    return out;
  }
  public <U> CompletableFuture<U> thenComposeAsync(Function<? super T, ? extends CompletionStage<U>> work) { return thenCompose(work); }
  public <U, V> CompletableFuture<V> thenCombine(CompletionStage<? extends U> other, BiFunction<? super T, ? super U, ? extends V> work) {
    CompletableFuture<? extends U> second = other.toCompletableFuture();
    return thenCompose(a -> { CompletableFuture<V> out = second.next(null, (b, e) -> work.apply(a, b), false); return out; });
  }
  public <U, V> CompletableFuture<V> thenCombineAsync(CompletionStage<? extends U> other, BiFunction<? super T, ? super U, ? extends V> work) { return thenCombine(other, work); }
  public <U> CompletableFuture<Void> thenAcceptBoth(CompletionStage<? extends U> other, BiConsumer<? super T, ? super U> work) { return thenCombine(other, (a, b) -> { work.accept(a, b); return null; }); }
  public static CompletableFuture<Void> allOf(CompletableFuture<?>... all) {
    CompletableFuture<Void> out = new CompletableFuture<>();
    int[] missing = {all.length};
    Throwable[] first = {null};
    if (all.length == 0) out.complete(null);
    for (CompletableFuture<?> one : all) one.then(() -> { if (one.failure != null && first[0] == null) first[0] = one.failure; if (--missing[0] == 0) { if (first[0] != null) out.fail(first[0]); else out.complete(null); } });
    return out;
  }
  public static CompletableFuture<Object> anyOf(CompletableFuture<?>... all) {
    CompletableFuture<Object> out = new CompletableFuture<>();
    for (CompletableFuture<?> one : all) one.then(() -> { if (one.failure != null) out.fail(one.failure); else out.complete(one.value); });
    return out;
  }
  public CompletableFuture<T> toCompletableFuture() { return this; }
  public synchronized T join() {
    while (!done) try { wait(); } catch (InterruptedException error) { }
    if (failure instanceof CancellationException) throw (CancellationException) failure;
    if (failure instanceof CompletionException) throw (CompletionException) failure;
    if (failure != null) throw new CompletionException(failure);
    return value;
  }
  private T answer() throws ExecutionException {
    if (failure instanceof CancellationException) throw (CancellationException) failure;
    if (failure != null) throw new ExecutionException(failure instanceof CompletionException && failure.getCause() != null ? failure.getCause() : failure);
    return value;
  }
  public synchronized T get() throws InterruptedException, ExecutionException { while (!done) wait(); return answer(); }
  public synchronized T get(long time, TimeUnit unit) throws InterruptedException, ExecutionException, TimeoutException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (!done) { long left = end - System.currentTimeMillis(); if (left <= 0) throw new TimeoutException(); wait(left); }
    return answer();
  }
  public T getNow(T other) { return done ? join() : other; }
  private void later(long time, TimeUnit unit, Runnable work) {
    Thread clock = new Thread(() -> { try { unit.sleep(time); } catch (InterruptedException error) { return; } work.run(); }, "CompletableFutureDelayScheduler");
    clock.setDaemon(true); clock.start();
  }
  public CompletableFuture<T> orTimeout(long time, TimeUnit unit) { later(time, unit, () -> completeExceptionally(new TimeoutException())); return this; }
  public CompletableFuture<T> completeOnTimeout(T other, long time, TimeUnit unit) { later(time, unit, () -> complete(other)); return this; }
  public boolean cancel(boolean interrupt) { return finish(null, new CancellationException()) || isCancelled(); }
  public boolean isCancelled() { return failure instanceof CancellationException; }
  public boolean isDone() { return done; }
  public boolean isCompletedExceptionally() { return done && failure != null; }
  @Override public String toString() { return super.toString() + (!done ? "[Not completed]" : failure != null ? "[Completed exceptionally: " + failure + "]" : "[Completed normally]"); }
}`,
  },
  [LOCKS]: {
    Condition: `public interface Condition {
  void await() throws InterruptedException;
  boolean await(long time, TimeUnit unit) throws InterruptedException;
  void awaitUninterruptibly();
  void signal();
  void signalAll();
}`,
    Lock: `public interface Lock {
  void lock();
  void lockInterruptibly() throws InterruptedException;
  boolean tryLock();
  boolean tryLock(long time, TimeUnit unit) throws InterruptedException;
  void unlock();
  Condition newCondition();
}`,
    ReadWriteLock: `public interface ReadWriteLock { Lock readLock(); Lock writeLock(); }`,
    ReentrantLock: `public class ReentrantLock implements Lock {
  private Thread owner;
  private int holds, waiting;
  private final boolean fair;
  public ReentrantLock() { this(false); }
  public ReentrantLock(boolean fair) { this.fair = fair; }
  public synchronized void lock() { while (!tryLock()) { waiting++; try { wait(); } catch (InterruptedException error) { Thread.currentThread().interrupt(); } finally { waiting--; } } }
  public synchronized void lockInterruptibly() throws InterruptedException { while (!tryLock()) { waiting++; try { wait(); } finally { waiting--; } } }
  public synchronized boolean tryLock() {
    if (holds > 0 && owner != Thread.currentThread()) return false;
    owner = Thread.currentThread(); holds++;
    return true;
  }
  public synchronized boolean tryLock(long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (!tryLock()) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) return false;
      waiting++; try { wait(left); } finally { waiting--; }
    }
    return true;
  }
  public synchronized void unlock() {
    if (owner != Thread.currentThread()) throw new IllegalMonitorStateException();
    if (--holds == 0) { owner = null; notify(); }
  }
  public boolean isLocked() { return holds > 0; }
  public boolean isHeldByCurrentThread() { return owner == Thread.currentThread(); }
  public int getHoldCount() { return owner == Thread.currentThread() ? holds : 0; }
  public boolean hasQueuedThreads() { return waiting > 0; }
  public int getQueueLength() { return waiting; }
  public boolean isFair() { return fair; }
  @Override public String toString() { return super.toString() + (owner == null ? "[Unlocked]" : "[Locked by thread " + owner.getName() + "]"); }
  public Condition newCondition() {
    return new Condition() {
      private final LinkedList<boolean[]> waiters = new LinkedList<>();
      private boolean pause(long left) throws InterruptedException {
        if (owner != Thread.currentThread()) throw new IllegalMonitorStateException();
        boolean[] called = {false};
        waiters.add(called);
        int kept = holds; holds = 1; unlock();
        long end = System.currentTimeMillis() + left;
        try {
          synchronized (called) {
            while (!called[0]) {
              long rest = left == 0 ? 0 : end - System.currentTimeMillis();
              if (left != 0 && rest <= 0) return false;
              called.wait(rest);
            }
          }
          return true;
        } finally { waiters.remove(called); lock(); holds = kept; }
      }
      public void await() throws InterruptedException { pause(0); }
      public boolean await(long time, TimeUnit unit) throws InterruptedException { return pause(Math.max(1, unit.toMillis(time))); }
      public void awaitUninterruptibly() { try { pause(0); } catch (InterruptedException error) { } }
      public void signal() {
        if (owner != Thread.currentThread()) throw new IllegalMonitorStateException();
        if (waiters.isEmpty()) return;
        boolean[] called = waiters.removeFirst();
        synchronized (called) { called[0] = true; called.notifyAll(); }
      }
      public void signalAll() { signal(); while (!waiters.isEmpty()) signal(); }
    };
  }
}`,
    ReentrantReadWriteLock: `public class ReentrantReadWriteLock implements ReadWriteLock {
  private int readers;
  private final ReentrantLock writer = new ReentrantLock();
  public ReentrantReadWriteLock() { }
  public ReentrantReadWriteLock(boolean fair) { }
  private final class Side implements Lock {
    private final boolean writes;
    Side(boolean writes) { this.writes = writes; }
    public boolean tryLock() {
      synchronized (writer) {
        if (writer.isLocked() && !writer.isHeldByCurrentThread() || writes && readers > 0 && !writer.isHeldByCurrentThread()) return false;
        if (writes) return writer.tryLock();
        readers++;
        return true;
      }
    }
    public void lock() { synchronized (writer) { while (!tryLock()) try { writer.wait(); } catch (InterruptedException error) { } } }
    public void lockInterruptibly() throws InterruptedException { synchronized (writer) { while (!tryLock()) writer.wait(); } }
    public boolean tryLock(long time, TimeUnit unit) throws InterruptedException {
      long end = System.currentTimeMillis() + unit.toMillis(time);
      synchronized (writer) { while (!tryLock()) { long left = end - System.currentTimeMillis(); if (left <= 0) return false; writer.wait(left); } }
      return true;
    }
    public void unlock() {
      synchronized (writer) {
        if (writes) writer.unlock();
        else { if (readers <= 0) throw new IllegalMonitorStateException("attempt to unlock read lock, not locked by current thread"); readers--; }
        writer.notifyAll();
      }
    }
    public Condition newCondition() { if (!writes) throw new UnsupportedOperationException(); return writer.newCondition(); }
  }
  private final Side reading = new Side(false), writing = new Side(true);
  public Lock readLock() { return reading; }
  public Lock writeLock() { return writing; }
  public int getReadLockCount() { return readers; }
  public boolean isWriteLocked() { return writer.isLocked(); }
}`,
  },
  [ATOMIC]: {
    LongAdder: `public class LongAdder extends Number {
  private long value;
  public void add(long more) { value += more; }
  public void increment() { value++; }
  public void decrement() { value--; }
  public long sum() { return value; }
  public void reset() { value = 0; }
  public long sumThenReset() { long found = value; value = 0; return found; }
  public int intValue() { return (int) value; }
  public long longValue() { return value; }
  public float floatValue() { return value; }
  public double doubleValue() { return value; }
  @Override public String toString() { return Long.toString(value); }
}`,
    AtomicIntegerArray: `public class AtomicIntegerArray {
  private final int[] values;
  public AtomicIntegerArray(int size) { values = new int[size]; }
  public AtomicIntegerArray(int[] values) { this.values = values.clone(); }
  public int length() { return values.length; }
  public int get(int i) { return values[i]; }
  public void set(int i, int value) { values[i] = value; }
  public int getAndSet(int i, int value) { int old = values[i]; values[i] = value; return old; }
  public boolean compareAndSet(int i, int old, int value) { if (values[i] != old) return false; values[i] = value; return true; }
  public int getAndAdd(int i, int more) { int old = values[i]; values[i] += more; return old; }
  public int addAndGet(int i, int more) { return values[i] += more; }
  public int getAndIncrement(int i) { return values[i]++; }
  public int incrementAndGet(int i) { return ++values[i]; }
  public int getAndDecrement(int i) { return values[i]--; }
  public int decrementAndGet(int i) { return --values[i]; }
  public int updateAndGet(int i, IntUnaryOperator change) { return values[i] = change.applyAsInt(values[i]); }
  public int accumulateAndGet(int i, int other, IntBinaryOperator change) { return values[i] = change.applyAsInt(values[i], other); }
  @Override public String toString() { return Arrays.toString(values); }
}`,
    AtomicLongArray: `public class AtomicLongArray {
  private final long[] values;
  public AtomicLongArray(int size) { values = new long[size]; }
  public AtomicLongArray(long[] values) { this.values = values.clone(); }
  public int length() { return values.length; }
  public long get(int i) { return values[i]; }
  public void set(int i, long value) { values[i] = value; }
  public long getAndAdd(int i, long more) { long old = values[i]; values[i] += more; return old; }
  public long addAndGet(int i, long more) { return values[i] += more; }
  public long getAndIncrement(int i) { return values[i]++; }
  public long incrementAndGet(int i) { return ++values[i]; }
  public boolean compareAndSet(int i, long old, long value) { if (values[i] != old) return false; values[i] = value; return true; }
  @Override public String toString() { return Arrays.toString(values); }
}`,
  },
  'labj/util/': {
    TimerTask: `public abstract class TimerTask implements Runnable {
  long at, every;
  boolean given, stopped;
  protected TimerTask() { }
  public abstract void run();
  public boolean cancel() { boolean waiting = given && !stopped; stopped = true; return waiting; }
  public long scheduledExecutionTime() { return every < 0 ? at + every : at - every; }
}`,
    // The one of TeaVM is not a thread, and the program ends without it.
    Timer: `public class Timer {
  private static int count;
  private final PriorityQueue<TimerTask> queue = new PriorityQueue<>((a, b) -> Long.compare(a.at, b.at));
  private boolean over;
  public Timer() { this(false); }
  public Timer(boolean daemon) { this("Timer-" + count++, daemon); }
  public Timer(String name) { this(name, false); }
  public Timer(String name, boolean daemon) { Thread thread = new Thread(this::serve, name); thread.setDaemon(daemon); thread.start(); }
  private void serve() {
    try {
      for (;;) {
        TimerTask task;
        synchronized (queue) {
          while (queue.isEmpty() && !over) queue.wait();
          if (over) return;
          long left = queue.peek().at - System.currentTimeMillis();
          if (left > 0 && !queue.peek().stopped) { queue.wait(left); continue; }
          task = queue.poll();
          if (task.stopped) continue;
          if (task.every == 0) task.stopped = true;
          else { task.at = task.every > 0 ? task.at + task.every : System.currentTimeMillis() - task.every; queue.add(task); }
        }
        task.run();
      }
    } catch (InterruptedException error) { } finally { cancel(); }
  }
  private void add(TimerTask task, long at, long every) {
    synchronized (queue) {
      if (over) throw new IllegalStateException("Timer already cancelled.");
      if (task.given || task.stopped) throw new IllegalStateException("Task already scheduled or cancelled");
      task.given = true; task.at = at; task.every = every;
      queue.add(task); queue.notify();
    }
  }
  private static long after(long delay) { if (delay < 0) throw new IllegalArgumentException("Negative delay."); return System.currentTimeMillis() + delay; }
  private static long each(long period) { if (period <= 0) throw new IllegalArgumentException("Non-positive period."); return period; }
  public void schedule(TimerTask task, long delay) { add(task, after(delay), 0); }
  public void schedule(TimerTask task, Date time) { add(task, time.getTime(), 0); }
  public void schedule(TimerTask task, long delay, long period) { add(task, after(delay), -each(period)); }
  public void scheduleAtFixedRate(TimerTask task, long delay, long period) { add(task, after(delay), each(period)); }
  public void cancel() { synchronized (queue) { over = true; queue.clear(); queue.notify(); } }
  public int purge() { synchronized (queue) { int before = queue.size(); queue.removeIf(task -> task.stopped); return before - queue.size(); } }
}`,
    HexFormat: `public final class HexFormat {
  private final String delimiter, prefix, suffix;
  private final boolean upper;
  private HexFormat(String delimiter, String prefix, String suffix, boolean upper) { this.delimiter = delimiter; this.prefix = prefix; this.suffix = suffix; this.upper = upper; }
  public static HexFormat of() { return new HexFormat("", "", "", false); }
  public static HexFormat ofDelimiter(String delimiter) { return new HexFormat(delimiter, "", "", false); }
  public HexFormat withDelimiter(String value) { return new HexFormat(value, prefix, suffix, upper); }
  public HexFormat withPrefix(String value) { return new HexFormat(delimiter, value, suffix, upper); }
  public HexFormat withSuffix(String value) { return new HexFormat(delimiter, prefix, value, upper); }
  public HexFormat withUpperCase() { return new HexFormat(delimiter, prefix, suffix, true); }
  public HexFormat withLowerCase() { return new HexFormat(delimiter, prefix, suffix, false); }
  public String formatHex(byte[] bytes) { return formatHex(bytes, 0, bytes.length); }
  public String formatHex(byte[] bytes, int from, int to) {
    StringBuilder out = new StringBuilder();
    for (int i = from; i < to; i++) { if (i > from) out.append(delimiter); out.append(prefix).append(toHexDigits(bytes[i])).append(suffix); }
    return out.toString();
  }
  public byte[] parseHex(CharSequence text) {
    String all = text.toString();
    int step = delimiter.length() + prefix.length() + 2 + suffix.length();
    if (all.isEmpty()) return new byte[0];
    if ((all.length() + delimiter.length()) % step != 0) throw new IllegalArgumentException("string is incorrect length: " + all.length());
    byte[] out = new byte[(all.length() + delimiter.length()) / step];
    for (int i = 0; i < out.length; i++) { int at = i * step + prefix.length(); out[i] = (byte) (fromHexDigit(all.charAt(at)) << 4 | fromHexDigit(all.charAt(at + 1))); }
    return out;
  }
  private String digits(long value, int count) { StringBuilder out = new StringBuilder(); while (count-- > 0) out.append((upper ? "0123456789ABCDEF" : "0123456789abcdef").charAt((int) (value >>> 4 * count) & 15)); return out.toString(); }
  public String toHexDigits(byte value) { return digits(value, 2); }
  public String toHexDigits(char value) { return digits(value, 4); }
  public String toHexDigits(short value) { return digits(value, 4); }
  public String toHexDigits(int value) { return digits(value, 8); }
  public String toHexDigits(long value) { return digits(value, 16); }
  public String toHexDigits(long value, int count) { return digits(value, count); }
  public static boolean isHexDigit(int c) { return Character.digit((char) c, 16) >= 0; }
  public static int fromHexDigit(int c) { int value = Character.digit((char) c, 16); if (value < 0) throw new NumberFormatException("not a hexadecimal digit: \\"" + (char) c + "\\" = " + c); return value; }
  public static int fromHexDigits(CharSequence text) { return (int) Long.parseLong(text.toString(), 16); }
}`,
  },
  'labj/security/': {
    // The fingerprints of FIPS 180-4 and RFC 1321. The constants are the first bits of the roots of the first primes.
    MessageDigest: `public class MessageDigest {
  private final String name;
  private java.io.ByteArrayOutputStream given = new java.io.ByteArrayOutputStream();
  private MessageDigest(String name) { this.name = name; }
  public static MessageDigest getInstance(String name) throws java.security.NoSuchAlgorithmException {
    String known = name.toUpperCase();
    if (known.equals("SHA")) known = "SHA-1";
    if (!Arrays.asList("MD5", "SHA-1", "SHA-224", "SHA-256", "SHA-384", "SHA-512").contains(known.startsWith("SHA") && known.length() > 3 && known.charAt(3) != '-' ? known = "SHA-" + known.substring(3) : known)) throw new java.security.NoSuchAlgorithmException(name + " MessageDigest not available");
    return new MessageDigest(known);
  }
  public final String getAlgorithm() { return name; }
  public final int getDigestLength() { return name.equals("MD5") ? 16 : name.equals("SHA-1") ? 20 : Integer.parseInt(name.substring(4)) / 8; }
  public void reset() { given.reset(); }
  public void update(byte value) { given.write(value); }
  public void update(byte[] bytes) { given.write(bytes, 0, bytes.length); }
  public void update(byte[] bytes, int from, int count) { given.write(bytes, from, count); }
  public byte[] digest(byte[] bytes) { update(bytes); return digest(); }
  public byte[] digest() {
    byte[] text = given.toByteArray();
    reset();
    byte[] out = name.equals("MD5") ? md5(text) : name.equals("SHA-1") ? sha1(text) : getDigestLength() > 32 ? sha512(text) : sha256(text);
    return Arrays.copyOf(out, getDigestLength());
  }
  public static boolean isEqual(byte[] a, byte[] b) {
    if (a == b) return true;
    if (a == null || b == null || a.length != b.length) return false;
    int different = 0;
    for (int i = 0; i < a.length; i++) different |= a[i] ^ b[i];
    return different == 0;
  }
  @Override public String toString() { return name + " Message Digest from SUN, <initialized>\\n"; }
  // The text, a bit at 1, zeros, and its length in bits at the end of the last block.
  private static byte[] padded(byte[] text, int block, boolean little) {
    int size = block / 8;
    byte[] out = Arrays.copyOf(text, (text.length + size + block) / block * block);
    out[text.length] = (byte) 0x80;
    long bits = text.length * 8L;
    for (int i = 0; i < 8; i++) out[little ? out.length - 8 + i : out.length - 1 - i] = (byte) (bits >>> 8 * i);
    return out;
  }
  private static byte[] bytes(int[] words, boolean little) {
    byte[] out = new byte[words.length * 4];
    for (int i = 0; i < out.length; i++) out[i] = (byte) (words[i / 4] >>> 8 * (little ? i % 4 : 3 - i % 4));
    return out;
  }
  private static int word(byte[] text, int at, boolean little) {
    int a = text[at] & 255, b = text[at + 1] & 255, c = text[at + 2] & 255, d = text[at + 3] & 255;
    return little ? d << 24 | c << 16 | b << 8 | a : a << 24 | b << 16 | c << 8 | d;
  }
  private static final int[] TURNS = {7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21};
  private static byte[] md5(byte[] given) {
    byte[] text = padded(given, 64, true);
    int[] h = {0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476};
    for (int from = 0; from < text.length; from += 64) {
      int a = h[0], b = h[1], c = h[2], d = h[3];
      for (int i = 0; i < 64; i++) {
        int f = i < 16 ? b & c | ~b & d : i < 32 ? d & b | ~d & c : i < 48 ? b ^ c ^ d : c ^ (b | ~d);
        int g = i < 16 ? i : i < 32 ? 5 * i + 1 & 15 : i < 48 ? 3 * i + 5 & 15 : 7 * i & 15;
        int sum = a + f + (int) (long) Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296.0) + word(text, from + 4 * g, true);
        a = d; d = c; c = b; b += Integer.rotateLeft(sum, TURNS[i / 16 * 4 + i % 4]);
      }
      h[0] += a; h[1] += b; h[2] += c; h[3] += d;
    }
    return bytes(h, true);
  }
  private static byte[] sha1(byte[] given) {
    byte[] text = padded(given, 64, false);
    int[] h = {0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0}, w = new int[80];
    for (int from = 0; from < text.length; from += 64) {
      for (int i = 0; i < 80; i++) w[i] = i < 16 ? word(text, from + 4 * i, false) : Integer.rotateLeft(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      int a = h[0], b = h[1], c = h[2], d = h[3], e = h[4];
      for (int i = 0; i < 80; i++) {
        int f = i < 20 ? (b & c | ~b & d) + 0x5a827999 : i < 40 ? (b ^ c ^ d) + 0x6ed9eba1 : i < 60 ? (b & c | b & d | c & d) + 0x8f1bbcdc : (b ^ c ^ d) + 0xca62c1d6;
        int sum = Integer.rotateLeft(a, 5) + f + e + w[i];
        e = d; d = c; c = Integer.rotateLeft(b, 30); b = a; a = sum;
      }
      h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e;
    }
    return bytes(h, false);
  }
  private static int[] primes(int count) {
    int[] out = new int[count];
    for (int n = 2, found = 0; found < count; n++) { boolean prime = true; for (int i = 0; i < found && prime; i++) prime = n % out[i] != 0; if (prime) out[found++] = n; }
    return out;
  }
  // The first 64 bits after the point of the square root, or of the cube root, of a number.
  private static long root(int number, int degree) {
    java.math.BigInteger value = java.math.BigInteger.valueOf(number).shiftLeft(64 * degree), low = java.math.BigInteger.ZERO, high = java.math.BigInteger.ONE.shiftLeft(70);
    while (high.subtract(low).compareTo(java.math.BigInteger.ONE) > 0) { java.math.BigInteger middle = low.add(high).shiftRight(1); if (middle.pow(degree).compareTo(value) <= 0) low = middle; else high = middle; }
    return low.longValue();
  }
  private static long[] constants;
  private static long[] constants() { if (constants == null) { int[] first = primes(80); constants = new long[80]; for (int i = 0; i < 80; i++) constants[i] = root(first[i], 3); } return constants; }
  // The first 8 values: SHA-224 and SHA-384 begin with the primes from the ninth to the sixteenth.
  private long[] start() { int[] first = primes(16); long[] out = new long[8]; int from = name.equals("SHA-224") || name.equals("SHA-384") ? 8 : 0; for (int i = 0; i < 8; i++) out[i] = root(first[from + i], 2); return out; }
  private byte[] sha256(byte[] given) {
    byte[] text = padded(given, 64, false);
    long[] k = constants(), start = start();
    int[] h = new int[8], w = new int[64], v;
    for (int i = 0; i < 8; i++) h[i] = (int) (name.equals("SHA-224") ? start[i] : start[i] >>> 32);
    for (int from = 0; from < text.length; from += 64) {
      for (int i = 0; i < 64; i++) w[i] = i < 16 ? word(text, from + 4 * i, false)
        : w[i - 16] + (Integer.rotateRight(w[i - 15], 7) ^ Integer.rotateRight(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 7] + (Integer.rotateRight(w[i - 2], 17) ^ Integer.rotateRight(w[i - 2], 19) ^ w[i - 2] >>> 10);
      v = h.clone();
      for (int i = 0; i < 64; i++) {
        int one = v[7] + (Integer.rotateRight(v[4], 6) ^ Integer.rotateRight(v[4], 11) ^ Integer.rotateRight(v[4], 25)) + (v[4] & v[5] ^ ~v[4] & v[6]) + (int) (k[i] >>> 32) + w[i];
        int two = (Integer.rotateRight(v[0], 2) ^ Integer.rotateRight(v[0], 13) ^ Integer.rotateRight(v[0], 22)) + (v[0] & v[1] ^ v[0] & v[2] ^ v[1] & v[2]);
        for (int j = 7; j > 0; j--) v[j] = v[j - 1];
        v[4] += one; v[0] = one + two;
      }
      for (int i = 0; i < 8; i++) h[i] += v[i];
    }
    return bytes(h, false);
  }
  private byte[] sha512(byte[] given) {
    byte[] text = padded(given, 128, false);
    long[] k = constants(), h = start(), w = new long[80], v;
    for (int from = 0; from < text.length; from += 128) {
      for (int i = 0; i < 80; i++) w[i] = i < 16 ? (long) word(text, from + 8 * i, false) << 32 | word(text, from + 8 * i + 4, false) & 0xffffffffL
        : w[i - 16] + (Long.rotateRight(w[i - 15], 1) ^ Long.rotateRight(w[i - 15], 8) ^ w[i - 15] >>> 7) + w[i - 7] + (Long.rotateRight(w[i - 2], 19) ^ Long.rotateRight(w[i - 2], 61) ^ w[i - 2] >>> 6);
      v = h.clone();
      for (int i = 0; i < 80; i++) {
        long one = v[7] + (Long.rotateRight(v[4], 14) ^ Long.rotateRight(v[4], 18) ^ Long.rotateRight(v[4], 41)) + (v[4] & v[5] ^ ~v[4] & v[6]) + k[i] + w[i];
        long two = (Long.rotateRight(v[0], 28) ^ Long.rotateRight(v[0], 34) ^ Long.rotateRight(v[0], 39)) + (v[0] & v[1] ^ v[0] & v[2] ^ v[1] & v[2]);
        for (int j = 7; j > 0; j--) v[j] = v[j - 1];
        v[4] += one; v[0] = one + two;
      }
      for (int i = 0; i < 8; i++) h[i] += v[i];
    }
    int[] halves = new int[16];
    for (int i = 0; i < 16; i++) halves[i] = (int) (h[i / 2] >>> (i % 2 == 0 ? 32 : 0));
    return bytes(halves, false);
  }
}`,
  },
};

const SOURCES = new Map(
  Object.entries(LIBRARY).flatMap(([folder, classes]) =>
    Object.entries(classes).map(([name, text]) => [
      folder + name,
      { name, pack: folder.slice(4, -1).replaceAll('/', '.'), text: head(folder) + text },
    ]),
  ),
);
// Those that TeaVM has too, in a form that does not serve: an import of the whole package would bring in both.
const DOUBLE = new Set(['ThreadLocalRandom', 'Timer', 'TimerTask']);
const words = text => new Set(text.match(/[A-Za-z_]\w*/g));
// The sources that a program needs, by path. codes: its files, without comments and texts.
export function libraryFor(codes) {
  const own = new Set(
    codes.flatMap(code =>
      [...code.matchAll(/\b(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/g)].map(([, name]) => name),
    ),
  );
  const chosen = new Map();
  const waiting = [];
  const ask = (said, packs) => {
    for (const [path, item] of SOURCES)
      if (!chosen.has(path) && said.has(item.name) && packs(item.pack)) {
        chosen.set(path, item);
        waiting.push(item.text);
      }
  };
  // A class of the program wins over the one of the library with the same name.
  for (const code of codes)
    ask(new Set([...words(code)].filter(name => !own.has(name))), pack =>
      new RegExp(`\\bjava\\s*${pack.replaceAll('.', '\\s*\\.\\s*')}\\b`).test(code),
    );
  while (waiting.length) ask(words(waiting.pop()), () => true);
  if ([...codes, ...[...chosen.values()].map(({ text }) => text)].some(text => /\bThread\b/.test(text)))
    for (const path of [THREADS, 'labj/lang/IllegalThreadStateException'])
      chosen.set(path, SOURCES.get(path));
  return chosen;
}
// The program with the names of those classes. code: the same text without comments and strings, at the same places.
export function borrowed(text, code, chosen) {
  const names = new Map();
  const said = words(code);
  for (const { name, pack } of chosen.values()) names.set(pack, (names.get(pack) ?? new Set()).add(name));
  let out = '';
  let from = 0;
  for (const item of code.matchAll(/\bjava\s*((?:\.\s*\w+\s*)+)(\.\s*\*\s*;)?/g)) {
    const parts = item[1].replace(/\s/g, '').split('.').slice(1);
    const end = item.index + item[0].length;
    if (item[2]) {
      const pack = '.' + parts.join('.');
      // A package that TeaVM does not have at all is not there to be imported when no class of it is used.
      if (pack === '.util.concurrent.locks') {
        const start = names.has(pack) ? item.index : code.lastIndexOf('import', item.index);
        out += text.slice(from, start) + (names.has(pack) ? 'labj' : ' '.repeat(end - start));
        from = names.has(pack) ? start + 4 : end;
        continue;
      }
      if (!names.has(pack)) continue;
      out +=
        text.slice(from, end) +
        `import labj${pack}.*;` +
        [...names.get(pack)]
          .filter(name => DOUBLE.has(name) && said.has(name))
          .map(name => `import labj${pack}.${name};`)
          .join('');
      from = end;
    } else if (parts.some((name, k) => names.get('.' + parts.slice(0, k).join('.'))?.has(name))) {
      out += text.slice(from, item.index) + 'labj';
      from = item.index + 4;
    }
  }
  return out + text.slice(from);
}
// The names that the program shows: in a text, and in the bytes of the module.
export const returned = text => text.replace(/\blabj(?=[./](?:lang|util|security)[./])/g, 'java');
export function returnedBytes(module) {
  for (let at = 0; (at = module.indexOf(108, at)) >= 0; at++)
    if (
      module[at + 1] === 97 &&
      module[at + 2] === 98 &&
      module[at + 3] === 106 &&
      (module[at + 4] === 46 || module[at + 4] === 47)
    ) {
      module[at] = 106;
      module[at + 1] = 97;
      module[at + 2] = 118;
      module[at + 3] = 97;
    }
  return module;
}

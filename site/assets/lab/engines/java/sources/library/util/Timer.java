// The one of TeaVM is not a thread, and the program ends without it.
package labj.util;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class Timer {
  private static int count;
  private final PriorityQueue<TimerTask> queue = new PriorityQueue<>((a, b) -> Long.compare(a.at, b.at));
  private boolean over;
  public Timer() { this(false); }
  public Timer(boolean daemon) { this("Timer-" + count++, daemon); }
  public Timer(String name) { this(name, false); }
  public Timer(String name, boolean daemon) {
    Thread thread = new Thread(this::serve, name);
    thread.setDaemon(daemon);
    thread.start();
  }
  private void serve() {
    try {
      for (;;) {
        TimerTask task;
        synchronized (queue) {
          while (queue.isEmpty() && !over) queue.wait();
          if (over) return;
          long left = queue.peek().at - System.currentTimeMillis();
          if (left > 0 && !queue.peek().stopped) {
            queue.wait(left);
            continue;
          }
          task = queue.poll();
          if (task.stopped) continue;
          if (task.every == 0)
            task.stopped = true;
          else {
            task.at = task.every > 0 ? task.at + task.every : System.currentTimeMillis() - task.every;
            queue.add(task);
          }
        }
        task.run();
      }
    } catch (InterruptedException error) {
    } finally {
      cancel();
    }
  }
  private void add(TimerTask task, long at, long every) {
    synchronized (queue) {
      if (over) throw new IllegalStateException("Timer already cancelled.");
      if (task.given || task.stopped) throw new IllegalStateException("Task already scheduled or cancelled");
      task.given = true;
      task.at = at;
      task.every = every;
      queue.add(task);
      queue.notify();
    }
  }
  private static long after(long delay) {
    if (delay < 0) throw new IllegalArgumentException("Negative delay.");
    return System.currentTimeMillis() + delay;
  }
  private static long each(long period) {
    if (period <= 0) throw new IllegalArgumentException("Non-positive period.");
    return period;
  }
  public void schedule(TimerTask task, long delay) { add(task, after(delay), 0); }
  public void schedule(TimerTask task, Date time) { add(task, time.getTime(), 0); }
  public void schedule(TimerTask task, long delay, long period) { add(task, after(delay), -each(period)); }
  public void scheduleAtFixedRate(TimerTask task, long delay, long period) {
    add(task, after(delay), each(period));
  }
  public void cancel() {
    synchronized (queue) {
      over = true;
      queue.clear();
      queue.notify();
    }
  }
  public int purge() {
    synchronized (queue) {
      int before = queue.size();
      queue.removeIf(task -> task.stopped);
      return before - queue.size();
    }
  }
}

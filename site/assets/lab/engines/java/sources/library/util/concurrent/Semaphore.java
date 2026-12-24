package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class Semaphore {
  private int permits;
  private final boolean fair;
  public Semaphore(int permits) { this(permits, false); }
  public Semaphore(int permits, boolean fair) {
    this.permits = permits;
    this.fair = fair;
  }
  public void acquire() throws InterruptedException { acquire(1); }
  public synchronized void acquire(int count) throws InterruptedException {
    while (permits < count) wait();
    permits -= count;
  }
  public synchronized void acquireUninterruptibly() {
    while (permits < 1) try {
        wait();
      } catch (InterruptedException error) {
      }
    permits--;
  }
  public boolean tryAcquire() { return tryAcquire(1); }
  public synchronized boolean tryAcquire(int count) {
    if (permits < count) return false;
    permits -= count;
    return true;
  }
  public boolean tryAcquire(long time, TimeUnit unit) throws InterruptedException {
    return tryAcquire(1, time, unit);
  }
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
  public synchronized void release(int count) {
    permits += count;
    notifyAll();
  }
  public synchronized int availablePermits() { return permits; }
  public synchronized int drainPermits() {
    int found = permits;
    permits = 0;
    return found;
  }
  public boolean isFair() { return fair; }
  @Override
  public String toString() {
    return super.toString() + "[Permits = " + permits + "]";
  }
}

package labj.util.concurrent.locks;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ReentrantLock implements Lock {
  private Thread owner;
  private int holds, waiting;
  private final boolean fair;
  public ReentrantLock() { this(false); }
  public ReentrantLock(boolean fair) { this.fair = fair; }
  public synchronized void lock() {
    while (!tryLock()) {
      waiting++;
      try {
        wait();
      } catch (InterruptedException error) {
        Thread.currentThread().interrupt();
      } finally {
        waiting--;
      }
    }
  }
  public synchronized void lockInterruptibly() throws InterruptedException {
    while (!tryLock()) {
      waiting++;
      try {
        wait();
      } finally {
        waiting--;
      }
    }
  }
  public synchronized boolean tryLock() {
    if (holds > 0 && owner != Thread.currentThread()) return false;
    owner = Thread.currentThread();
    holds++;
    return true;
  }
  public synchronized boolean tryLock(long time, TimeUnit unit) throws InterruptedException {
    long end = System.currentTimeMillis() + unit.toMillis(time);
    while (!tryLock()) {
      long left = end - System.currentTimeMillis();
      if (left <= 0) return false;
      waiting++;
      try {
        wait(left);
      } finally {
        waiting--;
      }
    }
    return true;
  }
  public synchronized void unlock() {
    if (owner != Thread.currentThread()) throw new IllegalMonitorStateException();
    if (--holds == 0) {
      owner = null;
      notify();
    }
  }
  public boolean isLocked() { return holds > 0; }
  public boolean isHeldByCurrentThread() { return owner == Thread.currentThread(); }
  public int getHoldCount() { return owner == Thread.currentThread() ? holds : 0; }
  public boolean hasQueuedThreads() { return waiting > 0; }
  public int getQueueLength() { return waiting; }
  public boolean isFair() { return fair; }
  @Override
  public String toString() {
    return super.toString() + (owner == null ? "[Unlocked]" : "[Locked by thread " + owner.getName() + "]");
  }
  public Condition newCondition() {
    return new Condition() {
      private final LinkedList<boolean[]> waiters = new LinkedList<>();
      private boolean pause(long left) throws InterruptedException {
        if (owner != Thread.currentThread()) throw new IllegalMonitorStateException();
        boolean[] called = {false};
        waiters.add(called);
        int kept = holds;
        holds = 1;
        unlock();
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
        } finally {
          waiters.remove(called);
          lock();
          holds = kept;
        }
      }
      public void await() throws InterruptedException {
        pause(0);
      }
      public boolean await(long time, TimeUnit unit) throws InterruptedException {
        return pause(Math.max(1, unit.toMillis(time)));
      }
      public void awaitUninterruptibly() {
        try {
          pause(0);
        } catch (InterruptedException error) {
        }
      }
      public void signal() {
        if (owner != Thread.currentThread()) throw new IllegalMonitorStateException();
        if (waiters.isEmpty()) return;
        boolean[] called = waiters.removeFirst();
        synchronized (called) {
          called[0] = true;
          called.notifyAll();
        }
      }
      public void signalAll() {
        signal();
        while (!waiters.isEmpty()) signal();
      }
    };
  }
}

package labj.util.concurrent.locks;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class ReentrantReadWriteLock implements ReadWriteLock {
  private int readers;
  private final ReentrantLock writer = new ReentrantLock();
  public ReentrantReadWriteLock() {}
  public ReentrantReadWriteLock(boolean fair) {}
  private final class Side implements Lock {
    private final boolean writes;
    Side(boolean writes) { this.writes = writes; }
    public boolean tryLock() {
      synchronized (writer) {
        if (writer.isLocked() && !writer.isHeldByCurrentThread()
            || writes && readers > 0 && !writer.isHeldByCurrentThread())
          return false;
        if (writes) return writer.tryLock();
        readers++;
        return true;
      }
    }
    public void lock() {
      synchronized (writer) {
        while (!tryLock()) try {
            writer.wait();
          } catch (InterruptedException error) {
          }
      }
    }
    public void lockInterruptibly() throws InterruptedException {
      synchronized (writer) {
        while (!tryLock()) writer.wait();
      }
    }
    public boolean tryLock(long time, TimeUnit unit) throws InterruptedException {
      long end = System.currentTimeMillis() + unit.toMillis(time);
      synchronized (writer) {
        while (!tryLock()) {
          long left = end - System.currentTimeMillis();
          if (left <= 0) return false;
          writer.wait(left);
        }
      }
      return true;
    }
    public void unlock() {
      synchronized (writer) {
        if (writes)
          writer.unlock();
        else {
          if (readers <= 0)
            throw new IllegalMonitorStateException(
                "attempt to unlock read lock, not locked by current thread");
          readers--;
        }
        writer.notifyAll();
      }
    }
    public Condition newCondition() {
      if (!writes) throw new UnsupportedOperationException();
      return writer.newCondition();
    }
  }
  private final Side reading = new Side(false), writing = new Side(true);
  public Lock readLock() { return reading; }
  public Lock writeLock() { return writing; }
  public int getReadLockCount() { return readers; }
  public boolean isWriteLocked() { return writer.isLocked(); }
}

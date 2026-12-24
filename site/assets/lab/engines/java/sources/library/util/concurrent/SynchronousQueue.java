package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class SynchronousQueue<E> extends LinkedBlockingQueue<E> {
  private int readers;
  public SynchronousQueue() {}
  public SynchronousQueue(boolean fair) {}
  @Override
  public synchronized boolean offer(E value) {
    return readers > items.size() && super.offer(value);
  }
  @Override
  public synchronized void put(E value) throws InterruptedException {
    items.add(value);
    notifyAll();
    while (items.contains(value)) wait();
  }
  @Override
  public synchronized E take() throws InterruptedException {
    readers++;
    try {
      return super.take();
    } finally {
      readers--;
    }
  }
  @Override
  public synchronized E poll(long time, TimeUnit unit) throws InterruptedException {
    readers++;
    try {
      return super.poll(time, unit);
    } finally {
      readers--;
    }
  }
  @Override
  public int size() {
    return 0;
  }
  @Override
  public int remainingCapacity() {
    return 0;
  }
}

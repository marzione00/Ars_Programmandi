package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class CyclicBarrier {
  private final int parties;
  private final Runnable action;
  private int missing, turn;
  private boolean broken;
  public CyclicBarrier(int parties) { this(parties, null); }
  public CyclicBarrier(int parties, Runnable action) {
    if (parties <= 0) throw new IllegalArgumentException();
    this.parties = missing = parties;
    this.action = action;
  }
  public synchronized int await() throws InterruptedException, BrokenBarrierException {
    if (broken) throw new BrokenBarrierException();
    int index = --missing, mine = turn;
    if (index == 0) {
      try {
        if (action != null) action.run();
      } catch (RuntimeException | Error error) {
        broken = true;
        notifyAll();
        throw error;
      }
      missing = parties;
      turn++;
      notifyAll();
      return 0;
    }
    try {
      while (turn == mine && !broken) wait();
    } catch (InterruptedException error) {
      broken = true;
      notifyAll();
      throw error;
    }
    if (turn == mine) throw new BrokenBarrierException();
    return index;
  }
  public int await(long time, TimeUnit unit) throws InterruptedException, BrokenBarrierException {
    return await();
  }
  public int getParties() { return parties; }
  public synchronized int getNumberWaiting() { return parties - missing; }
  public synchronized boolean isBroken() { return broken; }
  public synchronized void reset() {
    if (missing < parties) broken = true;
    notifyAll();
    missing = parties;
    turn++;
    broken = false;
  }
}

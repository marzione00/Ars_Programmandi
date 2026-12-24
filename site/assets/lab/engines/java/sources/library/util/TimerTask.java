package labj.util;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public abstract class TimerTask implements Runnable {
  long at, every;
  boolean given, stopped;
  protected TimerTask() {}
  public abstract void run();
  public boolean cancel() {
    boolean waiting = given && !stopped;
    stopped = true;
    return waiting;
  }
  public long scheduledExecutionTime() { return every < 0 ? at + every : at - every; }
}

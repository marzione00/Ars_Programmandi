package labj.util.concurrent.locks;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface Lock {
  void lock();
  void lockInterruptibly() throws InterruptedException;
  boolean tryLock();
  boolean tryLock(long time, TimeUnit unit) throws InterruptedException;
  void unlock();
  Condition newCondition();
}

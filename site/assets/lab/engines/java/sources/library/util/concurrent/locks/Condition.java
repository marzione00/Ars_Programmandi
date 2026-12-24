package labj.util.concurrent.locks;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface Condition {
  void await() throws InterruptedException;
  boolean await(long time, TimeUnit unit) throws InterruptedException;
  void awaitUninterruptibly();
  void signal();
  void signalAll();
}

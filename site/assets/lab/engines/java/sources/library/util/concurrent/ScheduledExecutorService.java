package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface ScheduledExecutorService extends ExecutorService {
  ScheduledFuture<?> schedule(Runnable work, long delay, TimeUnit unit);
  <V> ScheduledFuture<V> schedule(Callable<V> work, long delay, TimeUnit unit);
  ScheduledFuture<?> scheduleAtFixedRate(Runnable work, long delay, long period, TimeUnit unit);
  ScheduledFuture<?> scheduleWithFixedDelay(Runnable work, long delay, long pause, TimeUnit unit);
}

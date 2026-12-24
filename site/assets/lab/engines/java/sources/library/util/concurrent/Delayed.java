package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface Delayed extends Comparable<Delayed> {
  long getDelay(TimeUnit unit);
}

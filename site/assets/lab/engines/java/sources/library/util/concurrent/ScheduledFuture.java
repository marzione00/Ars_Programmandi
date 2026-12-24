package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface ScheduledFuture<V> extends Delayed, Future<V> {}

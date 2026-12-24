package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface RejectedExecutionHandler {
  void rejectedExecution(Runnable work, ThreadPoolExecutor pool);
}

package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class RejectedExecutionException extends RuntimeException {
  public RejectedExecutionException() {}
  public RejectedExecutionException(String message) { super(message); }
}

package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class TimeoutException extends Exception {
  public TimeoutException() {}
  public TimeoutException(String message) { super(message); }
}

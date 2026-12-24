package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class BrokenBarrierException extends Exception {
  public BrokenBarrierException() {}
  public BrokenBarrierException(String message) { super(message); }
}

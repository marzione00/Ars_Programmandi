package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class CompletionException extends RuntimeException {
  public CompletionException(String message) { super(message); }
  public CompletionException(String message, Throwable cause) { super(message, cause); }
  public CompletionException(Throwable cause) { super(cause); }
}

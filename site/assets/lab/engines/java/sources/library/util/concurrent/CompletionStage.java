package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface CompletionStage<T> {
  CompletableFuture<T> toCompletableFuture();
}

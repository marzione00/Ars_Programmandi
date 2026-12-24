package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public abstract class RecursiveAction extends ForkJoinTask<Void> {
  protected abstract void compute();
  final Void work() {
    compute();
    return null;
  }
}

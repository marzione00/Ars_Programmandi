package labj.util.concurrent;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class PriorityBlockingQueue<E> extends LinkedBlockingQueue<E> {
  public PriorityBlockingQueue() { items = new PriorityQueue<>(); }
  public PriorityBlockingQueue(int size) { this(); }
  public PriorityBlockingQueue(int size, Comparator<? super E> order) {
    items = new PriorityQueue<>(Math.max(1, size), order);
  }
}

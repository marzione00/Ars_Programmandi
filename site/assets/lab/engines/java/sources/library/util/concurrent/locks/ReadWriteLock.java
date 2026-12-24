package labj.util.concurrent.locks;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public interface ReadWriteLock {
  Lock readLock();
  Lock writeLock();
}

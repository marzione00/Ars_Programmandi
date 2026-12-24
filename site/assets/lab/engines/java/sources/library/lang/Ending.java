// After main: the program ends with its last thread that is not a daemon, whatever the daemons are doing. The
// time of this wait is one that the laboratory knows: it ends very soon, and does not count as something
// still to come.
package labj.lang;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public final class Ending {
  private static final ArrayList<Thread> started = new ArrayList<>();
  public static void begins(Thread thread) { started.add(thread); }
  public static void last(boolean failed) {
    for (;;) {
      boolean working = false;
      for (int i = started.size(); i-- > 0;)
        if (!started.get(i).isAlive())
          started.remove(i);
        else if (!started.get(i).isDaemon())
          working = true;
      if (started.isEmpty()) return;
      if (!working) {
        if (failed) System.err.print("\u0003!\u0003\n");
        System.exit(0);
      }
      try {
        Thread.sleep(7777777777777L);
      } catch (InterruptedException error) {
      }
    }
  }
}

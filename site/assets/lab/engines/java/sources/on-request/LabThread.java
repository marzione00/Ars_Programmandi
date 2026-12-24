// Threads with the names that Java gives them; an error that stops one of them is told as Java does.
class LabThread extends Thread {
  private static int count;
  private boolean begun;
  @Override
  public void start() {
    if (begun) throw new labj.lang.IllegalThreadStateException();
    begun = true;
    labj.lang.Ending.begins(this);
    super.start();
  }
  public static Thread startVirtualThread(Runnable work) {
    Thread thread = new LabThread(work, "");
    thread.setDaemon(true);
    thread.start();
    return thread;
  }
  static boolean alive(Thread thread) {
    return thread.isAlive() && (!(thread instanceof LabThread) || ((LabThread) thread).begun);
  }
  static {
    Thread.setDefaultUncaughtExceptionHandler((thread, error) -> {
      System.out.flush();
      System.err.print("Exception in thread \"" + thread.getName() + "\" ");
      error.printStackTrace();
    });
  }
  LabThread() { this(null, null); }
  LabThread(Runnable work) { this(work, null); }
  LabThread(String name) { this(null, name); }
  LabThread(Runnable work, String name) { super(work, name != null ? name : "Thread-" + count++); }
}

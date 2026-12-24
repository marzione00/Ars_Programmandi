package labtrace;

import java.util.*;

// What the prepared program calls while it runs: the variables of the calls in progress, the objects that
// can be reached from them, and the steps. The messages for the page go through the stream of the errors,
// between two characters that no program writes.
public final class LabTrace {
  private static final class Frame {
    final int id, method;
    final Object[] values;
    int now = -1;
    boolean inner, failing;
    // What the statement in progress has received from the methods it called, and has not put anywhere yet.
    final ArrayList<Object> held = new ArrayList<>();
    Object result = NONE;
    Frame(int id, int method, int size) {
      this.id = id;
      this.method = method;
      values = new Object[size];
      Arrays.fill(values, NONE);
    }
  }
  private static final Object NONE = new Object();
  // Each thread has calls in progress of its own. flow: the one that is working; shown: the one of the last
  // state.
  private static final class Flow {
    final Thread thread;
    final ArrayList<Frame> stack = new ArrayList<>();
    Frame top;
    final String name;
    Flow(Thread thread, int order) {
      this.thread = thread;
      String given = thread.getName();
      name = given != null && !given.isEmpty() ? given : order == 0 ? "main" : "Thread-" + (order - 1);
    }
  }
  private static final int DEEP = 12, OBJECTS = 60, ITEMS = 40, TEXT = 60, VALUES = 60;

  private static ArrayList<Frame> stack;
  private static final ArrayList<Flow> flows = new ArrayList<>();
  private static Flow flow, shown;
  private static final ArrayList<Runnable> known = new ArrayList<>();
  private static final IdentityHashMap<Object, Integer> numbers = new IdentityHashMap<>();
  private static final StringBuilder out = new StringBuilder();
  private static StringBuilder rows = new StringBuilder();
  private static ArrayList<Object> queue = new ArrayList<>();
  private static HashSet<Integer> met = new HashSet<>();
  private static Frame top;
  private static long first, count;
  private static int main, ids, values;
  private static int[][] scopes, inner;
  private static int[] sizes, given, declared;
  private static boolean[] stops, builders;
  private static boolean waiting, recording, open, busy, ready;
  private static Throwable last;

  private LabTrace() {}

  // ---- What the page wants: from which step to record, and what can be seen from each statement.
  private static String ask(String question) {
    System.out.flush();
    System.err.flush();
    System.err.print("\u0004?" + question + '\u0004');
    System.err.flush();
    StringBuilder answer = new StringBuilder();
    try {
      for (int c = System.in.read(); c >= 0 && c != 4; c = System.in.read()) answer.append((char) c);
    } catch (java.io.IOException error) {
      return "";
    }
    return answer.toString();
  }
  private static int[] list(String text) {
    if (text.isEmpty()) return new int[0];
    String[] parts = text.split(",");
    int[] found = new int[parts.length];
    for (int i = 0; i < parts.length; i++) found[i] = Integer.parseInt(parts[i]);
    return found;
  }
  private static int[][] table(String text) {
    String[] parts = text.split(";", -1);
    int[][] found = new int[parts.length][];
    for (int i = 0; i < parts.length; i++) found[i] = list(parts[i]);
    return found;
  }
  private static void prepare() {
    ready = true;
    String[] plan = ask("piano").split("\n", -1);
    first = Long.parseLong(plan[0]);
    main = Integer.parseInt(plan[1]);
    sizes = list(plan[2]);
    given = list(plan[3]);
    declared = list(plan[4]);
    scopes = table(plan[5]);
    inner = table(plan[6]);
    stops = new boolean[scopes.length];
    builders = new boolean[sizes.length];
    for (int m : list(plan[8])) builders[m] = true;
    for (int k : list(plan[7])) {
      stops[k] = true;
      waiting = true;
    }
  }

  private static void here() {
    Thread thread = Thread.currentThread();
    if (flow != null && flow.thread == thread) return;
    if (flow != null) flow.top = top;
    Flow next = null;
    for (Flow one : flows)
      if (one.thread == thread) next = one;
    if (next == null) flows.add(next = new Flow(thread, flows.size()));
    flow = next;
    stack = next.stack;
    top = next.top;
  }

  // ---- Messages
  private static void quote(StringBuilder to, String text) {
    to.append('"');
    for (int i = 0; i < text.length(); i++) {
      char c = text.charAt(i);
      if (c == '"' || c == '\\')
        to.append('\\').append(c);
      else if (c == '\n')
        to.append("\\n");
      else if (c < 32 || c >= 0xd800 && c < 0xe000 || c == 0x2028 || c == 0x2029)
        to.append("\\u").append(Integer.toHexString(0x10000 | c).substring(1));
      else
        to.append(c);
    }
    to.append('"');
  }
  private static StringBuilder message(char kind) {
    return out.append(out.length() == 0 ? "[" : ",").append("[\"").append(kind).append('"');
  }
  private static void send() {
    if (out.length() == 0) return;
    String text = out.append(']').toString();
    out.setLength(0);
    System.out.flush();
    System.err.flush();
    System.err.print('\u0004' + text + '\u0004');
    System.err.flush();
  }

  // ---- Values
  private static String cut(String text, int length) {
    return text.length() > length ? text.substring(0, length - 1) + "…" : text;
  }
  private static String name(Object value) {
    String name = value.getClass().getName();
    if (name.contains("$$") || name.toLowerCase().contains("lambda")) return "funzione";
    int at = Math.max(name.lastIndexOf('.'), name.lastIndexOf('$'));
    name = name.substring(at + 1);
    if (name.startsWith("Lab")) name = name.substring(3);
    return name.isEmpty() || Character.isDigit(name.charAt(0)) ? "classe anonima" : name;
  }
  private static boolean library(Object value) {
    String name = value.getClass().getName();
    return name.startsWith("java.") || name.startsWith("org.teavm.");
  }
  // What a date, a path or a lock says of itself: these classes keep no object of the program, whose toString
  // could change something. The class and the address, which others say too, are left out.
  private static final String[] TELLING = {"java.time.", "java.nio.file.", "java.util.concurrent.",
      "java.util.UUID", "java.util.Date", "java.util.Locale", "java.util.regex.Pattern", "java.io.File"};
  private static String said(Object value) {
    String name = value.getClass().getName();
    boolean tells = false;
    for (String start : TELLING) tells |= name.startsWith(start);
    if (!tells) return null;
    String text = String.valueOf(value);
    if (!text.startsWith(name + "@")) return text;
    int at = text.indexOf('[');
    return at < 0 ? null : text.substring(at);
  }
  // A text to be written as it is, without quotation marks.
  private interface Sign {
    String text();
  }
  private static boolean plain(Object value) {
    return value == null || value instanceof String || value instanceof Sign
        || value instanceof Number && library(value) || value instanceof Boolean || value instanceof Character
        || value instanceof Enum || !(value instanceof LabShown) && name(value).equals("funzione");
  }
  private static String brief(Object value) {
    if (value == null) return "null";
    if (value instanceof Sign) return cut(((Sign) value).text(), TEXT);
    if (value instanceof String) return '"' + cut((String) value, TEXT).replace("\n", "\\n") + '"';
    if (value instanceof Character) return "'" + value + "'";
    if (value instanceof Enum) return ((Enum<?>) value).name();
    if (value instanceof Boolean || value instanceof Number && library(value))
      return cut(String.valueOf(value), TEXT);
    if (value instanceof LabShown) return name(value);
    if (length(value) >= 0) {
      StringBuilder text = new StringBuilder("{");
      int length = length(value);
      for (int i = 0; i < length && i < 6; i++)
        text.append(i > 0 ? ", " : "").append(i == 5 ? "…" : small(element(value, i)));
      return text.append('}').toString();
    }
    if (value instanceof Collection && library(value)) {
      StringBuilder text = new StringBuilder("[");
      int i = 0;
      for (Object item : (Collection<?>) value) {
        if (i == 6) break;
        text.append(i > 0 ? ", " : "").append(i == 5 ? "…" : small(item));
        i++;
      }
      return text.append(']').toString();
    }
    if (value instanceof Map && library(value)) {
      StringBuilder text = new StringBuilder("{");
      int i = 0;
      for (Map.Entry<?, ?> item : ((Map<?, ?>) value).entrySet()) {
        if (i == 5) break;
        text.append(i > 0 ? ", " : "")
            .append(i == 4 ? "…" : small(item.getKey()) + "=" + small(item.getValue()));
        i++;
      }
      return text.append('}').toString();
    }
    if (value instanceof StringBuilder) return '"' + cut(value.toString(), TEXT).replace("\n", "\\n") + '"';
    return name(value);
  }
  private static String small(Object value) {
    return plain(value) ? brief(value) : length(value) >= 0 ? "array" : name(value);
  }
  // The length of an array, or -1 for what is not one.
  private static int length(Object value) {
    if (value instanceof Object[] a) return a.length;
    if (value instanceof int[] a) return a.length;
    if (value instanceof double[] a) return a.length;
    if (value instanceof char[] a) return a.length;
    if (value instanceof boolean[] a) return a.length;
    if (value instanceof long[] a) return a.length;
    if (value instanceof byte[] a) return a.length;
    if (value instanceof float[] a) return a.length;
    if (value instanceof short[] a) return a.length;
    return -1;
  }
  private static Object element(Object array, int i) {
    if (array instanceof Object[] a) return a[i];
    if (array instanceof int[] a) return a[i];
    if (array instanceof double[] a) return a[i];
    if (array instanceof char[] a) return a[i];
    if (array instanceof boolean[] a) return a[i];
    if (array instanceof long[] a) return a[i];
    if (array instanceof byte[] a) return a[i];
    if (array instanceof float[] a) return a[i];
    return ((short[]) array)[i];
  }
  private static int number(Object value) {
    Integer id = numbers.get(value);
    if (id == null) {
      id = ++ids;
      numbers.put(value, id);
    }
    return id;
  }
  // The number of an object, which joins those to draw. Numbers, texts and constants stay beside their name.
  private static int reference(Object value) {
    if (plain(value)) return 0;
    int id = number(value);
    if (met.size() < OBJECTS && met.add(id)) queue.add(value);
    return id;
  }
  // How a number stands in memory, when its text does not say it: usually it is an int or a double.
  private static String typed(Object value) {
    String type = value instanceof Long ? "i64"
        : value instanceof Float        ? "f32"
        : value instanceof Short        ? "i16"
        : value instanceof Byte         ? "i8"
                                        : "";
    return type.isEmpty() ? "" : ",{\"type\":\"" + type + "\"}";
  }
  private static void row(String label, Object value) {
    rows.append(rows.length() == 0 ? "[" : ",[");
    quote(rows, label);
    rows.append(',');
    quote(rows, brief(value));
    rows.append(',').append(reference(value)).append(typed(value)).append(']');
  }
  private static String component(Object array) {
    String name = array.getClass().getName(), depth = "";
    while (name.startsWith("[")) {
      name = name.substring(1);
      depth += "[]";
    }
    if (name.length() == 1)
      name = switch (name.charAt(0)) {
        case 'I' -> "int";
        case 'D' -> "double";
        case 'J' -> "long";
        case 'Z' -> "boolean";
        case 'C' -> "char";
        case 'B' -> "byte";
        case 'S' -> "short";
        default -> "float";
      };
    else if (name.startsWith("L") && name.endsWith(";"))
      name = name.substring(1, name.length() - 1);
    return name.substring(Math.max(name.lastIndexOf('.'), name.lastIndexOf('$')) + 1) + depth;
  }
  private static void describe(StringBuilder to, Object value) {
    rows = new StringBuilder();
    String form = "campi", title = name(value);
    int size = 0;
    if (value instanceof LabShown) {
      ((LabShown) value).lab$show();
      if (value instanceof Throwable) row("messaggio", ((Throwable) value).getMessage());
      size = -1;
    } else if (length(value) >= 0) {
      form = "sequenza";
      title = component(value);
      size = length(value);
      for (int i = 0; i < size && i < ITEMS; i++) row(String.valueOf(i), element(value, i));
    } else if (library(value) && value instanceof Map) {
      form = "chiavi"; size = ((Map<?, ?>) value).size();
      int i = 0;
      for (Map.Entry<?, ?> item : ((Map<?, ?>) value).entrySet()) {
        if (i++ == ITEMS) break;
        row(brief(item.getKey()), item.getValue());
      }
    } else if (library(value) && value instanceof Collection) {
      boolean ordered = !(value instanceof Set);
      form = ordered ? "sequenza" : "insieme";
      size = ((Collection<?>) value).size();
      int i = 0;
      for (Object item : (Collection<?>) value) {
        if (i == ITEMS) break;
        row(ordered ? String.valueOf(i) : "", item);
        i++;
      }
    } else if (value instanceof StringBuilder) {
      row("testo", value.toString());
      size = 1;
    } else if (value instanceof Map.Entry && library(value)) { row("chiave", ((Map.Entry<?, ?>) value).getKey()); row("valore", ((Map.Entry<?, ?>) value).getValue());
      size = 2;
    } else if (value instanceof Throwable) {
      row("messaggio", ((Throwable) value).getMessage());
      size = 1;
    } else if (value instanceof java.util.Optional) {
      if (((java.util.Optional<?>) value).isPresent()) {
        row("valore", ((java.util.Optional<?>) value).get());
        size = 1;
      }
    } else if (value instanceof java.util.concurrent.atomic.AtomicReference) {
      row("valore", ((java.util.concurrent.atomic.AtomicReference<?>) value).get());
      size = 1;
    } else if (library(value)) {
      String text = said(value);
      if (text != null) {
        row(text.startsWith("[") ? "stato" : "valore",
            (Sign) () -> text.startsWith("[") ? text.substring(1, text.length() - 1) : text);
        size = 1;
      }
    }
    if (size < 0) {
      size = 0;
      for (int i = 0, depth = 0; i < rows.length(); i++)
        if (rows.charAt(i) == '[' && (i == 0 || rows.charAt(i - 1) == ',' && rows.charAt(i + 1) == '"'))
          size++;
    }
    to.append('[').append(number(value)).append(",\"").append(form).append("\",");
    quote(to, title);
    to.append(',').append(size).append(",[").append(rows).append("]]");
  }
  // A field of an object, or a variable of a class, called by the code added to the classes.
  public static void f(String label, Object value) { row(label, value); }
  public static void f(String label, int value) { row(label, value); }
  public static void f(String label, long value) { row(label, value); }
  public static void f(String label, double value) { row(label, value); }
  public static void f(String label, float value) { row(label, value); }
  public static void f(String label, boolean value) { row(label, value); }
  public static void f(String label, char value) { row(label, value); }
  public static void f(String label, byte value) { row(label, value); }
  public static void f(String label, short value) { row(label, value); }
  public static void known(Runnable fields) { known.add(fields); }

  // The calls in progress with their variables, and what can be reached from there.
  private static void state(char kind) {
    boolean before = busy;
    busy = true;
    queue = new ArrayList<>();
    met = new HashSet<>();
    StringBuilder text = message(kind).append(",{\"stack\":[");
    String between = "";
    rows = new StringBuilder();
    for (Runnable fields : known) fields.run();
    if (rows.length() > 0) {
      text.append("[0,-1,[").append(rows).append("],0]");
      between = ",";
    }
    ArrayList<Frame> stack = shown.stack;
    String thread = shown == flows.get(0) ? null : shown.name;
    int size = stack.size(), hidden = Math.max(0, size - DEEP);
    for (int i = 0; i < size; i++) {
      if (hidden > 0 && i > 0 && i <= hidden) continue;
      Frame frame = stack.get(i);
      rows = new StringBuilder();
      int[] seen = frame.now < 0                       ? null
          : frame.inner && inner[frame.now].length > 0 ? inner[frame.now]
                                                       : scopes[frame.now];
      int length = seen == null ? given[frame.method] : seen.length;
      for (int j = 0; j < length; j++) {
        int index = seen == null ? j : seen[j];
        // main without arguments: an empty array would only take room.
        if (index == 0 && frame.method == main && frame.values[0] instanceof String[] none
            && none.length == 0)
          continue;
        if (index >= 0 && frame.values[index] != NONE) row(String.valueOf(index), frame.values[index]);
      }
      String seenRows = rows.toString();
      for (Object value : frame.held) reference(value);
      text.append(between)
          .append('[')
          .append(frame.id)
          .append(',')
          .append(frame.method)
          .append(",[")
          .append(seenRows)
          .append("],0");
      if (i == 0 && thread != null) {
        text.append(',');
        quote(text, thread);
      }
      text.append(']');
      between = ",";
    }
    text.append("],\"hidden\":").append(hidden).append(",\"heap\":[");
    for (int i = 0; i < queue.size(); i++) {
      if (i > 0) text.append(',');
      describe(text, queue.get(i));
    }
    text.append("]}]");
    busy = before;
  }

  // ---- Steps. The state is noted when a step ends, which is when the next one begins.
  // When another thread goes on, that is a step as well: the first state is the one of the thread that stops.
  private static void turn() {
    if (shown == flow) return;
    if (shown == null) {
      shown = flow;
      return;
    }
    if (!waiting && count >= first) {
      if (!recording) {
        recording = true;
        message('F').append(',').append(first).append(']');
        state('S');
      } else if (open)
        state('S');
      message('B').append(",\"p\",").append(top.now < 0 ? declared[top.method] : top.now).append(',');
      quote(out, flow.name);
      out.append(']');
      open = true;
      values = 0;
      send();
    }
    shown = flow;
    count++;
  }
  private static void event(char kind, int statement, String more) {
    if (busy) return;
    turn();
    if (waiting && count >= first && (kind == 's' || kind == 'g') && stops[statement]) {
      waiting = false;
      first = count;
    }
    if (!waiting && count >= first) {
      if (!recording) {
        recording = true;
        message('F').append(',').append(first).append(']');
        state('S');
      } else if (open)
        state('S');
      message('B').append(",\"").append(kind).append("\",").append(statement).append(more).append(']');
      open = true;
      values = 0;
      send();
    }
    count++;
  }
  private static void at(char kind, int statement, boolean within) {
    if (busy) return;
    here();
    if (top == null) return;
    top.now = statement;
    top.inner = within;
    if (!top.held.isEmpty()) top.held.clear();
    event(kind, statement, "");
  }
  public static void s(int statement) { at('s', statement, false); }
  public static int g(int statement) {
    at('g', statement, true);
    return 0;
  }
  public static boolean w(int statement) {
    at('w', statement, false);
    return true;
  }
  // The same before a condition: a | b, unlike a && b, lets the compiler know that b is always computed.
  public static boolean n(int statement) {
    at('w', statement, false);
    return false;
  }
  // The test of a for: when it fails, the last values of its variables are seen before they end.
  public static boolean c(int statement, boolean value) {
    if (!value && open && !busy && flow == shown) {
      top.inner = true;
      state('M');
    }
    return value;
  }
  private static String told(Throwable error) {
    String name = error.getClass().getName().replaceFirst("^Lab(?=StringJoiner|\\w+Exception)", "java.util."),
           text = error.getMessage();
    return text == null ? name : name + ": " + text;
  }
  private static void born(Throwable error) {
    if (error == last) return;
    last = error;
    if (open) {
      message('E').append(',');
      quote(out, told(error));
      out.append(']');
    }
  }
  public static void x(int statement, Throwable error) {
    if (busy) return;
    here();
    if (top == null) return;
    born(error);
    top.now = statement;
    top.inner = false;
    last = null;
    StringBuilder more = new StringBuilder(",");
    quote(more, told(error));
    event('x', statement, more.toString());
  }
  public static void enter(int method) {
    if (busy) return;
    if (!ready) prepare();
    here();
    if (!stack.isEmpty()) event('e', declared[method], "," + method);
    top = new Frame(++ids, method, sizes[method]);
    stack.add(top);
  }
  private static void hold(Frame caller, Object value) {
    if (value != NONE && !plain(value) && caller.held.size() < 20) caller.held.add(value);
  }
  public static void fail(Throwable error) {
    if (busy) return;
    here();
    if (top == null) return;
    born(error);
    top.failing = true;
  }
  public static void leave() {
    if (busy) return;
    here();
    if (top == null) return;
    Frame ending = top;
    if (stack.size() == 1) {
      turn();
      // Without a recording, the end of the program is the only state.
      if (!recording && ending.method == main) {
        recording = true;
        message('F').append(',').append(count).append(']');
        state('S');
        send();
      } else if (open) {
        state('S');
        open = false;
        send();
      }
      stack.clear();
      top = null;
      return;
    }
    Frame caller = stack.get(stack.size() - 2);
    StringBuilder more = new StringBuilder(",").append(ending.method);
    if (!ending.failing && ending.result != NONE) {
      more.append(',');
      quote(more, brief(ending.result));
      more.append(',').append(plain(ending.result) ? 0 : number(ending.result));
    }
    event(ending.failing ? 'q' : 't', caller.now, more.toString());
    if (!ending.failing)
      hold(caller, ending.result == NONE && builders[ending.method] ? ending.values[0] : ending.result);
    stack.remove(stack.size() - 1);
    top = caller;
  }
  // The next character for the program. When there is none yet, the state is noted before the question.
  private static boolean fresh = true;
  public static int read() throws java.io.IOException {
    if (fresh && !recording && ready && top != null && ask("vuoto").equals("si")) {
      if (shown == null) shown = flow;
      message('W').append(',').append(count).append(']');
      state('S');
      recording = true;
      send();
    }
    int c = System.in.read();
    fresh = c == '\n';
    return c;
  }

  // ---- Variables and values: each function gives back what it receives.
  private static void put(int index, Object value) {
    if (busy) return;
    here();
    if (top != null && index >= 0) top.values[index] = value;
  }
  private static void tell(int node, Object value) {
    if (!open || busy) return;
    here();
    if (flow != shown || values++ >= VALUES) return;
    message('V').append(',').append(node).append(',');
    quote(out, brief(value));
    out.append(',').append(plain(value) ? 0 : number(value)).append(typed(value)).append(']');
  }
  private static void result(Object value) {
    if (busy) return;
    here();
    if (top != null) top.result = value;
  }
  public static int l(int index, int value) {
    put(index, value);
    return value;
  }
  public static int v(int node, int value) {
    if (open) tell(node, value);
    return value;
  }
  public static int r(int value) {
    result(value);
    return value;
  }
  public static boolean h(int index, int value) {
    put(index, value);
    return true;
  }
  public static int u(int index, int given, int now) {
    put(index, now);
    return given;
  }
  public static long l(int index, long value) {
    put(index, value);
    return value;
  }
  public static long v(int node, long value) {
    if (open) tell(node, value);
    return value;
  }
  public static long r(long value) {
    result(value);
    return value;
  }
  public static boolean h(int index, long value) {
    put(index, value);
    return true;
  }
  public static long u(int index, long given, long now) {
    put(index, now);
    return given;
  }
  public static double l(int index, double value) {
    put(index, value);
    return value;
  }
  public static double v(int node, double value) {
    if (open) tell(node, value);
    return value;
  }
  public static double r(double value) {
    result(value);
    return value;
  }
  public static boolean h(int index, double value) {
    put(index, value);
    return true;
  }
  public static double u(int index, double given, double now) {
    put(index, now);
    return given;
  }
  public static float l(int index, float value) {
    put(index, value);
    return value;
  }
  public static float v(int node, float value) {
    if (open) tell(node, value);
    return value;
  }
  public static float r(float value) {
    result(value);
    return value;
  }
  public static boolean h(int index, float value) {
    put(index, value);
    return true;
  }
  public static float u(int index, float given, float now) {
    put(index, now);
    return given;
  }
  public static boolean l(int index, boolean value) {
    put(index, value);
    return value;
  }
  public static boolean v(int node, boolean value) {
    if (open) tell(node, value);
    return value;
  }
  public static boolean r(boolean value) {
    result(value);
    return value;
  }
  public static boolean h(int index, boolean value) {
    put(index, value);
    return true;
  }
  public static char l(int index, char value) {
    put(index, value);
    return value;
  }
  public static char v(int node, char value) {
    if (open) tell(node, value);
    return value;
  }
  public static char r(char value) {
    result(value);
    return value;
  }
  public static boolean h(int index, char value) {
    put(index, value);
    return true;
  }
  public static char u(int index, char given, char now) {
    put(index, now);
    return given;
  }
  public static byte l(int index, byte value) {
    put(index, value);
    return value;
  }
  public static byte v(int node, byte value) {
    if (open) tell(node, value);
    return value;
  }
  public static byte r(byte value) {
    result(value);
    return value;
  }
  public static boolean h(int index, byte value) {
    put(index, value);
    return true;
  }
  public static byte u(int index, byte given, byte now) {
    put(index, now);
    return given;
  }
  public static short l(int index, short value) {
    put(index, value);
    return value;
  }
  public static short v(int node, short value) {
    if (open) tell(node, value);
    return value;
  }
  public static short r(short value) {
    result(value);
    return value;
  }
  public static boolean h(int index, short value) {
    put(index, value);
    return true;
  }
  public static short u(int index, short given, short now) {
    put(index, now);
    return given;
  }
  public static <X> X l(int index, X value) {
    put(index, value);
    return value;
  }
  public static <X> X v(int node, X value) {
    if (open) tell(node, value);
    return value;
  }
  public static <X> X r(X value) {
    result(value);
    return value;
  }
  public static <X> boolean h(int index, X value) {
    put(index, value);
    return true;
  }
  public static <X> X u(int index, X given, X now) {
    put(index, now);
    return given;
  }
}

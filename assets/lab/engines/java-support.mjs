// Java classes compiled together with every program: the checks that java-classfile.mjs calls, and the
// parts of the standard library that TeaVM leaves out or computes in another way.
export const SUPPORT_FILES={
'LabRuntime.java':`
final class LabRuntime {
  static final class Exit extends Error {
    final int code;
    Exit(int code) { super("exit"); this.code = code; }
  }
  static void notNull(Object value, String action) {
    if (value == null) throw new NullPointerException(action + " because the reference is null");
  }
  static void index(Object array, int index) {
    int length = length(array);
    if (index < 0 || index >= length) throw new ArrayIndexOutOfBoundsException("Index " + index + " out of bounds for length " + length);
  }
  private static int length(Object array) {
    if (array instanceof int[] a) return a.length;
    if (array instanceof Object[] a) return a.length;
    if (array instanceof double[] a) return a.length;
    if (array instanceof char[] a) return a.length;
    if (array instanceof boolean[] a) return a.length;
    if (array instanceof long[] a) return a.length;
    if (array instanceof byte[] a) return a.length;
    if (array instanceof float[] a) return a.length;
    return ((short[]) array).length;
  }
  static void size(int length) {
    if (length < 0) throw new NegativeArraySizeException(String.valueOf(length));
  }
  static void cast(Object value, boolean matches, String type) {
    if (value != null && !matches) throw new ClassCastException("class " + value.getClass().getName() + " cannot be cast to class " + type);
  }
  static void noArray(String action) { throw new NullPointerException(action + " because the reference is null"); }
  static Object none() { return null; }
  static Object some(Object value) { return value == null ? "" : value; }
  static void exit(int code) { throw new Exit(code); }
}
`,
// Standard input, one line at a time as from a terminal.
'LabInput.java':`
final class LabInput extends java.io.InputStream {
  static final LabInput INSTANCE = new LabInput();
  static java.io.InputStream get() { return INSTANCE; }
  @Override public int read() throws java.io.IOException { return System.in.read(); }
  @Override public int read(byte[] target) throws java.io.IOException { return read(target, 0, target.length); }
  @Override public int read(byte[] target, int from, int length) throws java.io.IOException {
    int count = 0;
    while (count < length) {
      int next = read();
      if (next < 0) break;
      target[from + count++] = (byte) next;
      if (next == '\\n') break;
    }
    return count == 0 && length > 0 ? -1 : count;
  }
}
`,
// java.util.Scanner of TeaVM reads its source to the end before the first answer, so it cannot be used
// with a person at the keyboard. This one takes the place of it in the classes of the user.
'LabScanner.java':`
import java.util.*;
import java.io.*;
import java.math.*;

class LabScanner implements Iterator<String>, Closeable {
  private interface Delimiter { int length(CharSequence text, int from); }
  private final Reader source;
  private final StringBuilder text = new StringBuilder();
  private int at;
  private boolean ended, closed;
  private Delimiter delimiter = LabScanner::spaces;

  LabScanner(InputStream input) { this(new InputStreamReader(input)); }
  LabScanner(InputStream input, String charset) { this(input); }
  LabScanner(Readable input) { source = (Reader) input; }
  LabScanner(File file) throws FileNotFoundException { this(new FileInputStream(file)); }
  LabScanner(String value) { source = null; text.append(value); ended = true; }

  private static int spaces(CharSequence text, int from) {
    int end = from;
    while (end < text.length() && Character.isWhitespace(text.charAt(end))) end++;
    return end - from;
  }
  LabScanner useDelimiter(String pattern) {
    java.util.regex.Pattern compiled = java.util.regex.Pattern.compile(pattern);
    delimiter = (value, from) -> {
      java.util.regex.Matcher matcher = compiled.matcher(value.subSequence(from, value.length()));
      return matcher.lookingAt() ? matcher.end() : 0;
    };
    return this;
  }
  LabScanner useLocale(Locale locale) { return this; }

  private boolean more() {
    if (closed) throw new IllegalStateException("Scanner closed");
    if (ended) return false;
    try {
      if (at > 4096) { text.delete(0, at); at = 0; }
      int next = source.read();
      if (next < 0) { ended = true; return false; }
      while (next >= 0) { text.append((char) next); if (next == '\\n') break; next = source.read(); }
      return true;
    } catch (IOException error) { ended = true; return false; }
  }
  // Start and end of the next token, or null when the input is over. Nothing is consumed.
  private int[] token() {
    int start = at;
    while (true) {
      int skipped = delimiter.length(text, start);
      start += skipped;
      if (start < text.length()) { if (skipped == 0 || delimiter.length(text, start) == 0) break; }
      else if (!more()) return null;
    }
    int end = start;
    while (true) {
      if (end == text.length()) { if (!more()) break; }
      else if (delimiter.length(text, end) > 0) break;
      else end++;
    }
    return new int[] {start, end};
  }
  private String peek() {
    if (closed) throw new IllegalStateException("Scanner closed");
    int[] found = token();
    return found == null ? null : text.substring(found[0], found[1]);
  }
  @Override public boolean hasNext() { return peek() != null; }
  @Override public String next() {
    if (closed) throw new IllegalStateException("Scanner closed");
    int[] found = token();
    if (found == null) throw new NoSuchElementException();
    at = found[1];
    return text.substring(found[0], found[1]);
  }
  private String number() {
    String value = peek();
    if (value == null) throw new NoSuchElementException();
    return value;
  }
  private static InputMismatchException mismatch(String value) { return new InputMismatchException("For input string: \\"" + value + "\\""); }
  int nextInt() { String v = number(); int n; try { n = Integer.parseInt(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  int nextInt(int radix) { String v = number(); int n; try { n = Integer.parseInt(v, radix); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  long nextLong() { String v = number(); long n; try { n = Long.parseLong(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  short nextShort() { String v = number(); short n; try { n = Short.parseShort(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  byte nextByte() { String v = number(); byte n; try { n = Byte.parseByte(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  double nextDouble() { String v = number(); double n; try { n = Double.parseDouble(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  float nextFloat() { return (float) nextDouble(); }
  BigInteger nextBigInteger() { String v = number(); BigInteger n; try { n = new BigInteger(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  BigDecimal nextBigDecimal() { String v = number(); BigDecimal n; try { n = new BigDecimal(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean nextBoolean() { String v = number(); if (!v.equalsIgnoreCase("true") && !v.equalsIgnoreCase("false")) throw mismatch(v); next(); return v.equalsIgnoreCase("true"); }
  boolean hasNextInt() { String v = peek(); if (v == null) return false; try { Integer.parseInt(v); return true; } catch (NumberFormatException e) { return false; } }
  boolean hasNextLong() { String v = peek(); if (v == null) return false; try { Long.parseLong(v); return true; } catch (NumberFormatException e) { return false; } }
  boolean hasNextDouble() { String v = peek(); if (v == null) return false; try { Double.parseDouble(v); return true; } catch (NumberFormatException e) { return false; } }
  boolean hasNextBoolean() { String v = peek(); return v != null && (v.equalsIgnoreCase("true") || v.equalsIgnoreCase("false")); }
  private int lineEnd() {
    int end = at;
    while (true) {
      while (end < text.length()) { if (text.charAt(end) == '\\n') return end; end++; }
      if (!more()) return end > at ? end : -1;
    }
  }
  boolean hasNextLine() { if (closed) throw new IllegalStateException("Scanner closed"); return lineEnd() >= 0; }
  String nextLine() {
    if (closed) throw new IllegalStateException("Scanner closed");
    int end = lineEnd();
    if (end < 0) throw new NoSuchElementException("No line found");
    String line = text.substring(at, end);
    at = Math.min(end + 1, text.length());
    return line.endsWith("\\r") ? line.substring(0, line.length() - 1) : line;
  }
  @Override public void close() { closed = true; }
}
`,
// java.nio.file.Files over the same files as java.io: in TeaVM the two do not see each other.
'LabFiles.java':`
import java.io.*;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Stream;

final class LabFiles {
  private static File file(Path path) { return new File(path.toString()); }
  private static InputStream open(Path path) throws IOException {
    try { return new FileInputStream(file(path)); } catch (FileNotFoundException error) { throw new NoSuchFileException(path.toString()); }
  }
  private static OutputStream create(Path path, OpenOption... options) throws IOException {
    boolean append = false;
    for (OpenOption option : options) if (option == StandardOpenOption.APPEND) append = true;
    return new FileOutputStream(file(path), append);
  }
  static byte[] readAllBytes(Path path) throws IOException { try (InputStream input = open(path)) { return input.readAllBytes(); } }
  static String readString(Path path) throws IOException { return new String(readAllBytes(path), "UTF-8"); }
  static List<String> readAllLines(Path path) throws IOException {
    List<String> lines = new ArrayList<>();
    try (BufferedReader reader = newBufferedReader(path)) { for (String line; (line = reader.readLine()) != null;) lines.add(line); }
    return lines;
  }
  static Stream<String> lines(Path path) throws IOException { return readAllLines(path).stream(); }
  static BufferedReader newBufferedReader(Path path) throws IOException { return new BufferedReader(new InputStreamReader(open(path), "UTF-8")); }
  static BufferedWriter newBufferedWriter(Path path, OpenOption... options) throws IOException { return new BufferedWriter(new OutputStreamWriter(create(path, options), "UTF-8")); }
  static Path write(Path path, byte[] bytes, OpenOption... options) throws IOException { try (OutputStream output = create(path, options)) { output.write(bytes); } return path; }
  static Path writeString(Path path, CharSequence text, OpenOption... options) throws IOException { return write(path, text.toString().getBytes("UTF-8"), options); }
  static Path write(Path path, Iterable<? extends CharSequence> lines, OpenOption... options) throws IOException {
    StringBuilder text = new StringBuilder();
    for (CharSequence line : lines) text.append(line).append('\\n');
    return writeString(path, text, options);
  }
  static boolean exists(Path path, LinkOption... options) { return file(path).exists(); }
  static boolean notExists(Path path, LinkOption... options) { return !file(path).exists(); }
  static long size(Path path) throws IOException { return readAllBytes(path).length; }
  static boolean deleteIfExists(Path path) throws IOException { return file(path).delete(); }
  static void delete(Path path) throws IOException { if (!file(path).delete()) throw new NoSuchFileException(path.toString()); }
}
`,
// The generator documented for java.util.Random: with the same seed, the same numbers as any other Java.
'LabRandom.java':`
class LabRandom extends java.util.Random {
  private long state;
  private boolean ready;
  private double spare;
  private boolean hasSpare;
  LabRandom() { this(System.nanoTime() ^ (long) (Math.random() * (1L << 53))); }
  LabRandom(long seed) { super(0L); ready = true; setSeed(seed); }
  @Override public void setSeed(long seed) {
    if (!ready) return;
    state = (seed ^ 0x5DEECE66DL) & ((1L << 48) - 1);
    hasSpare = false;
  }
  @Override protected int next(int bits) {
    state = (state * 0x5DEECE66DL + 0xBL) & ((1L << 48) - 1);
    return (int) (state >>> (48 - bits));
  }
  @Override public int nextInt() { return next(32); }
  @Override public int nextInt(int bound) {
    if (bound <= 0) throw new IllegalArgumentException("bound must be positive");
    int r = next(31), m = bound - 1;
    if ((bound & m) == 0) return (int) ((bound * (long) r) >> 31);
    for (int u = r; u - (r = u % bound) + m < 0; u = next(31)) { }
    return r;
  }
  @Override public int nextInt(int origin, int bound) {
    if (origin >= bound) throw new IllegalArgumentException("bound must be greater than origin");
    int r = nextInt(), n = bound - origin, m = n - 1;
    if ((n & m) == 0) return (r & m) + origin;
    if (n > 0) {
      for (int u = r >>> 1; u + m - (r = u % n) < 0; u = nextInt() >>> 1) { }
      return r + origin;
    }
    while (r < origin || r >= bound) r = nextInt();
    return r;
  }
  @Override public long nextLong() { return ((long) next(32) << 32) + next(32); }
  @Override public boolean nextBoolean() { return next(1) != 0; }
  @Override public float nextFloat() { return next(24) / (float) (1 << 24); }
  @Override public double nextDouble() { return (((long) next(26) << 27) + next(27)) * 1.1102230246251565E-16; }
  @Override public double nextGaussian() {
    if (hasSpare) { hasSpare = false; return spare; }
    double a, b, s;
    do { a = 2 * nextDouble() - 1; b = 2 * nextDouble() - 1; s = a * a + b * b; } while (s >= 1 || s == 0);
    double factor = StrictMath.sqrt(-2 * StrictMath.log(s) / s);
    spare = b * factor;
    hasSpare = true;
    return a * factor;
  }
}
`,
};
// Starts the class of the user and reports what stops it, as the java command does.
export const launcher=main=>`
final class LabMain {
  public static void main(String[] args) throws Throwable {
    try {
      ${main}.main(args);
    } catch (LabRuntime.Exit exit) {
      System.out.flush();
      System.err.print("\\u0003" + exit.code + "\\u0003");
    } catch (Throwable error) {
      System.out.flush();
      System.err.print("Exception in thread \\"main\\" ");
      error.printStackTrace();
      System.err.print("\\u00031\\u0003");
    }
  }
}
`;

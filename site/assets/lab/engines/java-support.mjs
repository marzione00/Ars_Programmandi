// Java classes compiled together with every program: the checks that java-classfile.mjs calls, and the
// parts of the standard library that TeaVM leaves out or computes in another way.
export const SUPPORT_FILES = {
  'LabRuntime.java': `
final class LabRuntime {
  private static int passed;
  static void inside() { passed++; }
  // The message of an exception made from another one.
  static String told(Throwable cause) { return cause == null ? null : cause.toString(); }
  static void raise(Throwable error) throws Throwable { notNull(error, "Cannot throw exception"); throw error; }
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
  static boolean never;
  static boolean never() { return never; }
  static void noArray(String action) { throw new NullPointerException(action + " because the reference is null"); }
  static double remainder(double a, double b) { return b == 0 ? Double.NaN : a % b; }
  static float remainder(float a, float b) { return b == 0 ? Float.NaN : a % b; }
  // The clock of the laboratory, the same one of currentTimeMillis: a program that runs again after an
  // answer finds the same times.
  static long nanoTime() { return System.currentTimeMillis() * 1000000L; }
  static int hash(long value) { return (int) (value ^ (value >>> 32)); }
  static String text(int codePoint) { return new String(Character.toChars(codePoint)); }

  // Messages and types of the exceptions as in an ordinary Java.
  private static NumberFormatException notNumber(String value) { return new NumberFormatException(value == null ? "Cannot parse null string" : "For input string: \\"" + value + "\\""); }
  static int parseInt(String value) { try { return Integer.parseInt(value); } catch (NumberFormatException | NullPointerException error) { throw notNumber(value); } }
  static Integer valueOf(String value) { return Integer.valueOf(parseInt(value)); }
  static long parseLong(String value) { try { return Long.parseLong(value); } catch (NumberFormatException | NullPointerException error) { throw notNumber(value); } }
  static double parseDouble(String value) {
    if (value == null) throw new NullPointerException("Cannot parse null string");
    try { return Double.parseDouble(value); } catch (NumberFormatException error) { throw new NumberFormatException(value.trim().isEmpty() ? "empty String" : "For input string: \\"" + value + "\\""); }
  }
  static char charAt(String value, int index) {
    if (index < 0 || index >= value.length()) throw new StringIndexOutOfBoundsException("Index " + index + " out of bounds for length " + value.length());
    return value.charAt(index);
  }
  static String substring(String value, int begin) { return substring(value, begin, value.length()); }
  static String substring(String value, int begin, int end) {
    if (begin < 0 || begin > end || end > value.length()) throw new StringIndexOutOfBoundsException("begin " + begin + ", end " + end + ", length " + value.length());
    return value.substring(begin, end);
  }
  static String concat(String value, String other) { if (other == null) throw new NullPointerException("Cannot invoke \\"String.isEmpty()\\" because \\"str\\" is null"); return value.concat(other); }
  private static void position(int index, int size) { if (index < 0 || index >= size) throw new IndexOutOfBoundsException("Index " + index + " out of bounds for length " + size); }
  static Object get(java.util.List<Object> list, int index) { position(index, list.size()); return list.get(index); }
  static Object set(java.util.List<Object> list, int index, Object value) { position(index, list.size()); return list.set(index, value); }
  static Object remove(java.util.List<Object> list, int index) { position(index, list.size()); return list.remove(index); }
  static Object some(Object value) { return value == null ? "" : value; }
  // The page reads the code and stops the program there: finally blocks and catch clauses do not run.
  static void exit(int code) { System.out.flush(); System.err.print("\\u0003" + code + "\\u0003\\n"); System.err.flush(); throw new Exit(code); }
}
`,
  // Standard input, one line at a time as from a terminal.
  'LabInput.java': `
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
  'LabScanner.java': `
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
  private java.util.regex.Pattern between;
  private Locale place = Locale.US;
  private int base = 10;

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
  LabScanner useDelimiter(String pattern) { return useDelimiter(java.util.regex.Pattern.compile(pattern)); }
  LabScanner useDelimiter(java.util.regex.Pattern compiled) {
    between = compiled;
    delimiter = (value, from) -> {
      java.util.regex.Matcher matcher = compiled.matcher(value.subSequence(from, value.length()));
      return matcher.lookingAt() ? matcher.end() : 0;
    };
    return this;
  }
  LabScanner useLocale(Locale locale) { place = locale; return this; }
  LabScanner useRadix(int radix) { base = radix; return this; }
  LabScanner reset() { delimiter = LabScanner::spaces; between = null; base = 10; return this; }
  java.util.regex.Pattern delimiter() { return between != null ? between : java.util.regex.Pattern.compile("\\s+"); }
  Locale locale() { return place; }
  int radix() { return base; }
  IOException ioException() { return null; }
  @Override public void remove() { throw new UnsupportedOperationException(); }
  // Tokens and pieces of the text chosen by a pattern.
  boolean hasNext(java.util.regex.Pattern pattern) { String value = peek(); return value != null && pattern.matcher(value).matches(); }
  boolean hasNext(String pattern) { return hasNext(java.util.regex.Pattern.compile(pattern)); }
  String next(java.util.regex.Pattern pattern) { String value = number(); if (!pattern.matcher(value).matches()) throw new InputMismatchException(); return next(); }
  String next(String pattern) { return next(java.util.regex.Pattern.compile(pattern)); }
  private java.util.regex.MatchResult last;
  java.util.regex.MatchResult match() { if (last == null) throw new IllegalStateException("No match result available"); return last; }
  private String find(java.util.regex.Pattern pattern, int end, boolean here) {
    java.util.regex.Matcher matcher = pattern.matcher(text.substring(at, end));
    if (!(here ? matcher.lookingAt() : matcher.find())) return null;
    last = matcher.toMatchResult(); at += matcher.end();
    return matcher.group();
  }
  String findInLine(java.util.regex.Pattern pattern) { int end = lineEnd(); return end < 0 ? null : find(pattern, end, false); }
  String findInLine(String pattern) { return findInLine(java.util.regex.Pattern.compile(pattern)); }
  String findWithinHorizon(java.util.regex.Pattern pattern, int horizon) { while ((horizon == 0 || text.length() - at < horizon) && more()) { } return find(pattern, horizon == 0 ? text.length() : Math.min(text.length(), at + horizon), false); }
  String findWithinHorizon(String pattern, int horizon) { return findWithinHorizon(java.util.regex.Pattern.compile(pattern), horizon); }
  LabScanner skip(java.util.regex.Pattern pattern) { if (at == text.length()) more(); if (find(pattern, text.length(), true) == null) throw new NoSuchElementException(); return this; }
  LabScanner skip(String pattern) { return skip(java.util.regex.Pattern.compile(pattern)); }
  java.util.stream.Stream<String> tokens() { List<String> found = new ArrayList<>(); while (hasNext()) found.add(next()); return found.stream(); }
  java.util.stream.Stream<java.util.regex.MatchResult> findAll(java.util.regex.Pattern pattern) { List<java.util.regex.MatchResult> found = new ArrayList<>(); while (findWithinHorizon(pattern, 0) != null) found.add(last); return found.stream(); }
  java.util.stream.Stream<java.util.regex.MatchResult> findAll(String pattern) { return findAll(java.util.regex.Pattern.compile(pattern)); }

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
  int nextInt() { return nextInt(base); }
  boolean hasNextInt() { return hasNextInt(base); }
  int nextInt(int r) { String v = number(); int n; try { n = Integer.parseInt(v, r); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextInt(int r) { String v = peek(); if (v == null) return false; try { Integer.parseInt(v, r); return true; } catch (NumberFormatException e) { return false; } }
  long nextLong() { return nextLong(base); }
  boolean hasNextLong() { return hasNextLong(base); }
  long nextLong(int r) { String v = number(); long n; try { n = Long.parseLong(v, r); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextLong(int r) { String v = peek(); if (v == null) return false; try { Long.parseLong(v, r); return true; } catch (NumberFormatException e) { return false; } }
  short nextShort() { return nextShort(base); }
  boolean hasNextShort() { return hasNextShort(base); }
  short nextShort(int r) { String v = number(); short n; try { n = Short.parseShort(v, r); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextShort(int r) { String v = peek(); if (v == null) return false; try { Short.parseShort(v, r); return true; } catch (NumberFormatException e) { return false; } }
  byte nextByte() { return nextByte(base); }
  boolean hasNextByte() { return hasNextByte(base); }
  byte nextByte(int r) { String v = number(); byte n; try { n = Byte.parseByte(v, r); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextByte(int r) { String v = peek(); if (v == null) return false; try { Byte.parseByte(v, r); return true; } catch (NumberFormatException e) { return false; } }
  BigInteger nextBigInteger() { return nextBigInteger(base); }
  boolean hasNextBigInteger() { return hasNextBigInteger(base); }
  BigInteger nextBigInteger(int r) { String v = number(); BigInteger n; try { n = new BigInteger(v, r); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextBigInteger(int r) { String v = peek(); if (v == null) return false; try { new BigInteger(v, r); return true; } catch (NumberFormatException e) { return false; } }
  double nextDouble() { String v = number(); double n; try { n = Double.parseDouble(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextDouble() { String v = peek(); if (v == null) return false; try { Double.parseDouble(v); return true; } catch (NumberFormatException e) { return false; } }
  float nextFloat() { String v = number(); float n; try { n = Float.parseFloat(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextFloat() { String v = peek(); if (v == null) return false; try { Float.parseFloat(v); return true; } catch (NumberFormatException e) { return false; } }
  BigDecimal nextBigDecimal() { String v = number(); BigDecimal n; try { n = new BigDecimal(v); } catch (NumberFormatException e) { throw mismatch(v); } next(); return n; }
  boolean hasNextBigDecimal() { String v = peek(); if (v == null) return false; try { new BigDecimal(v); return true; } catch (NumberFormatException e) { return false; } }
  boolean nextBoolean() { String v = number(); if (!hasNextBoolean()) throw mismatch(v); next(); return v.equalsIgnoreCase("true"); }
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
  'LabFiles.java': `
import java.io.*;
import java.nio.file.*;
import java.nio.file.attribute.*;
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
  static String readString(Path path, java.nio.charset.Charset charset) throws IOException { return new String(readAllBytes(path), charset); }
  static List<String> readAllLines(Path path, java.nio.charset.Charset charset) throws IOException { return readAllLines(path); }
  static BufferedReader newBufferedReader(Path path, java.nio.charset.Charset charset) throws IOException { return newBufferedReader(path); }
  static BufferedWriter newBufferedWriter(Path path, java.nio.charset.Charset charset, OpenOption... options) throws IOException { return newBufferedWriter(path, options); }
  static Path writeString(Path path, CharSequence text, java.nio.charset.Charset charset, OpenOption... options) throws IOException { return writeString(path, text, options); }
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
  static boolean exists(Path path, LinkOption... options) { return LabFile.exists(file(path)); }
  static boolean notExists(Path path, LinkOption... options) { return !LabFile.exists(file(path)); }
  static boolean isDirectory(Path path, LinkOption... options) { return LabFile.isDirectory(file(path)); }
  static boolean isRegularFile(Path path, LinkOption... options) { return LabFile.isFile(file(path)); }
  static InputStream newInputStream(Path path, OpenOption... options) throws IOException { return open(path); }
  static OutputStream newOutputStream(Path path, OpenOption... options) throws IOException { return create(path, options); }
  static Stream<String> lines(Path path, java.nio.charset.Charset charset) throws IOException { return lines(path); }
  static Path write(Path path, Iterable<? extends CharSequence> lines, java.nio.charset.Charset charset, OpenOption... options) throws IOException { return write(path, lines, options); }
  static long copy(InputStream input, Path to, CopyOption... options) throws IOException { place(to, options); byte[] bytes = input.readAllBytes(); write(to, bytes); return bytes.length; }
  static long copy(Path from, OutputStream output) throws IOException { byte[] bytes = readAllBytes(from); output.write(bytes); return bytes.length; }
  static boolean isReadable(Path path) { return exists(path); }
  static boolean isWritable(Path path) { return exists(path); }
  static boolean isExecutable(Path path) { return isDirectory(path); }
  static boolean isSymbolicLink(Path path) { return false; }
  static Path readSymbolicLink(Path path) throws IOException { throw new UnsupportedOperationException(); }
  static boolean isHidden(Path path) throws IOException { return path.getFileName() != null && path.getFileName().toString().startsWith("."); }
  static boolean isSameFile(Path one, Path other) throws IOException { return one.toAbsolutePath().normalize().equals(other.toAbsolutePath().normalize()); }
  static long mismatch(Path one, Path other) throws IOException {
    byte[] a = readAllBytes(one), b = readAllBytes(other);
    for (int i = 0; i < a.length && i < b.length; i++) if (a[i] != b[i]) return i;
    return a.length == b.length ? -1 : Math.min(a.length, b.length);
  }
  // The files of the project have no date of their own: it is the one of now.
  static FileTime getLastModifiedTime(Path path, LinkOption... options) throws IOException { size(path); return FileTime.fromMillis(System.currentTimeMillis()); }
  @SuppressWarnings("unchecked") static <A extends BasicFileAttributes> A readAttributes(Path path, Class<A> type, LinkOption... options) throws IOException {
    if (!exists(path)) throw new NoSuchFileException(path.toString());
    boolean folder = isDirectory(path); long size = folder ? 0 : size(path); FileTime now = FileTime.fromMillis(System.currentTimeMillis());
    return (A) new BasicFileAttributes() {
      public FileTime lastModifiedTime() { return now; }
      public FileTime lastAccessTime() { return now; }
      public FileTime creationTime() { return now; }
      public boolean isRegularFile() { return !folder; }
      public boolean isDirectory() { return folder; }
      public boolean isSymbolicLink() { return false; }
      public boolean isOther() { return false; }
      public long size() { return size; }
      public Object fileKey() { return null; }
    };
  }
  private static Path temporary(Path folder, String name, String end) {
    for (;;) { Path path = folder.resolve((name == null ? "" : name) + (long) (Math.random() * 1e18) + end); if (!exists(path)) return path; }
  }
  private static final Path TEMPORARY = Path.of("tmp");
  static Path createTempFile(Path folder, String name, String end, FileAttribute<?>... attributes) throws IOException { return createFile(temporary(folder, name, end == null ? ".tmp" : end)); }
  static Path createTempFile(String name, String end, FileAttribute<?>... attributes) throws IOException { return createTempFile(createDirectories(TEMPORARY), name, end); }
  static Path createTempDirectory(Path folder, String name, FileAttribute<?>... attributes) throws IOException { return createDirectory(temporary(folder, name, "")); }
  static Path createTempDirectory(String name, FileAttribute<?>... attributes) throws IOException { return createTempDirectory(createDirectories(TEMPORARY), name); }
  private static void visit(Path path, int depth, List<Path> found) throws IOException {
    found.add(path);
    if (depth > 0 && isDirectory(path)) for (Path inner : list(path).toList()) visit(inner, depth - 1, found);
  }
  static Stream<Path> walk(Path path, int depth, FileVisitOption... options) throws IOException {
    if (!exists(path)) throw new NoSuchFileException(path.toString());
    List<Path> found = new ArrayList<>(); visit(path, depth, found); return found.stream();
  }
  static Stream<Path> walk(Path path, FileVisitOption... options) throws IOException { return walk(path, Integer.MAX_VALUE); }
  static Stream<Path> find(Path path, int depth, java.util.function.BiPredicate<Path, BasicFileAttributes> wanted, FileVisitOption... options) throws IOException {
    List<Path> found = new ArrayList<>();
    for (Path item : walk(path, depth).toList()) if (wanted.test(item, readAttributes(item, BasicFileAttributes.class))) found.add(item);
    return found.stream();
  }
  static DirectoryStream<Path> newDirectoryStream(Path path) throws IOException {
    List<Path> found = list(path).toList();
    return new DirectoryStream<Path>() { public Iterator<Path> iterator() { return found.iterator(); } public void close() { } };
  }
  private static FileVisitResult tour(Path path, int depth, FileVisitor<? super Path> visitor) throws IOException {
    BasicFileAttributes attributes = readAttributes(path, BasicFileAttributes.class);
    if (!attributes.isDirectory() || depth <= 0) return visitor.visitFile(path, attributes);
    FileVisitResult answer = visitor.preVisitDirectory(path, attributes);
    if (answer != FileVisitResult.CONTINUE) return answer == FileVisitResult.SKIP_SUBTREE ? FileVisitResult.CONTINUE : answer;
    for (Path inner : list(path).toList()) {
      answer = tour(inner, depth - 1, visitor);
      if (answer == FileVisitResult.TERMINATE) return answer;
      if (answer == FileVisitResult.SKIP_SIBLINGS) break;
    }
    return visitor.postVisitDirectory(path, null);
  }
  static Path walkFileTree(Path path, FileVisitor<? super Path> visitor) throws IOException { return walkFileTree(path, Set.of(), Integer.MAX_VALUE, visitor); }
  static Path walkFileTree(Path path, Set<FileVisitOption> options, int depth, FileVisitor<? super Path> visitor) throws IOException {
    if (!exists(path)) visitor.visitFileFailed(path, new NoSuchFileException(path.toString())); else tour(path, depth, visitor);
    return path;
  }
  static Path createFile(Path path, FileAttribute<?>... attributes) throws IOException { if (!LabFile.createNewFile(file(path))) throw new FileAlreadyExistsException(path.toString()); return path; }
  static Path createDirectory(Path path, FileAttribute<?>... attributes) throws IOException { if (!LabFile.mkdir(file(path))) throw new FileAlreadyExistsException(path.toString()); return path; }
  static Path createDirectories(Path path, FileAttribute<?>... attributes) throws IOException { LabFile.mkdirs(file(path)); return path; }
  static Path copy(Path from, Path to, CopyOption... options) throws IOException { place(to, options); return write(to, readAllBytes(from)); }
  static Path move(Path from, Path to, CopyOption... options) throws IOException { place(to, options); write(to, readAllBytes(from)); delete(from); return to; }
  private static void place(Path to, CopyOption... options) throws IOException {
    for (CopyOption option : options) if (option == StandardCopyOption.REPLACE_EXISTING) return;
    if (exists(to)) throw new FileAlreadyExistsException(to.toString());
  }
  static Stream<Path> list(Path path) throws IOException {
    String[] names = LabFile.list(file(path));
    if (names == null) throw new NoSuchFileException(path.toString());
    List<Path> found = new ArrayList<>();
    for (String name : names) found.add(path.resolve(name));
    return found.stream();
  }
  static long size(Path path) throws IOException { return readAllBytes(path).length; }
  static boolean deleteIfExists(Path path) throws IOException { return LabFile.delete(file(path)); }
  static void delete(Path path) throws IOException { if (!LabFile.delete(file(path))) throw new NoSuchFileException(path.toString()); }
}
`,
  // java.io.File over the files of the project. The page answers three questions, asked as names of files that
  // no project can have: the list of the files, the removal of one, the creation of a folder.
  'LabFile.java': `
import java.io.*;
import java.util.*;

final class LabFile {
  private static String ask(String question) {
    // Without bars: TeaVM remembers the folders of the names that it has opened.
    try (InputStream input = new FileInputStream("\\u0007" + question.replace('/', '\\u0001'))) { return new String(input.readAllBytes(), "UTF-8"); }
    catch (IOException error) { return ""; }
  }
  private static String name(File file) {
    ArrayList<String> parts = new ArrayList<>();
    for (String part : file.getPath().replace('\\\\', '/').split("/")) {
      if (part.isEmpty() || part.equals(".")) continue;
      if (part.equals("..")) { if (!parts.isEmpty()) parts.remove(parts.size() - 1); } else parts.add(part);
    }
    return String.join("/", parts);
  }
  // One line for each file, with its size; the folders end with a slash.
  private static TreeMap<String, Long> all() {
    TreeMap<String, Long> found = new TreeMap<>();
    for (String line : ask("lista").split("\\n")) {
      int space = line.indexOf(' ');
      if (space > 0) found.put(line.substring(space + 1), Long.parseLong(line.substring(0, space)));
    }
    return found;
  }
  static boolean isFile(File file) { return all().containsKey(name(file)); }
  static boolean isDirectory(File file) { String name = name(file); return name.isEmpty() || all().containsKey(name + "/"); }
  static boolean exists(File file) { String name = name(file); TreeMap<String, Long> all = all(); return name.isEmpty() || all.containsKey(name) || all.containsKey(name + "/"); }
  static boolean canRead(File file) { return exists(file); }
  static long length(File file) { Long size = all().get(name(file)); return size == null ? 0 : size; }
  static boolean delete(File file) { return exists(file) && ask("togli " + name(file)).equals("si"); }
  static boolean mkdir(File file) { return !exists(file) && ask("crea " + name(file)).equals("si"); }
  static boolean mkdirs(File file) {
    if (exists(file)) return false;
    String path = "";
    for (String part : name(file).split("/")) { path += path.isEmpty() ? part : "/" + part; ask("crea " + path); }
    return isDirectory(file);
  }
  static boolean createNewFile(File file) throws IOException { if (exists(file)) return false; new FileOutputStream(file).close(); return true; }
  static boolean renameTo(File from, File to) {
    if (!isFile(from) || exists(to)) return false;
    try (InputStream input = new FileInputStream(from); OutputStream output = new FileOutputStream(to)) { output.write(input.readAllBytes()); }
    catch (IOException error) { return false; }
    return delete(from);
  }
  static String[] list(File file) {
    if (!isDirectory(file)) return null;
    String base = name(file).isEmpty() ? "" : name(file) + "/";
    ArrayList<String> found = new ArrayList<>();
    for (String path : all().keySet()) {
      if (!path.startsWith(base) || path.length() == base.length()) continue;
      String rest = path.substring(base.length());
      int slash = rest.indexOf('/');
      if (slash < 0 || slash == rest.length() - 1) found.add(slash < 0 ? rest : rest.substring(0, slash));
    }
    return found.toArray(new String[0]);
  }
  static File[] listFiles(File file) {
    String[] names = list(file);
    if (names == null) return null;
    File[] found = new File[names.length];
    for (int i = 0; i < names.length; i++) found[i] = new File(file, names[i]);
    return found;
  }
}
`,
  // Writers over System.out: in TeaVM the first flush() of one stops the program with a null reference.
  'LabConsole.java': `
final class LabConsole extends java.io.OutputStream {
  private final java.io.OutputStream out;
  private LabConsole(java.io.OutputStream out) { this.out = out; }
  static java.io.OutputStream of(java.io.OutputStream out) { return out == System.out || out == System.err ? new LabConsole(out) : out; }
  @Override public void write(int value) throws java.io.IOException { out.write(value); }
  @Override public void write(byte[] bytes, int from, int length) throws java.io.IOException { out.write(bytes, from, length); }
  @Override public void flush() { }
  @Override public void close() { }
}
`,
  'LabOutputStreamWriter.java': `
import java.io.*;
import java.nio.charset.Charset;

class LabOutputStreamWriter extends OutputStreamWriter {
  LabOutputStreamWriter(OutputStream out) { super(LabConsole.of(out)); }
  LabOutputStreamWriter(OutputStream out, String charset) throws UnsupportedEncodingException { super(LabConsole.of(out), charset); }
  LabOutputStreamWriter(OutputStream out, Charset charset) { super(LabConsole.of(out), charset); }
}
`,
  // PrintWriter with the constructors that take the name of a file.
  'LabPrintWriter.java': `
import java.io.*;

class LabPrintWriter extends PrintWriter {
  LabPrintWriter(String name) throws FileNotFoundException { super(new OutputStreamWriter(new FileOutputStream(name))); }
  LabPrintWriter(File file) throws FileNotFoundException { super(new OutputStreamWriter(new FileOutputStream(file))); }
  LabPrintWriter(Writer out) { super(out); }
  LabPrintWriter(Writer out, boolean flush) { super(out, flush); }
  LabPrintWriter(OutputStream out) { super(LabConsole.of(out)); }
  LabPrintWriter(OutputStream out, boolean flush) { super(LabConsole.of(out), flush); }
}
`,
  // Functions of Math that TeaVM computes with a visible error, with the results the documentation asks for.
  'LabMath.java': `
final class LabMath {
  static long round(double x) {
    if (x != x) return 0;
    if (x >= 9.2233720368547758E18) return Long.MAX_VALUE;
    if (x <= -9.2233720368547758E18) return Long.MIN_VALUE;
    double low = Math.floor(x);
    return (long) (x - low >= 0.5 ? low + 1 : low);
  }
  static int round(float x) { return (int) Math.max(Integer.MIN_VALUE, Math.min(Integer.MAX_VALUE, round((double) x))); }
  static double rint(double x) {
    if (x != x || Math.abs(x) >= 4503599627370496.0) return x;
    double low = Math.floor(x), part = x - low, whole = part < 0.5 || part == 0.5 && low % 2 == 0 ? low : low + 1;
    return whole == 0 && (x < 0 || 1 / x < 0) ? -0.0 : whole;
  }
  static double log10(double x) {
    double y = Math.log(x) / 2.302585092994046, n = rint(y);
    if (Math.abs(y - n) < 1e-9 && Math.abs(n) < 309 && Double.parseDouble("1E" + (int) n) == x) return n;
    return y;
  }
  static double cbrt(double x) {
    double a = Math.abs(x);
    if (a == 0 || a != a || a == Double.POSITIVE_INFINITY) return x;
    double y = Math.pow(a, 1 / 3.0);
    y -= (y * y * y - a) / (3 * y * y);
    double n = rint(y);
    if (n * n * n == a) y = n;
    return x < 0 ? -y : y;
  }
  static double hypot(double x, double y) {
    x = Math.abs(x); y = Math.abs(y);
    if (x == Double.POSITIVE_INFINITY || y == Double.POSITIVE_INFINITY) return Double.POSITIVE_INFINITY;
    double big = Math.max(x, y), small = Math.min(x, y);
    if (big != big || big == 0) return big;
    return big < 1e150 && small > 1e-150 || small == 0 ? Math.sqrt(x * x + y * y) : big * Math.sqrt(1 + (small / big) * (small / big));
  }
  static double tanh(double x) { return x > 22 ? 1 : x < -22 ? -1 : Math.tanh(x); }
  static double ulp(double x) {
    x = Math.abs(x);
    if (x != x || x == Double.POSITIVE_INFINITY) return x;
    if (x == Double.MAX_VALUE) return Math.pow(2, 971);
    return Double.longBitsToDouble(Double.doubleToLongBits(x) + 1) - x;
  }
  static double remainder(double x, double y) { return x - y * rint(x / y); }
}
`,
  'LabMissingFormatArgumentException.java': `
class LabMissingFormatArgumentException extends IllegalArgumentException {
  private final String specifier;
  LabMissingFormatArgumentException(String specifier) { this.specifier = specifier; }
  public String getFormatSpecifier() { return specifier; }
  @Override public String getMessage() { return "Format specifier '" + specifier + "'"; }
}
`,
  // The one of TeaVM explains itself with other words.
  'LabIllegalFormatConversionException.java': `
class LabIllegalFormatConversionException extends java.util.IllegalFormatConversionException {
  LabIllegalFormatConversionException(char kind, Class<?> type) { super(kind, type); }
  @Override public String getMessage() { return getConversion() + " != " + getArgumentClass().getName(); }
}
`,
  // String.format, printf and println(char[]): the formatter of TeaVM consumes an argument for %n and %%,
  // rounds in another way and knows a single language.
  'LabFormat.java': `
import java.io.*;
import java.math.*;
import java.util.*;

final class LabFormat {
  static void println(PrintStream out, char[] value) { out.println(String.valueOf(value)); }
  static PrintStream printf(PrintStream out, String format, Object[] values) { out.print(format(format, values)); return out; }
  static PrintStream printf(PrintStream out, Locale locale, String format, Object[] values) { out.print(format(locale, format, values)); return out; }
  static PrintWriter printf(PrintWriter out, String format, Object[] values) { out.print(format(format, values)); return out; }
  static PrintWriter printf(PrintWriter out, Locale locale, String format, Object[] values) { out.print(format(locale, format, values)); return out; }
  static String format(String format, Object[] values) { return format(Locale.US, format, values); }

  static String format(Locale locale, String format, Object[] values) {
    if (values == null) values = new Object[] {null};
    String language = locale == null ? "en" : locale.getLanguage();
    boolean comma = "it de es fr pt nl pl ru tr sv da nb fi cs el ro".contains(language) && !language.isEmpty() && !"CH".equals(locale == null ? "" : locale.getCountry());
    char point = comma ? ',' : '.';
    String group = !comma ? "," : language.equals("fr") ? "\\u202f" : "it de es nl pt tr da el ro".contains(language) ? "." : "\\u00a0";
    StringBuilder out = new StringBuilder();
    int next = 0, last = -1, length = format.length();
    for (int i = 0; i < length; ) {
      char c = format.charAt(i);
      if (c != '%') { out.append(c); i++; continue; }
      int start = i++, number = 0, width = -1, precision = -1;
      String flags = "";
      int digits = i;
      while (digits < length && Character.isDigit(format.charAt(digits))) digits++;
      if (digits > i && digits < length && format.charAt(digits) == '$') { number = Integer.parseInt(format.substring(i, digits)); i = digits + 1; }
      while (i < length && "-#+ 0,(<".indexOf(format.charAt(i)) >= 0) flags += format.charAt(i++);
      digits = i;
      while (i < length && Character.isDigit(format.charAt(i))) i++;
      if (i > digits) width = Integer.parseInt(format.substring(digits, i));
      if (i < length && format.charAt(i) == '.') {
        digits = ++i;
        while (i < length && Character.isDigit(format.charAt(i))) i++;
        if (i == digits) throw new UnknownFormatConversionException(".");
        precision = Integer.parseInt(format.substring(digits, i));
      }
      if (i >= length) throw new UnknownFormatConversionException("%");
      char kind = format.charAt(i++);
      if (kind == 'n') { out.append('\\n'); continue; }
      if (kind == '%') { pad(out, "%", width, flags); continue; }
      if ("bBhHsScCdoxXeEfgG".indexOf(kind) < 0) throw new UnknownFormatConversionException(String.valueOf(kind));
      int at = flags.indexOf('<') >= 0 ? last : number > 0 ? number - 1 : next++;
      if (at < 0 || at >= values.length) throw new LabMissingFormatArgumentException(format.substring(start, i));
      last = at;
      Object value = values[at];
      char lower = Character.toLowerCase(kind);
      String text;
      if (lower == 'b') text = value == null ? "false" : value instanceof Boolean ? value.toString() : "true";
      else if (value == null) text = "null";
      else if (lower == 's') text = value.toString();
      else if (lower == 'h') text = Integer.toHexString(value.hashCode());
      else if (lower == 'c') {
        if (value instanceof Character) text = value.toString();
        else if (value instanceof Integer || value instanceof Short || value instanceof Byte) text = new String(Character.toChars(((Number) value).intValue()));
        else throw wrong(kind, value);
      } else if (lower == 'd' || lower == 'o' || lower == 'x') text = integer(kind, lower, value, flags, width, group);
      else text = real(kind, lower, value, flags, width, precision, point, group);
      if ("bhs".indexOf(lower) >= 0 && precision >= 0 && precision < text.length()) text = text.substring(0, precision);
      if (Character.isUpperCase(kind)) text = text.toUpperCase();
      pad(out, text, width, flags);
    }
    return out.toString();
  }
  private static IllegalArgumentException wrong(char kind, Object value) { return new LabIllegalFormatConversionException(kind, value.getClass()); }
  private static void pad(StringBuilder out, String text, int width, String flags) {
    boolean left = flags.indexOf('-') >= 0;
    if (left) out.append(text);
    for (int i = text.length(); i < width; i++) out.append(' ');
    if (!left) out.append(text);
  }
  // Sign, zeros up to the width and groups of three digits around the digits of a number.
  private static String number(boolean negative, String whole, String rest, String flags, int width, String group) {
    if (flags.indexOf(',') >= 0) {
      StringBuilder grouped = new StringBuilder();
      for (int i = 0; i < whole.length(); i++) { if (i > 0 && (whole.length() - i) % 3 == 0) grouped.append(group); grouped.append(whole.charAt(i)); }
      whole = grouped.toString();
    }
    String before = negative ? flags.indexOf('(') >= 0 ? "(" : "-" : flags.indexOf('+') >= 0 ? "+" : flags.indexOf(' ') >= 0 ? " " : "", after = negative && flags.indexOf('(') >= 0 ? ")" : "";
    if (flags.indexOf('0') >= 0) while (before.length() + whole.length() + rest.length() + after.length() < width) whole = "0" + whole;
    return before + whole + rest + after;
  }
  private static String integer(char kind, char lower, Object value, String flags, int width, String group) {
    if (!(value instanceof Integer || value instanceof Long || value instanceof Short || value instanceof Byte || value instanceof BigInteger)) throw wrong(kind, value);
    if (lower == 'd') {
      String digits = value.toString();
      boolean negative = digits.startsWith("-");
      return number(negative, negative ? digits.substring(1) : digits, "", flags, width, group);
    }
    String digits;
    if (value instanceof BigInteger) digits = ((BigInteger) value).toString(lower == 'x' ? 16 : 8);
    else {
      long bits = ((Number) value).longValue();
      if (value instanceof Integer) bits &= 0xffffffffL; else if (value instanceof Short) bits &= 0xffff; else if (value instanceof Byte) bits &= 0xff;
      digits = lower == 'x' ? Long.toHexString(bits) : Long.toOctalString(bits);
    }
    if (flags.indexOf('#') >= 0) digits = (lower == 'x' ? "0x" : "0") + digits;
    if (flags.indexOf('0') >= 0) while (digits.length() < width) digits = "0" + digits;
    return digits;
  }
  private static String real(char kind, char lower, Object value, String flags, int width, int precision, char point, String group) {
    if (!(value instanceof Double || value instanceof Float || value instanceof BigDecimal)) throw wrong(kind, value);
    if (!(value instanceof BigDecimal)) {
      double number = ((Number) value).doubleValue();
      if (number != number) return "NaN";
      if (Double.isInfinite(number)) return number < 0 ? flags.indexOf('(') >= 0 ? "(Infinity)" : "-Infinity" : flags.indexOf('+') >= 0 ? "+Infinity" : "Infinity";
    }
    // digits and the position of the point, from the shortest text that gives back the same number
    String text = value.toString();
    boolean negative = text.startsWith("-");
    if (negative) text = text.substring(1);
    int exponent = 0, e = Math.max(text.indexOf('E'), text.indexOf('e'));
    if (e >= 0) { exponent = Integer.parseInt(text.charAt(e + 1) == '+' ? text.substring(e + 2) : text.substring(e + 1)); text = text.substring(0, e); }
    int dot = text.indexOf('.');
    String digits = dot < 0 ? text : text.substring(0, dot) + text.substring(dot + 1);
    int position = (dot < 0 ? text.length() : dot) + exponent, zeros = 0;
    while (zeros < digits.length() - 1 && digits.charAt(zeros) == '0') zeros++;
    digits = digits.substring(zeros); position -= zeros;
    boolean zero = digits.equals("0") || digits.isEmpty();
    if (zero) { digits = "0"; position = 1; }
    if (precision < 0) precision = 6;
    boolean plain = lower == 'f';
    if (lower == 'g') {
      if (precision == 0) precision = 1;
      String[] rounded = round(digits, position, precision);
      int power = Integer.parseInt(rounded[1]);
      plain = zero || power > -4 && power <= precision;
      precision = plain ? precision - (zero ? 1 : power) : precision - 1;
    }
    if (plain) {
      String[] rounded = round(digits, position, position + precision);
      String all = rounded[0];
      int whole = Integer.parseInt(rounded[1]);
      StringBuilder padded = new StringBuilder(all);
      while (whole < 1) { padded.insert(0, '0'); whole++; }
      while (padded.length() < whole + precision) padded.append('0');
      String decimals = padded.substring(whole, whole + precision);
      return number(negative, padded.substring(0, whole), precision > 0 ? point + decimals : "", flags, width, group);
    }
    String[] rounded = round(digits, position, precision + 1);
    StringBuilder all = new StringBuilder(rounded[0]);
    while (all.length() < precision + 1) all.append('0');
    int power = zero ? 0 : Integer.parseInt(rounded[1]) - 1, size = Math.abs(power);
    String rest = (precision > 0 ? point + all.substring(1, precision + 1) : "") + "e" + (power < 0 ? "-" : "+") + (size < 10 ? "0" : "") + size;
    return number(negative, all.substring(0, 1), rest, flags.replace(",", ""), width, group);
  }
  // The first kept digits, rounded half up, and the position of the point after the rounding.
  private static String[] round(String digits, int position, int kept) {
    if (kept < 0) return new String[] {"0", "1"};
    if (kept >= digits.length()) return new String[] {digits, "" + position};
    boolean up = digits.charAt(kept) >= '5';
    char[] out = digits.substring(0, kept).toCharArray();
    if (up) {
      int i = kept - 1;
      while (i >= 0 && out[i] == '9') out[i--] = '0';
      if (i < 0) return new String[] {"1" + new String(out), "" + (position + 1)};
      out[i]++;
    }
    return kept == 0 ? new String[] {"0", "1"} : new String[] {new String(out), "" + position};
  }
  // split("") gives one piece for each character, and a match without length at the start gives none.
  static String[] split(String text, String pattern) { return split(text, pattern, 0); }
  static String[] split(String text, String pattern, int limit) {
    if (pattern.isEmpty() && limit == 0 && !text.isEmpty()) {
      String[] out = new String[text.length()];
      for (int i = 0; i < out.length; i++) out[i] = text.substring(i, i + 1);
      return out;
    }
    String[] out = text.split(pattern, limit);
    if (out.length > 1 && out[0].isEmpty() && !text.isEmpty() && pattern.length() > 1) {
      java.util.regex.Matcher first = java.util.regex.Pattern.compile(pattern).matcher(text);
      if (first.find() && first.end() == 0) return Arrays.copyOfRange(out, 1, out.length);
    }
    return out;
  }
}
`,
  // The generator documented for java.util.Random: with the same seed, the same numbers as any other Java.
  'LabRandom.java': `
class LabRandom extends java.util.Random {
  private long state;
  private boolean ready;
  private double spare;
  private boolean hasSpare;
  LabRandom() { this((long) (Math.random() * (1L << 53))); }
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
  @Override public void nextBytes(byte[] bytes) {
    for (int i = 0; i < bytes.length; ) for (int r = nextInt(), n = Math.min(bytes.length - i, 4); n-- > 0; r >>= 8) bytes[i++] = (byte) r;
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
// What the texts of the program call: a copy for each package, because the classes without a package cannot be
// seen from the others.
export const nearby = pack => `${pack ? `package ${pack};` : ''}
final class LabHere {
  static Object none() { return null; }
  // A divisor that javac does not know in advance: compiled to WebAssembly, it stops at a division by zero
  // between constants instead of leaving it to the program.
  static int divisor(int value) { return value; }
  static long divisor(long value) { return value; }
  static float divisor(float value) { return value; }
  static double divisor(double value) { return value; }
}
`;
// Classes of Java that TeaVM does not have, added to the programs that name them.
export const ON_REQUEST = {
  'IO.java': [
    /\bIO\s*\.\s*(?:print|println|readln)\b/,
    `
final class IO {
  static void println(Object value) { System.out.println(value); }
  static void println() { System.out.println(); }
  static void print(Object value) { System.out.print(value); }
  static String readln(String prompt) { System.out.print(prompt); return readln(); }
  static String readln() {
    java.io.ByteArrayOutputStream line = new java.io.ByteArrayOutputStream();
    try {
      int next = System.in.read();
      if (next < 0) return null;
      while (next >= 0 && next != '\\n') { line.write(next); next = System.in.read(); }
      String text = new String(line.toByteArray(), "UTF-8");
      return text.endsWith("\\r") ? text.substring(0, text.length() - 1) : text;
    } catch (java.io.IOException error) { return null; }
  }
}
`,
  ],
  // System.console(): the lines come from the keyboard of the page.
  'LabTerminal.java': [
    /\bconsole\s*\(\s*\)/,
    `
final class LabTerminal {
  private static final LabTerminal ONLY = new LabTerminal();
  static LabTerminal get() { return ONLY; }
  String readLine() {
    System.out.flush();
    java.io.ByteArrayOutputStream line = new java.io.ByteArrayOutputStream();
    try {
      int next = LabInput.INSTANCE.read();
      if (next < 0) return null;
      while (next >= 0 && next != '\\n') { if (next != '\\r') line.write(next); next = LabInput.INSTANCE.read(); }
    } catch (java.io.IOException error) { return null; }
    return new String(line.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
  }
  String readLine(String text, Object... values) { printf(text, values); return readLine(); }
  char[] readPassword() { String line = readLine(); return line == null ? null : line.toCharArray(); }
  char[] readPassword(String text, Object... values) { printf(text, values); return readPassword(); }
  LabTerminal printf(String text, Object... values) { System.out.print(LabFormat.format(text, values)); return this; }
  LabTerminal format(String text, Object... values) { return printf(text, values); }
  java.io.PrintWriter writer() { return new java.io.PrintWriter(System.out, true); }
  java.io.Reader reader() { return new java.io.InputStreamReader(LabInput.get()); }
  void flush() { System.out.flush(); }
}
`,
  ],
  // Threads with the names that Java gives them; an error that stops one of them is told as Java does.
  'LabThread.java': [
    /\bThread\b/,
    `
class LabThread extends Thread {
  private static int count;
  private boolean begun;
  @Override public void start() {
    if (begun) throw new labj.lang.IllegalThreadStateException();
    begun = true; labj.lang.Ending.begins(this); super.start();
  }
  public static Thread startVirtualThread(Runnable work) { Thread thread = new LabThread(work, ""); thread.setDaemon(true); thread.start(); return thread; }
  static boolean alive(Thread thread) { return thread.isAlive() && (!(thread instanceof LabThread) || ((LabThread) thread).begun); }
  static {
    Thread.setDefaultUncaughtExceptionHandler((thread, error) -> {
      System.out.flush();
      System.err.print("Exception in thread \\"" + thread.getName() + "\\" ");
      error.printStackTrace();
    });
  }
  LabThread() { this(null, null); }
  LabThread(Runnable work) { this(work, null); }
  LabThread(String name) { this(null, name); }
  LabThread(Runnable work, String name) { super(work, name != null ? name : "Thread-" + count++); }
}
`,
  ],
  // Methods that TeaVM leaves out. parallel(): with a single processor a stream gives the same results one piece at a time.
  'LabMore.java': [
    /\b(?:parallel|parallelStream|sequential|parseUnsigned(?:Int|Long)|toPath|parallel(?:Prefix|Sort|SetAll)|getenv)\s*\(/,
    `
final class LabMore {
  static java.util.stream.IntStream parallel(java.util.stream.IntStream stream) { return stream; }
  static java.util.stream.LongStream parallel(java.util.stream.LongStream stream) { return stream; }
  static java.util.stream.DoubleStream parallel(java.util.stream.DoubleStream stream) { return stream; }
  static java.util.stream.Stream parallelStream(java.util.Collection values) { return values.stream(); }
  static java.nio.file.Path toPath(java.io.File file) { return java.nio.file.Path.of(file.getPath()); }
  static java.util.Map<String, String> getenv() { return java.util.Map.of(); }
  static int parseUnsignedInt(String text) { return parseUnsignedInt(text, 10); }
  static int parseUnsignedInt(String text, int radix) {
    long value = Long.parseLong(text, radix);
    if (value < 0 || value > 0xffffffffL) throw new NumberFormatException(String.format(value < 0 ? "Illegal leading minus sign on unsigned string %s." : "String value %s exceeds range of unsigned int.", text));
    return (int) value;
  }
  static long parseUnsignedLong(String text) { return parseUnsignedLong(text, 10); }
  static long parseUnsignedLong(String text, int radix) {
    java.math.BigInteger value;
    try { value = new java.math.BigInteger(text, radix); } catch (NumberFormatException error) { throw new NumberFormatException("For input string: \\"" + text + "\\""); }
    if (value.signum() < 0 || value.bitLength() > 64) throw new NumberFormatException(String.format(value.signum() < 0 ? "Illegal leading minus sign on unsigned string %s." : "String value %s exceeds range of unsigned long.", text));
    return value.longValue();
  }
  static void parallelSort(int[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(long[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(double[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(char[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(Comparable[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(Object[] values, java.util.Comparator order) { java.util.Arrays.sort(values, order); }
  static void parallelSetAll(int[] values, java.util.function.IntUnaryOperator make) { for (int i = 0; i < values.length; i++) values[i] = make.applyAsInt(i); }
  static void parallelPrefix(int[] values, java.util.function.IntBinaryOperator join) { for (int i = 1; i < values.length; i++) values[i] = join.applyAsInt(values[i - 1], values[i]); }
  static void parallelPrefix(long[] values, java.util.function.LongBinaryOperator join) { for (int i = 1; i < values.length; i++) values[i] = join.applyAsLong(values[i - 1], values[i]); }
}
`,
  ],
  'LabRoot.java': [
    /\bBigDecimal\b[\s\S]*\.\s*sqrt\s*\(/,
    `
final class LabRoot {
  // The integer root of a number with twice the digits; the last digit says whether something is left.
  static java.math.BigDecimal sqrt(java.math.BigDecimal x, java.math.MathContext given) {
    java.math.BigInteger ten = java.math.BigInteger.TEN, one = java.math.BigInteger.ONE;
    int wanted = x.scale() / 2, digits = given.getPrecision() == 0 ? x.precision() / 2 + 1 : given.getPrecision();
    if (x.signum() < 0) throw new ArithmeticException("Attempted square root of negative BigDecimal");
    if (x.signum() == 0) return java.math.BigDecimal.valueOf(0, wanted);
    int more = Math.max(0, 2 * digits + 4 - x.precision());
    if ((x.scale() + more & 1) != 0) more++;
    java.math.BigInteger n = x.unscaledValue().multiply(ten.pow(more)), r = one.shiftLeft(n.bitLength() / 2 + 1);
    for (;;) { java.math.BigInteger next = r.add(n.divide(r)).shiftRight(1); if (next.compareTo(r) >= 0) break; r = next; }
    int scale = (x.scale() + more) / 2;
    if (!r.multiply(r).equals(n)) {
      if (given.getPrecision() == 0) throw new ArithmeticException("Computed square root not exact.");
      return new java.math.BigDecimal(r.multiply(ten).add(one), scale + 1).round(given);
    }
    java.math.BigDecimal root = new java.math.BigDecimal(r, scale).stripTrailingZeros().round(given);
    while (root.scale() < wanted && (given.getPrecision() == 0 || root.precision() < given.getPrecision())) root = root.setScale(root.scale() + 1);
    return root;
  }
}
`,
  ],
  'LabStringJoiner.java': [
    /\bStringJoiner\b/,
    `
final class LabStringJoiner {
  private final String prefix, delimiter, suffix;
  private StringBuilder text;
  private String empty;
  public LabStringJoiner(CharSequence delimiter) { this(delimiter, "", ""); }
  public LabStringJoiner(CharSequence delimiter, CharSequence prefix, CharSequence suffix) {
    this.prefix = prefix.toString(); this.delimiter = delimiter.toString(); this.suffix = suffix.toString();
  }
  public LabStringJoiner setEmptyValue(CharSequence value) { empty = value.toString(); return this; }
  public LabStringJoiner add(CharSequence value) {
    if (text == null) text = new StringBuilder(); else text.append(delimiter);
    text.append(value);
    return this;
  }
  public LabStringJoiner merge(LabStringJoiner other) { return other.text == null ? this : add(other.text.toString()); }
  public int length() { return toString().length(); }
  @Override public String toString() { return text == null && empty != null ? empty : prefix + (text == null ? "" : text) + suffix; }
}
`,
  ],
};
// Classes of java.util that TeaVM does not have, with their name in the laboratory. javac needs their
// declaration: [name, extended class, methods].
export const ADDED = {
  LabStringJoiner: [
    'java/util/StringJoiner',
    'java/lang/Object',
    [
      '<init>(Ljava/lang/CharSequence;)V',
      '<init>(Ljava/lang/CharSequence;Ljava/lang/CharSequence;Ljava/lang/CharSequence;)V',
      'setEmptyValue(Ljava/lang/CharSequence;)Ljava/util/StringJoiner;',
      'add(Ljava/lang/CharSequence;)Ljava/util/StringJoiner;',
      'merge(Ljava/util/StringJoiner;)Ljava/util/StringJoiner;',
      'length()I',
      'toString()Ljava/lang/String;',
    ],
  ],
  LabMissingFormatArgumentException: [
    'java/util/MissingFormatArgumentException',
    'java/lang/IllegalArgumentException',
    [
      '<init>(Ljava/lang/String;)V',
      'getFormatSpecifier()Ljava/lang/String;',
      'getMessage()Ljava/lang/String;',
    ],
  ],
};
// Starts the class of the user and reports what stops it, as the java command does. call: how to reach main. pack:
// the package of that class, which is seen from there even when it is not public.
// threads: the program can have other threads, which go on after the end of main.
export const launcher = (call, pack, threads = false) => `${pack ? `package ${pack};` : ''}
final class LabMain {
  public static void main(String[] args) throws Throwable {
    boolean failed = false;
    try {
      ${call};
    } catch (Throwable error) {
      System.out.flush();
      System.err.print("Exception in thread \\"main\\" ");
      error.printStackTrace();
      failed = true;
    }${threads ? '\n    labj.lang.Ending.last(failed);' : ''}
    if (failed) System.err.print("\\u0003!\\u0003");
  }
}
`;

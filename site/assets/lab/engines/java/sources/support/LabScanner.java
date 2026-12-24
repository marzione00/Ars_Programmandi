// java.util.Scanner of TeaVM reads its source to the end before the first answer, so it cannot be used
// with a person at the keyboard. This one takes the place of it in the classes of the user.
import java.util.*;
import java.io.*;
import java.math.*;

class LabScanner implements Iterator<String>, Closeable {
  private interface Delimiter {
    int length(CharSequence text, int from);
  }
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
  LabScanner(String value) {
    source = null;
    text.append(value);
    ended = true;
  }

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
  LabScanner useLocale(Locale locale) {
    place = locale;
    return this;
  }
  LabScanner useRadix(int radix) {
    base = radix;
    return this;
  }
  LabScanner reset() {
    delimiter = LabScanner::spaces;
    between = null;
    base = 10;
    return this;
  }
  java.util.regex.Pattern delimiter() {
    return between != null ? between : java.util.regex.Pattern.compile("\s+");
  }
  Locale locale() { return place; }
  int radix() { return base; }
  IOException ioException() { return null; }
  @Override
  public void remove() {
    throw new UnsupportedOperationException();
  }
  // Tokens and pieces of the text chosen by a pattern.
  boolean hasNext(java.util.regex.Pattern pattern) {
    String value = peek();
    return value != null && pattern.matcher(value).matches();
  }
  boolean hasNext(String pattern) { return hasNext(java.util.regex.Pattern.compile(pattern)); }
  String next(java.util.regex.Pattern pattern) {
    String value = number();
    if (!pattern.matcher(value).matches()) throw new InputMismatchException();
    return next();
  }
  String next(String pattern) { return next(java.util.regex.Pattern.compile(pattern)); }
  private java.util.regex.MatchResult last;
  java.util.regex.MatchResult match() {
    if (last == null) throw new IllegalStateException("No match result available");
    return last;
  }
  private String find(java.util.regex.Pattern pattern, int end, boolean here) {
    java.util.regex.Matcher matcher = pattern.matcher(text.substring(at, end));
    if (!(here ? matcher.lookingAt() : matcher.find())) return null;
    last = matcher.toMatchResult();
    at += matcher.end();
    return matcher.group();
  }
  String findInLine(java.util.regex.Pattern pattern) {
    int end = lineEnd();
    return end < 0 ? null : find(pattern, end, false);
  }
  String findInLine(String pattern) { return findInLine(java.util.regex.Pattern.compile(pattern)); }
  String findWithinHorizon(java.util.regex.Pattern pattern, int horizon) {
    while ((horizon == 0 || text.length() - at < horizon) && more()) {
    }
    return find(pattern, horizon == 0 ? text.length() : Math.min(text.length(), at + horizon), false);
  }
  String findWithinHorizon(String pattern, int horizon) {
    return findWithinHorizon(java.util.regex.Pattern.compile(pattern), horizon);
  }
  LabScanner skip(java.util.regex.Pattern pattern) {
    if (at == text.length()) more();
    if (find(pattern, text.length(), true) == null) throw new NoSuchElementException();
    return this;
  }
  LabScanner skip(String pattern) { return skip(java.util.regex.Pattern.compile(pattern)); }
  java.util.stream.Stream<String> tokens() {
    List<String> found = new ArrayList<>();
    while (hasNext()) found.add(next());
    return found.stream();
  }
  java.util.stream.Stream<java.util.regex.MatchResult> findAll(java.util.regex.Pattern pattern) {
    List<java.util.regex.MatchResult> found = new ArrayList<>();
    while (findWithinHorizon(pattern, 0) != null) found.add(last);
    return found.stream();
  }
  java.util.stream.Stream<java.util.regex.MatchResult> findAll(String pattern) {
    return findAll(java.util.regex.Pattern.compile(pattern));
  }

  private boolean more() {
    if (closed) throw new IllegalStateException("Scanner closed");
    if (ended) return false;
    try {
      if (at > 4096) {
        text.delete(0, at);
        at = 0;
      }
      int next = source.read();
      if (next < 0) {
        ended = true;
        return false;
      }
      while (next >= 0) {
        text.append((char) next);
        if (next == '\n') break;
        next = source.read();
      }
      return true;
    } catch (IOException error) {
      ended = true;
      return false;
    }
  }
  // Start and end of the next token, or null when the input is over. Nothing is consumed.
  private int[] token() {
    int start = at;
    while (true) {
      int skipped = delimiter.length(text, start);
      start += skipped;
      if (start < text.length()) {
        if (skipped == 0 || delimiter.length(text, start) == 0) break;
      } else if (!more())
        return null;
    }
    int end = start;
    while (true) {
      if (end == text.length()) {
        if (!more()) break;
      } else if (delimiter.length(text, end) > 0)
        break;
      else
        end++;
    }
    return new int[] {start, end};
  }
  private String peek() {
    if (closed) throw new IllegalStateException("Scanner closed");
    int[] found = token();
    return found == null ? null : text.substring(found[0], found[1]);
  }
  @Override
  public boolean hasNext() {
    return peek() != null;
  }
  @Override
  public String next() {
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
  private static InputMismatchException mismatch(String value) {
    return new InputMismatchException("For input string: \"" + value + "\"");
  }
  int nextInt() { return nextInt(base); }
  boolean hasNextInt() { return hasNextInt(base); }
  int nextInt(int r) {
    String v = number();
    int n;
    try {
      n = Integer.parseInt(v, r);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextInt(int r) {
    String v = peek();
    if (v == null) return false;
    try {
      Integer.parseInt(v, r);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  long nextLong() { return nextLong(base); }
  boolean hasNextLong() { return hasNextLong(base); }
  long nextLong(int r) {
    String v = number();
    long n;
    try {
      n = Long.parseLong(v, r);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextLong(int r) {
    String v = peek();
    if (v == null) return false;
    try {
      Long.parseLong(v, r);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  short nextShort() { return nextShort(base); }
  boolean hasNextShort() { return hasNextShort(base); }
  short nextShort(int r) {
    String v = number();
    short n;
    try {
      n = Short.parseShort(v, r);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextShort(int r) {
    String v = peek();
    if (v == null) return false;
    try {
      Short.parseShort(v, r);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  byte nextByte() { return nextByte(base); }
  boolean hasNextByte() { return hasNextByte(base); }
  byte nextByte(int r) {
    String v = number();
    byte n;
    try {
      n = Byte.parseByte(v, r);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextByte(int r) {
    String v = peek();
    if (v == null) return false;
    try {
      Byte.parseByte(v, r);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  BigInteger nextBigInteger() { return nextBigInteger(base); }
  boolean hasNextBigInteger() { return hasNextBigInteger(base); }
  BigInteger nextBigInteger(int r) {
    String v = number();
    BigInteger n;
    try {
      n = new BigInteger(v, r);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextBigInteger(int r) {
    String v = peek();
    if (v == null) return false;
    try {
      new BigInteger(v, r);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  double nextDouble() {
    String v = number();
    double n;
    try {
      n = Double.parseDouble(v);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextDouble() {
    String v = peek();
    if (v == null) return false;
    try {
      Double.parseDouble(v);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  float nextFloat() {
    String v = number();
    float n;
    try {
      n = Float.parseFloat(v);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextFloat() {
    String v = peek();
    if (v == null) return false;
    try {
      Float.parseFloat(v);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  BigDecimal nextBigDecimal() {
    String v = number();
    BigDecimal n;
    try {
      n = new BigDecimal(v);
    } catch (NumberFormatException e) {
      throw mismatch(v);
    }
    next();
    return n;
  }
  boolean hasNextBigDecimal() {
    String v = peek();
    if (v == null) return false;
    try {
      new BigDecimal(v);
      return true;
    } catch (NumberFormatException e) {
      return false;
    }
  }
  boolean nextBoolean() {
    String v = number();
    if (!hasNextBoolean()) throw mismatch(v);
    next();
    return v.equalsIgnoreCase("true");
  }
  boolean hasNextBoolean() {
    String v = peek();
    return v != null && (v.equalsIgnoreCase("true") || v.equalsIgnoreCase("false"));
  }
  private int lineEnd() {
    int end = at;
    while (true) {
      while (end < text.length()) {
        if (text.charAt(end) == '\n') return end;
        end++;
      }
      if (!more()) return end > at ? end : -1;
    }
  }
  boolean hasNextLine() {
    if (closed) throw new IllegalStateException("Scanner closed");
    return lineEnd() >= 0;
  }
  String nextLine() {
    if (closed) throw new IllegalStateException("Scanner closed");
    int end = lineEnd();
    if (end < 0) throw new NoSuchElementException("No line found");
    String line = text.substring(at, end);
    at = Math.min(end + 1, text.length());
    return line.endsWith("\r") ? line.substring(0, line.length() - 1) : line;
  }
  @Override
  public void close() {
    closed = true;
  }
}

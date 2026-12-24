final class LabRuntime {
  private static int passed;
  static void inside() { passed++; }
  // The message of an exception made from another one.
  static String told(Throwable cause) { return cause == null ? null : cause.toString(); }
  static void raise(Throwable error) throws Throwable {
    notNull(error, "Cannot throw exception");
    throw error;
  }
  static final class Exit extends Error {
    final int code;
    Exit(int code) {
      super("exit");
      this.code = code;
    }
  }
  static void notNull(Object value, String action) {
    if (value == null) throw new NullPointerException(action + " because the reference is null");
  }
  static void index(Object array, int index) {
    int length = length(array);
    if (index < 0 || index >= length)
      throw new ArrayIndexOutOfBoundsException("Index " + index + " out of bounds for length " + length);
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
    if (value != null && !matches)
      throw new ClassCastException(
          "class " + value.getClass().getName() + " cannot be cast to class " + type);
  }
  static boolean never;
  static boolean never() { return never; }
  static void noArray(String action) {
    throw new NullPointerException(action + " because the reference is null");
  }
  static double remainder(double a, double b) { return b == 0 ? Double.NaN : a % b; }
  static float remainder(float a, float b) { return b == 0 ? Float.NaN : a % b; }
  // The clock of the laboratory, the same one of currentTimeMillis: a program that runs again after an
  // answer finds the same times.
  static long nanoTime() { return System.currentTimeMillis() * 1000000L; }
  static int hash(long value) { return (int) (value ^ (value >>> 32)); }
  static String text(int codePoint) { return new String(Character.toChars(codePoint)); }

  // Messages and types of the exceptions as in an ordinary Java.
  private static NumberFormatException notNumber(String value) {
    return new NumberFormatException(
        value == null ? "Cannot parse null string" : "For input string: \"" + value + "\"");
  }
  static int parseInt(String value) {
    try {
      return Integer.parseInt(value);
    } catch (NumberFormatException | NullPointerException error) {
      throw notNumber(value);
    }
  }
  static Integer valueOf(String value) { return Integer.valueOf(parseInt(value)); }
  static long parseLong(String value) {
    try {
      return Long.parseLong(value);
    } catch (NumberFormatException | NullPointerException error) {
      throw notNumber(value);
    }
  }
  static double parseDouble(String value) {
    if (value == null) throw new NullPointerException("Cannot parse null string");
    try {
      return Double.parseDouble(value);
    } catch (NumberFormatException error) {
      throw new NumberFormatException(
          value.trim().isEmpty() ? "empty String" : "For input string: \"" + value + "\"");
    }
  }
  static char charAt(String value, int index) {
    if (index < 0 || index >= value.length())
      throw new StringIndexOutOfBoundsException(
          "Index " + index + " out of bounds for length " + value.length());
    return value.charAt(index);
  }
  static String substring(String value, int begin) { return substring(value, begin, value.length()); }
  static String substring(String value, int begin, int end) {
    if (begin < 0 || begin > end || end > value.length())
      throw new StringIndexOutOfBoundsException(
          "begin " + begin + ", end " + end + ", length " + value.length());
    return value.substring(begin, end);
  }
  static String concat(String value, String other) {
    if (other == null)
      throw new NullPointerException("Cannot invoke \"String.isEmpty()\" because \"str\" is null");
    return value.concat(other);
  }
  private static void position(int index, int size) {
    if (index < 0 || index >= size)
      throw new IndexOutOfBoundsException("Index " + index + " out of bounds for length " + size);
  }
  static Object get(java.util.List<Object> list, int index) {
    position(index, list.size());
    return list.get(index);
  }
  static Object set(java.util.List<Object> list, int index, Object value) {
    position(index, list.size());
    return list.set(index, value);
  }
  static Object remove(java.util.List<Object> list, int index) {
    position(index, list.size());
    return list.remove(index);
  }
  static Object some(Object value) { return value == null ? "" : value; }
  // The page reads the code and stops the program there: finally blocks and catch clauses do not run.
  static void exit(int code) {
    System.out.flush();
    System.err.print("\u0003" + code + "\u0003\n");
    System.err.flush();
    throw new Exit(code);
  }
}

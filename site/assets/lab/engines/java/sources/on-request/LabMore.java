// Methods that TeaVM leaves out. parallel(): with a single processor a stream gives the same results one
// piece at a time.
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
    if (value < 0 || value > 0xffffffffL)
      throw new NumberFormatException(
          String.format(value < 0 ? "Illegal leading minus sign on unsigned string %s."
                                  : "String value %s exceeds range of unsigned int.",
              text));
    return (int) value;
  }
  static long parseUnsignedLong(String text) { return parseUnsignedLong(text, 10); }
  static long parseUnsignedLong(String text, int radix) {
    java.math.BigInteger value;
    try {
      value = new java.math.BigInteger(text, radix);
    } catch (NumberFormatException error) {
      throw new NumberFormatException("For input string: \"" + text + "\"");
    }
    if (value.signum() < 0 || value.bitLength() > 64)
      throw new NumberFormatException(
          String.format(value.signum() < 0 ? "Illegal leading minus sign on unsigned string %s."
                                           : "String value %s exceeds range of unsigned long.",
              text));
    return value.longValue();
  }
  static void parallelSort(int[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(long[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(double[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(char[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(Comparable[] values) { java.util.Arrays.sort(values); }
  static void parallelSort(Object[] values, java.util.Comparator order) {
    java.util.Arrays.sort(values, order);
  }
  static void parallelSetAll(int[] values, java.util.function.IntUnaryOperator make) {
    for (int i = 0; i < values.length; i++) values[i] = make.applyAsInt(i);
  }
  static void parallelPrefix(int[] values, java.util.function.IntBinaryOperator join) {
    for (int i = 1; i < values.length; i++) values[i] = join.applyAsInt(values[i - 1], values[i]);
  }
  static void parallelPrefix(long[] values, java.util.function.LongBinaryOperator join) {
    for (int i = 1; i < values.length; i++) values[i] = join.applyAsLong(values[i - 1], values[i]);
  }
}

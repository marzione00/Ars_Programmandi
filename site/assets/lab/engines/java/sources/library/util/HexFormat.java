package labj.util;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public final class HexFormat {
  private final String delimiter, prefix, suffix;
  private final boolean upper;
  private HexFormat(String delimiter, String prefix, String suffix, boolean upper) {
    this.delimiter = delimiter;
    this.prefix = prefix;
    this.suffix = suffix;
    this.upper = upper;
  }
  public static HexFormat of() { return new HexFormat("", "", "", false); }
  public static HexFormat ofDelimiter(String delimiter) { return new HexFormat(delimiter, "", "", false); }
  public HexFormat withDelimiter(String value) { return new HexFormat(value, prefix, suffix, upper); }
  public HexFormat withPrefix(String value) { return new HexFormat(delimiter, value, suffix, upper); }
  public HexFormat withSuffix(String value) { return new HexFormat(delimiter, prefix, value, upper); }
  public HexFormat withUpperCase() { return new HexFormat(delimiter, prefix, suffix, true); }
  public HexFormat withLowerCase() { return new HexFormat(delimiter, prefix, suffix, false); }
  public String formatHex(byte[] bytes) { return formatHex(bytes, 0, bytes.length); }
  public String formatHex(byte[] bytes, int from, int to) {
    StringBuilder out = new StringBuilder();
    for (int i = from; i < to; i++) {
      if (i > from) out.append(delimiter);
      out.append(prefix).append(toHexDigits(bytes[i])).append(suffix);
    }
    return out.toString();
  }
  public byte[] parseHex(CharSequence text) {
    String all = text.toString();
    int step = delimiter.length() + prefix.length() + 2 + suffix.length();
    if (all.isEmpty()) return new byte[0];
    if ((all.length() + delimiter.length()) % step != 0)
      throw new IllegalArgumentException("string is incorrect length: " + all.length());
    byte[] out = new byte[(all.length() + delimiter.length()) / step];
    for (int i = 0; i < out.length; i++) {
      int at = i * step + prefix.length();
      out[i] = (byte) (fromHexDigit(all.charAt(at)) << 4 | fromHexDigit(all.charAt(at + 1)));
    }
    return out;
  }
  private String digits(long value, int count) {
    StringBuilder out = new StringBuilder();
    while (count-- > 0)
      out.append((upper ? "0123456789ABCDEF" : "0123456789abcdef").charAt((int) (value >>> 4 * count) & 15));
    return out.toString();
  }
  public String toHexDigits(byte value) { return digits(value, 2); }
  public String toHexDigits(char value) { return digits(value, 4); }
  public String toHexDigits(short value) { return digits(value, 4); }
  public String toHexDigits(int value) { return digits(value, 8); }
  public String toHexDigits(long value) { return digits(value, 16); }
  public String toHexDigits(long value, int count) { return digits(value, count); }
  public static boolean isHexDigit(int c) { return Character.digit((char) c, 16) >= 0; }
  public static int fromHexDigit(int c) {
    int value = Character.digit((char) c, 16);
    if (value < 0) throw new NumberFormatException("not a hexadecimal digit: \"" + (char) c + "\" = " + c);
    return value;
  }
  public static int fromHexDigits(CharSequence text) { return (int) Long.parseLong(text.toString(), 16); }
}

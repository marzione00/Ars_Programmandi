// String.format, printf and println(char[]): the formatter of TeaVM consumes an argument for %n and %%,
// rounds in another way and knows a single language.
import java.io.*;
import java.math.*;
import java.util.*;

final class LabFormat {
  static void println(PrintStream out, char[] value) { out.println(String.valueOf(value)); }
  static PrintStream printf(PrintStream out, String format, Object[] values) {
    out.print(format(format, values));
    return out;
  }
  static PrintStream printf(PrintStream out, Locale locale, String format, Object[] values) {
    out.print(format(locale, format, values));
    return out;
  }
  static PrintWriter printf(PrintWriter out, String format, Object[] values) {
    out.print(format(format, values));
    return out;
  }
  static PrintWriter printf(PrintWriter out, Locale locale, String format, Object[] values) {
    out.print(format(locale, format, values));
    return out;
  }
  static String format(String format, Object[] values) { return format(Locale.US, format, values); }

  static String format(Locale locale, String format, Object[] values) {
    if (values == null) values = new Object[] {null};
    String language = locale == null ? "en" : locale.getLanguage();
    boolean comma = "it de es fr pt nl pl ru tr sv da nb fi cs el ro".contains(language)
        && !language.isEmpty() && !"CH".equals(locale == null ? "" : locale.getCountry());
    char point = comma ? ',' : '.';
    String group = !comma                                   ? ","
        : language.equals("fr")                             ? "\u202f"
        : "it de es nl pt tr da el ro".contains(language) ? "."
                                                            : "\u00a0";
    StringBuilder out = new StringBuilder();
    int next = 0, last = -1, length = format.length();
    for (int i = 0; i < length;) {
      char c = format.charAt(i);
      if (c != '%') {
        out.append(c);
        i++;
        continue;
      }
      int start = i++, number = 0, width = -1, precision = -1;
      String flags = "";
      int digits = i;
      while (digits < length && Character.isDigit(format.charAt(digits))) digits++;
      if (digits > i && digits < length && format.charAt(digits) == '$') {
        number = Integer.parseInt(format.substring(i, digits));
        i = digits + 1;
      }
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
      if (kind == 'n') {
        out.append('\n');
        continue;
      }
      if (kind == '%') {
        pad(out, "%", width, flags);
        continue;
      }
      if ("bBhHsScCdoxXeEfgG".indexOf(kind) < 0)
        throw new UnknownFormatConversionException(String.valueOf(kind));
      int at = flags.indexOf('<') >= 0 ? last : number > 0 ? number - 1 : next++;
      if (at < 0 || at >= values.length)
        throw new LabMissingFormatArgumentException(format.substring(start, i));
      last = at;
      Object value = values[at];
      char lower = Character.toLowerCase(kind);
      String text;
      if (lower == 'b')
        text = value == null ? "false" : value instanceof Boolean ? value.toString() : "true";
      else if (value == null)
        text = "null";
      else if (lower == 's')
        text = value.toString();
      else if (lower == 'h')
        text = Integer.toHexString(value.hashCode());
      else if (lower == 'c') {
        if (value instanceof Character)
          text = value.toString();
        else if (value instanceof Integer || value instanceof Short || value instanceof Byte)
          text = new String(Character.toChars(((Number) value).intValue()));
        else
          throw wrong(kind, value);
      } else if (lower == 'd' || lower == 'o' || lower == 'x')
        text = integer(kind, lower, value, flags, width, group);
      else
        text = real(kind, lower, value, flags, width, precision, point, group);
      if ("bhs".indexOf(lower) >= 0 && precision >= 0 && precision < text.length())
        text = text.substring(0, precision);
      if (Character.isUpperCase(kind)) text = text.toUpperCase();
      pad(out, text, width, flags);
    }
    return out.toString();
  }
  private static IllegalArgumentException wrong(char kind, Object value) {
    return new LabIllegalFormatConversionException(kind, value.getClass());
  }
  private static void pad(StringBuilder out, String text, int width, String flags) {
    boolean left = flags.indexOf('-') >= 0;
    if (left) out.append(text);
    for (int i = text.length(); i < width; i++) out.append(' ');
    if (!left) out.append(text);
  }
  // Sign, zeros up to the width and groups of three digits around the digits of a number.
  private static String number(
      boolean negative, String whole, String rest, String flags, int width, String group) {
    if (flags.indexOf(',') >= 0) {
      StringBuilder grouped = new StringBuilder();
      for (int i = 0; i < whole.length(); i++) {
        if (i > 0 && (whole.length() - i) % 3 == 0) grouped.append(group);
        grouped.append(whole.charAt(i));
      }
      whole = grouped.toString();
    }
    String before = negative      ? flags.indexOf('(') >= 0 ? "(" : "-"
        : flags.indexOf('+') >= 0 ? "+"
        : flags.indexOf(' ') >= 0 ? " "
                                  : "",
           after = negative && flags.indexOf('(') >= 0 ? ")" : "";
    if (flags.indexOf('0') >= 0)
      while (before.length() + whole.length() + rest.length() + after.length() < width) whole = "0" + whole;
    return before + whole + rest + after;
  }
  private static String integer(char kind, char lower, Object value, String flags, int width, String group) {
    if (!(value instanceof Integer || value instanceof Long || value instanceof Short || value instanceof Byte
            || value instanceof BigInteger))
      throw wrong(kind, value);
    if (lower == 'd') {
      String digits = value.toString();
      boolean negative = digits.startsWith("-");
      return number(negative, negative ? digits.substring(1) : digits, "", flags, width, group);
    }
    String digits;
    if (value instanceof BigInteger)
      digits = ((BigInteger) value).toString(lower == 'x' ? 16 : 8);
    else {
      long bits = ((Number) value).longValue();
      if (value instanceof Integer)
        bits &= 0xffffffffL;
      else if (value instanceof Short)
        bits &= 0xffff;
      else if (value instanceof Byte)
        bits &= 0xff;
      digits = lower == 'x' ? Long.toHexString(bits) : Long.toOctalString(bits);
    }
    if (flags.indexOf('#') >= 0) digits = (lower == 'x' ? "0x" : "0") + digits;
    if (flags.indexOf('0') >= 0)
      while (digits.length() < width) digits = "0" + digits;
    return digits;
  }
  private static String real(
      char kind, char lower, Object value, String flags, int width, int precision, char point, String group) {
    if (!(value instanceof Double || value instanceof Float || value instanceof BigDecimal))
      throw wrong(kind, value);
    if (!(value instanceof BigDecimal)) {
      double number = ((Number) value).doubleValue();
      if (number != number) return "NaN";
      if (Double.isInfinite(number))
        return number < 0             ? flags.indexOf('(') >= 0 ? "(Infinity)" : "-Infinity"
            : flags.indexOf('+') >= 0 ? "+Infinity"
                                      : "Infinity";
    }
    // digits and the position of the point, from the shortest text that gives back the same number
    String text = value.toString();
    boolean negative = text.startsWith("-");
    if (negative) text = text.substring(1);
    int exponent = 0, e = Math.max(text.indexOf('E'), text.indexOf('e'));
    if (e >= 0) {
      exponent = Integer.parseInt(text.charAt(e + 1) == '+' ? text.substring(e + 2) : text.substring(e + 1));
      text = text.substring(0, e);
    }
    int dot = text.indexOf('.');
    String digits = dot < 0 ? text : text.substring(0, dot) + text.substring(dot + 1);
    int position = (dot < 0 ? text.length() : dot) + exponent, zeros = 0;
    while (zeros < digits.length() - 1 && digits.charAt(zeros) == '0') zeros++;
    digits = digits.substring(zeros);
    position -= zeros;
    boolean zero = digits.equals("0") || digits.isEmpty();
    if (zero) {
      digits = "0";
      position = 1;
    }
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
      while (whole < 1) {
        padded.insert(0, '0');
        whole++;
      }
      while (padded.length() < whole + precision) padded.append('0');
      String decimals = padded.substring(whole, whole + precision);
      return number(
          negative, padded.substring(0, whole), precision > 0 ? point + decimals : "", flags, width, group);
    }
    String[] rounded = round(digits, position, precision + 1);
    StringBuilder all = new StringBuilder(rounded[0]);
    while (all.length() < precision + 1) all.append('0');
    int power = zero ? 0 : Integer.parseInt(rounded[1]) - 1, size = Math.abs(power);
    String rest = (precision > 0 ? point + all.substring(1, precision + 1) : "") + "e"
        + (power < 0 ? "-" : "+") + (size < 10 ? "0" : "") + size;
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

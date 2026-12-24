final class IO {
  static void println(Object value) { System.out.println(value); }
  static void println() { System.out.println(); }
  static void print(Object value) { System.out.print(value); }
  static String readln(String prompt) {
    System.out.print(prompt);
    return readln();
  }
  static String readln() {
    java.io.ByteArrayOutputStream line = new java.io.ByteArrayOutputStream();
    try {
      int next = System.in.read();
      if (next < 0) return null;
      while (next >= 0 && next != '\n') {
        line.write(next);
        next = System.in.read();
      }
      String text = new String(line.toByteArray(), "UTF-8");
      return text.endsWith("\r") ? text.substring(0, text.length() - 1) : text;
    } catch (java.io.IOException error) {
      return null;
    }
  }
}

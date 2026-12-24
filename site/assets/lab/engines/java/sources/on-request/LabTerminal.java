// System.console(): the lines come from the keyboard of the page.
final class LabTerminal {
  private static final LabTerminal ONLY = new LabTerminal();
  static LabTerminal get() { return ONLY; }
  String readLine() {
    System.out.flush();
    java.io.ByteArrayOutputStream line = new java.io.ByteArrayOutputStream();
    try {
      int next = LabInput.INSTANCE.read();
      if (next < 0) return null;
      while (next >= 0 && next != '\n') {
        if (next != '\r') line.write(next);
        next = LabInput.INSTANCE.read();
      }
    } catch (java.io.IOException error) {
      return null;
    }
    return new String(line.toByteArray(), java.nio.charset.StandardCharsets.UTF_8);
  }
  String readLine(String text, Object... values) {
    printf(text, values);
    return readLine();
  }
  char[] readPassword() {
    String line = readLine();
    return line == null ? null : line.toCharArray();
  }
  char[] readPassword(String text, Object... values) {
    printf(text, values);
    return readPassword();
  }
  LabTerminal printf(String text, Object... values) {
    System.out.print(LabFormat.format(text, values));
    return this;
  }
  LabTerminal format(String text, Object... values) { return printf(text, values); }
  java.io.PrintWriter writer() { return new java.io.PrintWriter(System.out, true); }
  java.io.Reader reader() { return new java.io.InputStreamReader(LabInput.get()); }
  void flush() { System.out.flush(); }
}

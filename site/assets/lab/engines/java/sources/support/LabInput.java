// Standard input, one line at a time as from a terminal.
final class LabInput extends java.io.InputStream {
  static final LabInput INSTANCE = new LabInput();
  static java.io.InputStream get() { return INSTANCE; }
  @Override
  public int read() throws java.io.IOException {
    return System.in.read();
  }
  @Override
  public int read(byte[] target) throws java.io.IOException {
    return read(target, 0, target.length);
  }
  @Override
  public int read(byte[] target, int from, int length) throws java.io.IOException {
    int count = 0;
    while (count < length) {
      int next = read();
      if (next < 0) break;
      target[from + count++] = (byte) next;
      if (next == '\n') break;
    }
    return count == 0 && length > 0 ? -1 : count;
  }
}

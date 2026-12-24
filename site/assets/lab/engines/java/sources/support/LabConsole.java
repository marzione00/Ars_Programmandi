// Writers over System.out: in TeaVM the first flush() of one stops the program with a null reference.
final class LabConsole extends java.io.OutputStream {
  private final java.io.OutputStream out;
  private LabConsole(java.io.OutputStream out) { this.out = out; }
  static java.io.OutputStream of(java.io.OutputStream out) {
    return out == System.out || out == System.err ? new LabConsole(out) : out;
  }
  @Override
  public void write(int value) throws java.io.IOException {
    out.write(value);
  }
  @Override
  public void write(byte[] bytes, int from, int length) throws java.io.IOException {
    out.write(bytes, from, length);
  }
  @Override
  public void flush() {}
  @Override
  public void close() {}
}

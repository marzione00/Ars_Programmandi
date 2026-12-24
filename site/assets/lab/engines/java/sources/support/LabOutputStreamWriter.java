import java.io.*;
import java.nio.charset.Charset;

class LabOutputStreamWriter extends OutputStreamWriter {
  LabOutputStreamWriter(OutputStream out) { super(LabConsole.of(out)); }
  LabOutputStreamWriter(OutputStream out, String charset) throws UnsupportedEncodingException {
    super(LabConsole.of(out), charset);
  }
  LabOutputStreamWriter(OutputStream out, Charset charset) { super(LabConsole.of(out), charset); }
}

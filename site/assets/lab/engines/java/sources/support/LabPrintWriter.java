// PrintWriter with the constructors that take the name of a file.
import java.io.*;

class LabPrintWriter extends PrintWriter {
  LabPrintWriter(String name) throws FileNotFoundException {
    super(new OutputStreamWriter(new FileOutputStream(name)));
  }
  LabPrintWriter(File file) throws FileNotFoundException {
    super(new OutputStreamWriter(new FileOutputStream(file)));
  }
  LabPrintWriter(Writer out) { super(out); }
  LabPrintWriter(Writer out, boolean flush) { super(out, flush); }
  LabPrintWriter(OutputStream out) { super(LabConsole.of(out)); }
  LabPrintWriter(OutputStream out, boolean flush) { super(LabConsole.of(out), flush); }
}

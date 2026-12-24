// What the laboratory adds to every Java program: the classes of sources/support, compiled with it, and the ones of
// sources/on-request, only when the program names what they do. The names of the first begin with «Lab»: the
// transformation of the compiled classes (transform.mjs) sends there the calls that TeaVM would not serve.
import { engineFile } from '../engine-files.mjs';

// To add a class, write its source and put its name here.
export const SUPPORT = [
  'LabConsole.java',
  'LabFile.java',
  'LabFiles.java',
  'LabFormat.java',
  'LabIllegalFormatConversionException.java',
  'LabInput.java',
  'LabMath.java',
  'LabMissingFormatArgumentException.java',
  'LabOutputStreamWriter.java',
  'LabPrintWriter.java',
  'LabRandom.java',
  'LabRuntime.java',
  'LabScanner.java',
];
/** The classes added on request, with the words of a program that ask for them. */
export const ON_REQUEST = {
  'IO.java': /\bIO\s*\.\s*(?:print|println|readln)\b/,
  'LabTerminal.java': /\bconsole\s*\(\s*\)/,
  'LabThread.java': /\bThread\b/,
  'LabMore.java':
    /\b(?:parallel|parallelStream|sequential|parseUnsigned(?:Int|Long)|toPath|parallel(?:Prefix|Sort|SetAll)|getenv)\s*\(/,
  'LabRoot.java': /\bBigDecimal\b[\s\S]*\.\s*sqrt\s*\(/,
  'LabStringJoiner.java': /\bStringJoiner\b/,
};
const texts = new Map();

/** Reads the sources. The engine does it once, while it gets ready. */
export async function loadSupport() {
  const read = async (folder, name) => texts.set(name, await engineFile(`java/sources/${folder}/${name}`));
  await Promise.all([
    ...SUPPORT.map(name => read('support', name)),
    ...Object.keys(ON_REQUEST).map(name => read('on-request', name)),
  ]);
}
/** The classes of every program, as [name, text]. */
export const supportFiles = () => SUPPORT.map(name => [name, texts.get(name)]);
/** The classes that a program asks for, as [name, text]. code: all its text. */
export const requested = code =>
  Object.entries(ON_REQUEST)
    .filter(([, mention]) => mention.test(code))
    .map(([name]) => [name, texts.get(name)]);

// What the texts of the program call: a copy for each package, because the classes without a package cannot be
// seen from the others.
export const nearby = pack => `${pack ? `package ${pack};` : ''}
final class LabHere {
  static Object none() { return null; }
  // A divisor that javac does not know in advance: compiled to WebAssembly, it stops at a division by zero
  // between constants instead of leaving it to the program.
  static int divisor(int value) { return value; }
  static long divisor(long value) { return value; }
  static float divisor(float value) { return value; }
  static double divisor(double value) { return value; }
}
`;
// Classes of java.util that TeaVM does not have, with their name in the laboratory. javac needs their
// declaration: [name, extended class, methods].
export const ADDED = {
  LabStringJoiner: [
    'java/util/StringJoiner',
    'java/lang/Object',
    [
      '<init>(Ljava/lang/CharSequence;)V',
      '<init>(Ljava/lang/CharSequence;Ljava/lang/CharSequence;Ljava/lang/CharSequence;)V',
      'setEmptyValue(Ljava/lang/CharSequence;)Ljava/util/StringJoiner;',
      'add(Ljava/lang/CharSequence;)Ljava/util/StringJoiner;',
      'merge(Ljava/util/StringJoiner;)Ljava/util/StringJoiner;',
      'length()I',
      'toString()Ljava/lang/String;',
    ],
  ],
  LabMissingFormatArgumentException: [
    'java/util/MissingFormatArgumentException',
    'java/lang/IllegalArgumentException',
    [
      '<init>(Ljava/lang/String;)V',
      'getFormatSpecifier()Ljava/lang/String;',
      'getMessage()Ljava/lang/String;',
    ],
  ],
};
// Starts the class of the user and reports what stops it, as the java command does. call: how to reach main. pack:
// the package of that class, which is seen from there even when it is not public.
// threads: the program can have other threads, which go on after the end of main.
export const launcher = (call, pack, threads = false) => `${pack ? `package ${pack};` : ''}
final class LabMain {
  public static void main(String[] args) throws Throwable {
    boolean failed = false;
    try {
      ${call};
    } catch (Throwable error) {
      System.out.flush();
      System.err.print("Exception in thread \\"main\\" ");
      error.printStackTrace();
      failed = true;
    }${threads ? '\n    labj.lang.Ending.last(failed);' : ''}
    if (failed) System.err.print("\\u0003!\\u0003");
  }
}
`;

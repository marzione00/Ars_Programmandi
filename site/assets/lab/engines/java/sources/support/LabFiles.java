// java.nio.file.Files over the same files as java.io: in TeaVM the two do not see each other.
import java.io.*;
import java.nio.file.*;
import java.nio.file.attribute.*;
import java.util.*;
import java.util.stream.Stream;

final class LabFiles {
  private static File file(Path path) { return new File(path.toString()); }
  private static InputStream open(Path path) throws IOException {
    try {
      return new FileInputStream(file(path));
    } catch (FileNotFoundException error) {
      throw new NoSuchFileException(path.toString());
    }
  }
  private static OutputStream create(Path path, OpenOption... options) throws IOException {
    boolean append = false;
    for (OpenOption option : options)
      if (option == StandardOpenOption.APPEND) append = true;
    return new FileOutputStream(file(path), append);
  }
  static byte[] readAllBytes(Path path) throws IOException {
    try (InputStream input = open(path)) {
      return input.readAllBytes();
    }
  }
  static String readString(Path path) throws IOException { return new String(readAllBytes(path), "UTF-8"); }
  static String readString(Path path, java.nio.charset.Charset charset) throws IOException {
    return new String(readAllBytes(path), charset);
  }
  static List<String> readAllLines(Path path, java.nio.charset.Charset charset) throws IOException {
    return readAllLines(path);
  }
  static BufferedReader newBufferedReader(Path path, java.nio.charset.Charset charset) throws IOException {
    return newBufferedReader(path);
  }
  static BufferedWriter newBufferedWriter(Path path, java.nio.charset.Charset charset, OpenOption... options)
      throws IOException {
    return newBufferedWriter(path, options);
  }
  static Path writeString(Path path, CharSequence text, java.nio.charset.Charset charset,
      OpenOption... options) throws IOException {
    return writeString(path, text, options);
  }
  static List<String> readAllLines(Path path) throws IOException {
    List<String> lines = new ArrayList<>();
    try (BufferedReader reader = newBufferedReader(path)) {
      for (String line; (line = reader.readLine()) != null;) lines.add(line);
    }
    return lines;
  }
  static Stream<String> lines(Path path) throws IOException { return readAllLines(path).stream(); }
  static BufferedReader newBufferedReader(Path path) throws IOException {
    return new BufferedReader(new InputStreamReader(open(path), "UTF-8"));
  }
  static BufferedWriter newBufferedWriter(Path path, OpenOption... options) throws IOException {
    return new BufferedWriter(new OutputStreamWriter(create(path, options), "UTF-8"));
  }
  static Path write(Path path, byte[] bytes, OpenOption... options) throws IOException {
    try (OutputStream output = create(path, options)) {
      output.write(bytes);
    }
    return path;
  }
  static Path writeString(Path path, CharSequence text, OpenOption... options) throws IOException {
    return write(path, text.toString().getBytes("UTF-8"), options);
  }
  static Path write(Path path, Iterable<? extends CharSequence> lines, OpenOption... options)
      throws IOException {
    StringBuilder text = new StringBuilder();
    for (CharSequence line : lines) text.append(line).append('\n');
    return writeString(path, text, options);
  }
  static boolean exists(Path path, LinkOption... options) { return LabFile.exists(file(path)); }
  static boolean notExists(Path path, LinkOption... options) { return !LabFile.exists(file(path)); }
  static boolean isDirectory(Path path, LinkOption... options) { return LabFile.isDirectory(file(path)); }
  static boolean isRegularFile(Path path, LinkOption... options) { return LabFile.isFile(file(path)); }
  static InputStream newInputStream(Path path, OpenOption... options) throws IOException {
    return open(path);
  }
  static OutputStream newOutputStream(Path path, OpenOption... options) throws IOException {
    return create(path, options);
  }
  static Stream<String> lines(Path path, java.nio.charset.Charset charset) throws IOException {
    return lines(path);
  }
  static Path write(Path path, Iterable<? extends CharSequence> lines, java.nio.charset.Charset charset,
      OpenOption... options) throws IOException {
    return write(path, lines, options);
  }
  static long copy(InputStream input, Path to, CopyOption... options) throws IOException {
    place(to, options);
    byte[] bytes = input.readAllBytes();
    write(to, bytes);
    return bytes.length;
  }
  static long copy(Path from, OutputStream output) throws IOException {
    byte[] bytes = readAllBytes(from);
    output.write(bytes);
    return bytes.length;
  }
  static boolean isReadable(Path path) { return exists(path); }
  static boolean isWritable(Path path) { return exists(path); }
  static boolean isExecutable(Path path) { return isDirectory(path); }
  static boolean isSymbolicLink(Path path) { return false; }
  static Path readSymbolicLink(Path path) throws IOException { throw new UnsupportedOperationException(); }
  static boolean isHidden(Path path) throws IOException {
    return path.getFileName() != null && path.getFileName().toString().startsWith(".");
  }
  static boolean isSameFile(Path one, Path other) throws IOException {
    return one.toAbsolutePath().normalize().equals(other.toAbsolutePath().normalize());
  }
  static long mismatch(Path one, Path other) throws IOException {
    byte[] a = readAllBytes(one), b = readAllBytes(other);
    for (int i = 0; i < a.length && i < b.length; i++)
      if (a[i] != b[i]) return i;
    return a.length == b.length ? -1 : Math.min(a.length, b.length);
  }
  // The files of the project have no date of their own: it is the one of now.
  static FileTime getLastModifiedTime(Path path, LinkOption... options) throws IOException {
    size(path);
    return FileTime.fromMillis(System.currentTimeMillis());
  }
  @SuppressWarnings("unchecked")
  static <A extends BasicFileAttributes> A readAttributes(Path path, Class<A> type, LinkOption... options)
      throws IOException {
    if (!exists(path)) throw new NoSuchFileException(path.toString());
    boolean folder = isDirectory(path);
    long size = folder ? 0 : size(path);
    FileTime now = FileTime.fromMillis(System.currentTimeMillis());
    return (A) new BasicFileAttributes() {
      public FileTime lastModifiedTime() {
        return now;
      }
      public FileTime lastAccessTime() {
        return now;
      }
      public FileTime creationTime() {
        return now;
      }
      public boolean isRegularFile() {
        return !folder;
      }
      public boolean isDirectory() {
        return folder;
      }
      public boolean isSymbolicLink() {
        return false;
      }
      public boolean isOther() {
        return false;
      }
      public long size() {
        return size;
      }
      public Object fileKey() {
        return null;
      }
    };
  }
  private static Path temporary(Path folder, String name, String end) {
    for (;;) {
      Path path = folder.resolve((name == null ? "" : name) + (long) (Math.random() * 1e18) + end);
      if (!exists(path)) return path;
    }
  }
  private static final Path TEMPORARY = Path.of("tmp");
  static Path createTempFile(Path folder, String name, String end, FileAttribute<?>... attributes)
      throws IOException {
    return createFile(temporary(folder, name, end == null ? ".tmp" : end));
  }
  static Path createTempFile(String name, String end, FileAttribute<?>... attributes) throws IOException {
    return createTempFile(createDirectories(TEMPORARY), name, end);
  }
  static Path createTempDirectory(Path folder, String name, FileAttribute<?>... attributes)
      throws IOException {
    return createDirectory(temporary(folder, name, ""));
  }
  static Path createTempDirectory(String name, FileAttribute<?>... attributes) throws IOException {
    return createTempDirectory(createDirectories(TEMPORARY), name);
  }
  private static void visit(Path path, int depth, List<Path> found) throws IOException {
    found.add(path);
    if (depth > 0 && isDirectory(path))
      for (Path inner : list(path).toList()) visit(inner, depth - 1, found);
  }
  static Stream<Path> walk(Path path, int depth, FileVisitOption... options) throws IOException {
    if (!exists(path)) throw new NoSuchFileException(path.toString());
    List<Path> found = new ArrayList<>();
    visit(path, depth, found);
    return found.stream();
  }
  static Stream<Path> walk(Path path, FileVisitOption... options) throws IOException {
    return walk(path, Integer.MAX_VALUE);
  }
  static Stream<Path> find(Path path, int depth,
      java.util.function.BiPredicate<Path, BasicFileAttributes> wanted, FileVisitOption... options)
      throws IOException {
    List<Path> found = new ArrayList<>();
    for (Path item : walk(path, depth).toList())
      if (wanted.test(item, readAttributes(item, BasicFileAttributes.class))) found.add(item);
    return found.stream();
  }
  static DirectoryStream<Path> newDirectoryStream(Path path) throws IOException {
    List<Path> found = list(path).toList();
    return new DirectoryStream<Path>() {
      public Iterator<Path> iterator() {
        return found.iterator();
      }
      public void close() {}
    };
  }
  private static FileVisitResult tour(Path path, int depth, FileVisitor<? super Path> visitor)
      throws IOException {
    BasicFileAttributes attributes = readAttributes(path, BasicFileAttributes.class);
    if (!attributes.isDirectory() || depth <= 0) return visitor.visitFile(path, attributes);
    FileVisitResult answer = visitor.preVisitDirectory(path, attributes);
    if (answer != FileVisitResult.CONTINUE)
      return answer == FileVisitResult.SKIP_SUBTREE ? FileVisitResult.CONTINUE : answer;
    for (Path inner : list(path).toList()) {
      answer = tour(inner, depth - 1, visitor);
      if (answer == FileVisitResult.TERMINATE) return answer;
      if (answer == FileVisitResult.SKIP_SIBLINGS) break;
    }
    return visitor.postVisitDirectory(path, null);
  }
  static Path walkFileTree(Path path, FileVisitor<? super Path> visitor) throws IOException {
    return walkFileTree(path, Set.of(), Integer.MAX_VALUE, visitor);
  }
  static Path walkFileTree(Path path, Set<FileVisitOption> options, int depth,
      FileVisitor<? super Path> visitor) throws IOException {
    if (!exists(path))
      visitor.visitFileFailed(path, new NoSuchFileException(path.toString()));
    else
      tour(path, depth, visitor);
    return path;
  }
  static Path createFile(Path path, FileAttribute<?>... attributes) throws IOException {
    if (!LabFile.createNewFile(file(path))) throw new FileAlreadyExistsException(path.toString());
    return path;
  }
  static Path createDirectory(Path path, FileAttribute<?>... attributes) throws IOException {
    if (!LabFile.mkdir(file(path))) throw new FileAlreadyExistsException(path.toString());
    return path;
  }
  static Path createDirectories(Path path, FileAttribute<?>... attributes) throws IOException {
    LabFile.mkdirs(file(path));
    return path;
  }
  static Path copy(Path from, Path to, CopyOption... options) throws IOException {
    place(to, options);
    return write(to, readAllBytes(from));
  }
  static Path move(Path from, Path to, CopyOption... options) throws IOException {
    place(to, options);
    write(to, readAllBytes(from));
    delete(from);
    return to;
  }
  private static void place(Path to, CopyOption... options) throws IOException {
    for (CopyOption option : options)
      if (option == StandardCopyOption.REPLACE_EXISTING) return;
    if (exists(to)) throw new FileAlreadyExistsException(to.toString());
  }
  static Stream<Path> list(Path path) throws IOException {
    String[] names = LabFile.list(file(path));
    if (names == null) throw new NoSuchFileException(path.toString());
    List<Path> found = new ArrayList<>();
    for (String name : names) found.add(path.resolve(name));
    return found.stream();
  }
  static long size(Path path) throws IOException { return readAllBytes(path).length; }
  static boolean deleteIfExists(Path path) throws IOException { return LabFile.delete(file(path)); }
  static void delete(Path path) throws IOException {
    if (!LabFile.delete(file(path))) throw new NoSuchFileException(path.toString());
  }
}

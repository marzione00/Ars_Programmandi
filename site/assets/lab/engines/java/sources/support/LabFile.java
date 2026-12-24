// java.io.File over the files of the project. The page answers three questions, asked as names of files that
// no project can have: the list of the files, the removal of one, the creation of a folder.
import java.io.*;
import java.util.*;

final class LabFile {
  private static String ask(String question) {
    // Without bars: TeaVM remembers the folders of the names that it has opened.
    try (InputStream input = new FileInputStream("\u0007" + question.replace('/', '\u0001'))) {
      return new String(input.readAllBytes(), "UTF-8");
    } catch (IOException error) {
      return "";
    }
  }
  private static String name(File file) {
    ArrayList<String> parts = new ArrayList<>();
    for (String part : file.getPath().replace('\\', '/').split("/")) {
      if (part.isEmpty() || part.equals(".")) continue;
      if (part.equals("..")) {
        if (!parts.isEmpty()) parts.remove(parts.size() - 1);
      } else
        parts.add(part);
    }
    return String.join("/", parts);
  }
  // One line for each file, with its size; the folders end with a slash.
  private static TreeMap<String, Long> all() {
    TreeMap<String, Long> found = new TreeMap<>();
    for (String line : ask("lista").split("\n")) {
      int space = line.indexOf(' ');
      if (space > 0) found.put(line.substring(space + 1), Long.parseLong(line.substring(0, space)));
    }
    return found;
  }
  static boolean isFile(File file) { return all().containsKey(name(file)); }
  static boolean isDirectory(File file) {
    String name = name(file);
    return name.isEmpty() || all().containsKey(name + "/");
  }
  static boolean exists(File file) {
    String name = name(file);
    TreeMap<String, Long> all = all();
    return name.isEmpty() || all.containsKey(name) || all.containsKey(name + "/");
  }
  static boolean canRead(File file) { return exists(file); }
  static long length(File file) {
    Long size = all().get(name(file));
    return size == null ? 0 : size;
  }
  static boolean delete(File file) { return exists(file) && ask("togli " + name(file)).equals("si"); }
  static boolean mkdir(File file) { return !exists(file) && ask("crea " + name(file)).equals("si"); }
  static boolean mkdirs(File file) {
    if (exists(file)) return false;
    String path = "";
    for (String part : name(file).split("/")) {
      path += path.isEmpty() ? part : "/" + part;
      ask("crea " + path);
    }
    return isDirectory(file);
  }
  static boolean createNewFile(File file) throws IOException {
    if (exists(file)) return false;
    new FileOutputStream(file).close();
    return true;
  }
  static boolean renameTo(File from, File to) {
    if (!isFile(from) || exists(to)) return false;
    try (InputStream input = new FileInputStream(from); OutputStream output = new FileOutputStream(to)) {
      output.write(input.readAllBytes());
    } catch (IOException error) {
      return false;
    }
    return delete(from);
  }
  static String[] list(File file) {
    if (!isDirectory(file)) return null;
    String base = name(file).isEmpty() ? "" : name(file) + "/";
    ArrayList<String> found = new ArrayList<>();
    for (String path : all().keySet()) {
      if (!path.startsWith(base) || path.length() == base.length()) continue;
      String rest = path.substring(base.length());
      int slash = rest.indexOf('/');
      if (slash < 0 || slash == rest.length() - 1) found.add(slash < 0 ? rest : rest.substring(0, slash));
    }
    return found.toArray(new String[0]);
  }
  static File[] listFiles(File file) {
    String[] names = list(file);
    if (names == null) return null;
    File[] found = new File[names.length];
    for (int i = 0; i < names.length; i++) found[i] = new File(file, names[i]);
    return found;
  }
}

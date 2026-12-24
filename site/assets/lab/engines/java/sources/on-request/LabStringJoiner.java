final class LabStringJoiner {
  private final String prefix, delimiter, suffix;
  private StringBuilder text;
  private String empty;
  public LabStringJoiner(CharSequence delimiter) { this(delimiter, "", ""); }
  public LabStringJoiner(CharSequence delimiter, CharSequence prefix, CharSequence suffix) {
    this.prefix = prefix.toString();
    this.delimiter = delimiter.toString();
    this.suffix = suffix.toString();
  }
  public LabStringJoiner setEmptyValue(CharSequence value) {
    empty = value.toString();
    return this;
  }
  public LabStringJoiner add(CharSequence value) {
    if (text == null)
      text = new StringBuilder();
    else
      text.append(delimiter);
    text.append(value);
    return this;
  }
  public LabStringJoiner merge(LabStringJoiner other) {
    return other.text == null ? this : add(other.text.toString());
  }
  public int length() { return toString().length(); }
  @Override
  public String toString() {
    return text == null && empty != null ? empty : prefix + (text == null ? "" : text) + suffix;
  }
}

class LabMissingFormatArgumentException extends IllegalArgumentException {
  private final String specifier;
  LabMissingFormatArgumentException(String specifier) { this.specifier = specifier; }
  public String getFormatSpecifier() { return specifier; }
  @Override
  public String getMessage() {
    return "Format specifier '" + specifier + "'";
  }
}

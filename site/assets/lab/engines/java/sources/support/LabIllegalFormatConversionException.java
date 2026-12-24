// The one of TeaVM explains itself with other words.
class LabIllegalFormatConversionException extends java.util.IllegalFormatConversionException {
  LabIllegalFormatConversionException(char kind, Class<?> type) { super(kind, type); }
  @Override
  public String getMessage() {
    return getConversion() + " != " + getArgumentClass().getName();
  }
}

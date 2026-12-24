final class LabRoot {
  // The integer root of a number with twice the digits; the last digit says whether something is left.
  static java.math.BigDecimal sqrt(java.math.BigDecimal x, java.math.MathContext given) {
    java.math.BigInteger ten = java.math.BigInteger.TEN, one = java.math.BigInteger.ONE;
    int wanted = x.scale() / 2,
        digits = given.getPrecision() == 0 ? x.precision() / 2 + 1 : given.getPrecision();
    if (x.signum() < 0) throw new ArithmeticException("Attempted square root of negative BigDecimal");
    if (x.signum() == 0) return java.math.BigDecimal.valueOf(0, wanted);
    int more = Math.max(0, 2 * digits + 4 - x.precision());
    if ((x.scale() + more & 1) != 0) more++;
    java.math.BigInteger n = x.unscaledValue().multiply(ten.pow(more)),
                         r = one.shiftLeft(n.bitLength() / 2 + 1);
    for (;;) {
      java.math.BigInteger next = r.add(n.divide(r)).shiftRight(1);
      if (next.compareTo(r) >= 0) break;
      r = next;
    }
    int scale = (x.scale() + more) / 2;
    if (!r.multiply(r).equals(n)) {
      if (given.getPrecision() == 0) throw new ArithmeticException("Computed square root not exact.");
      return new java.math.BigDecimal(r.multiply(ten).add(one), scale + 1).round(given);
    }
    java.math.BigDecimal root = new java.math.BigDecimal(r, scale).stripTrailingZeros().round(given);
    while (root.scale() < wanted && (given.getPrecision() == 0 || root.precision() < given.getPrecision()))
      root = root.setScale(root.scale() + 1);
    return root;
  }
}

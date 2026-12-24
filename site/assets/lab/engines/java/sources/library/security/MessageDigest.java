// The fingerprints of FIPS 180-4 and RFC 1321. The constants are the first bits of the roots of the first
// primes.
package labj.security;

import java.util.*;
import java.util.concurrent.*;
import java.util.function.*;

public class MessageDigest {
  private final String name;
  private java.io.ByteArrayOutputStream given = new java.io.ByteArrayOutputStream();
  private MessageDigest(String name) { this.name = name; }
  public static MessageDigest getInstance(String name) throws java.security.NoSuchAlgorithmException {
    String known = name.toUpperCase();
    if (known.equals("SHA")) known = "SHA-1";
    if (!Arrays.asList("MD5", "SHA-1", "SHA-224", "SHA-256", "SHA-384", "SHA-512")
            .contains(known.startsWith("SHA") && known.length() > 3 && known.charAt(3) != '-'
                    ? known = "SHA-" + known.substring(3)
                    : known))
      throw new java.security.NoSuchAlgorithmException(name + " MessageDigest not available");
    return new MessageDigest(known);
  }
  public final String getAlgorithm() { return name; }
  public final int getDigestLength() {
    return name.equals("MD5") ? 16 : name.equals("SHA-1") ? 20 : Integer.parseInt(name.substring(4)) / 8;
  }
  public void reset() { given.reset(); }
  public void update(byte value) { given.write(value); }
  public void update(byte[] bytes) { given.write(bytes, 0, bytes.length); }
  public void update(byte[] bytes, int from, int count) { given.write(bytes, from, count); }
  public byte[] digest(byte[] bytes) {
    update(bytes);
    return digest();
  }
  public byte[] digest() {
    byte[] text = given.toByteArray();
    reset();
    byte[] out = name.equals("MD5") ? md5(text)
        : name.equals("SHA-1")      ? sha1(text)
        : getDigestLength() > 32    ? sha512(text)
                                    : sha256(text);
    return Arrays.copyOf(out, getDigestLength());
  }
  public static boolean isEqual(byte[] a, byte[] b) {
    if (a == b) return true;
    if (a == null || b == null || a.length != b.length) return false;
    int different = 0;
    for (int i = 0; i < a.length; i++) different |= a[i] ^ b[i];
    return different == 0;
  }
  @Override
  public String toString() {
    return name + " Message Digest from SUN, <initialized>\n";
  }
  // The text, a bit at 1, zeros, and its length in bits at the end of the last block.
  private static byte[] padded(byte[] text, int block, boolean little) {
    int size = block / 8;
    byte[] out = Arrays.copyOf(text, (text.length + size + block) / block * block);
    out[text.length] = (byte) 0x80;
    long bits = text.length * 8L;
    for (int i = 0; i < 8; i++)
      out[little ? out.length - 8 + i : out.length - 1 - i] = (byte) (bits >>> 8 * i);
    return out;
  }
  private static byte[] bytes(int[] words, boolean little) {
    byte[] out = new byte[words.length * 4];
    for (int i = 0; i < out.length; i++) out[i] = (byte) (words[i / 4] >>> 8 * (little ? i % 4 : 3 - i % 4));
    return out;
  }
  private static int word(byte[] text, int at, boolean little) {
    int a = text[at] & 255, b = text[at + 1] & 255, c = text[at + 2] & 255, d = text[at + 3] & 255;
    return little ? d << 24 | c << 16 | b << 8 | a : a << 24 | b << 16 | c << 8 | d;
  }
  private static final int[] TURNS = {7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21};
  private static byte[] md5(byte[] given) {
    byte[] text = padded(given, 64, true);
    int[] h = {0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476};
    for (int from = 0; from < text.length; from += 64) {
      int a = h[0], b = h[1], c = h[2], d = h[3];
      for (int i = 0; i < 64; i++) {
        int f = i < 16 ? b & c | ~b & d : i < 32 ? d & b | ~d & c : i < 48 ? b ^ c ^ d : c ^ (b | ~d);
        int g = i < 16 ? i : i < 32 ? 5 * i + 1 & 15 : i < 48 ? 3 * i + 5 & 15 : 7 * i & 15;
        int sum = a + f + (int) (long) Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296.0)
            + word(text, from + 4 * g, true);
        a = d;
        d = c;
        c = b;
        b += Integer.rotateLeft(sum, TURNS[i / 16 * 4 + i % 4]);
      }
      h[0] += a;
      h[1] += b;
      h[2] += c;
      h[3] += d;
    }
    return bytes(h, true);
  }
  private static byte[] sha1(byte[] given) {
    byte[] text = padded(given, 64, false);
    int[] h = {0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0}, w = new int[80];
    for (int from = 0; from < text.length; from += 64) {
      for (int i = 0; i < 80; i++)
        w[i] = i < 16 ? word(text, from + 4 * i, false)
                      : Integer.rotateLeft(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      int a = h[0], b = h[1], c = h[2], d = h[3], e = h[4];
      for (int i = 0; i < 80; i++) {
        int f = i < 20 ? (b & c | ~b & d) + 0x5a827999
            : i < 40   ? (b ^ c ^ d) + 0x6ed9eba1
            : i < 60   ? (b & c | b & d | c & d) + 0x8f1bbcdc
                       : (b ^ c ^ d) + 0xca62c1d6;
        int sum = Integer.rotateLeft(a, 5) + f + e + w[i];
        e = d;
        d = c;
        c = Integer.rotateLeft(b, 30);
        b = a;
        a = sum;
      }
      h[0] += a;
      h[1] += b;
      h[2] += c;
      h[3] += d;
      h[4] += e;
    }
    return bytes(h, false);
  }
  private static int[] primes(int count) {
    int[] out = new int[count];
    for (int n = 2, found = 0; found < count; n++) {
      boolean prime = true;
      for (int i = 0; i < found && prime; i++) prime = n % out[i] != 0;
      if (prime) out[found++] = n;
    }
    return out;
  }
  // The first 64 bits after the point of the square root, or of the cube root, of a number.
  private static long root(int number, int degree) {
    java.math.BigInteger value = java.math.BigInteger.valueOf(number).shiftLeft(64 * degree),
                         low = java.math.BigInteger.ZERO, high = java.math.BigInteger.ONE.shiftLeft(70);
    while (high.subtract(low).compareTo(java.math.BigInteger.ONE) > 0) {
      java.math.BigInteger middle = low.add(high).shiftRight(1);
      if (middle.pow(degree).compareTo(value) <= 0)
        low = middle;
      else
        high = middle;
    }
    return low.longValue();
  }
  private static long[] constants;
  private static long[] constants() {
    if (constants == null) {
      int[] first = primes(80);
      constants = new long[80];
      for (int i = 0; i < 80; i++) constants[i] = root(first[i], 3);
    }
    return constants;
  }
  // The first 8 values: SHA-224 and SHA-384 begin with the primes from the ninth to the sixteenth.
  private long[] start() {
    int[] first = primes(16);
    long[] out = new long[8];
    int from = name.equals("SHA-224") || name.equals("SHA-384") ? 8 : 0;
    for (int i = 0; i < 8; i++) out[i] = root(first[from + i], 2);
    return out;
  }
  private byte[] sha256(byte[] given) {
    byte[] text = padded(given, 64, false);
    long[] k = constants(), start = start();
    int[] h = new int[8], w = new int[64], v;
    for (int i = 0; i < 8; i++) h[i] = (int) (name.equals("SHA-224") ? start[i] : start[i] >>> 32);
    for (int from = 0; from < text.length; from += 64) {
      for (int i = 0; i < 64; i++)
        w[i] = i < 16 ? word(text, from + 4 * i, false)
                      : w[i - 16]
                + (Integer.rotateRight(w[i - 15], 7) ^ Integer.rotateRight(w[i - 15], 18) ^ w[i - 15] >>> 3)
                + w[i - 7]
                + (Integer.rotateRight(w[i - 2], 17) ^ Integer.rotateRight(w[i - 2], 19) ^ w[i - 2] >>> 10);
      v = h.clone();
      for (int i = 0; i < 64; i++) {
        int one = v[7]
            + (Integer.rotateRight(v[4], 6) ^ Integer.rotateRight(v[4], 11) ^ Integer.rotateRight(v[4], 25))
            + (v[4] & v[5] ^ ~v[4] & v[6]) + (int) (k[i] >>> 32) + w[i];
        int two =
            (Integer.rotateRight(v[0], 2) ^ Integer.rotateRight(v[0], 13) ^ Integer.rotateRight(v[0], 22))
            + (v[0] & v[1] ^ v[0] & v[2] ^ v[1] & v[2]);
        for (int j = 7; j > 0; j--) v[j] = v[j - 1];
        v[4] += one;
        v[0] = one + two;
      }
      for (int i = 0; i < 8; i++) h[i] += v[i];
    }
    return bytes(h, false);
  }
  private byte[] sha512(byte[] given) {
    byte[] text = padded(given, 128, false);
    long[] k = constants(), h = start(), w = new long[80], v;
    for (int from = 0; from < text.length; from += 128) {
      for (int i = 0; i < 80; i++)
        w[i] = i < 16
            ? (long) word(text, from + 8 * i, false) << 32 | word(text, from + 8 * i + 4, false) & 0xffffffffL
            : w[i - 16] + (Long.rotateRight(w[i - 15], 1) ^ Long.rotateRight(w[i - 15], 8) ^ w[i - 15] >>> 7)
                + w[i - 7]
                + (Long.rotateRight(w[i - 2], 19) ^ Long.rotateRight(w[i - 2], 61) ^ w[i - 2] >>> 6);
      v = h.clone();
      for (int i = 0; i < 80; i++) {
        long one = v[7]
            + (Long.rotateRight(v[4], 14) ^ Long.rotateRight(v[4], 18) ^ Long.rotateRight(v[4], 41))
            + (v[4] & v[5] ^ ~v[4] & v[6]) + k[i] + w[i];
        long two = (Long.rotateRight(v[0], 28) ^ Long.rotateRight(v[0], 34) ^ Long.rotateRight(v[0], 39))
            + (v[0] & v[1] ^ v[0] & v[2] ^ v[1] & v[2]);
        for (int j = 7; j > 0; j--) v[j] = v[j - 1];
        v[4] += one;
        v[0] = one + two;
      }
      for (int i = 0; i < 8; i++) h[i] += v[i];
    }
    int[] halves = new int[16];
    for (int i = 0; i < 16; i++) halves[i] = (int) (h[i / 2] >>> (i % 2 == 0 ? 32 : 0));
    return bytes(halves, false);
  }
}

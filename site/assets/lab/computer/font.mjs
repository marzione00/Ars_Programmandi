// The letters as they are on a screen, five dots by seven: each row is a digit in base 32, whose bits are the dots.
const NAMES =
  ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';
const ROWS =
  '00000004444404aa00000aavavaa4fke5u4pp248jjcik8lid4400000248884284222480level0044v4400000c48000v00000000cc11248ggehjlphe4c4444eeh168gvu11e11u26aiv22vgu11heegguhhev124888ehhehheehhf11e0cc0cc00cc0c48248g84200v0v008421248eh16404ehnlngeehhvhhhuhhuhhufgggggfuhhhhhuvgguggvvggugggfggnhhfhhhvhhhv44444v72222ichikokihggggggvhrllhhhhppljjhehhhhheuhhugggehhhliduhhukihfgge11uv444444hhhhhhehhhhha4hhhllrhhha4ahhhha4444v1248gve88888egg84211e22222e4ah0000000000v840000000e1fhfgguhhhu00fgggf11fhhhf00ehvgf68u88880fhhf1egguhhhh40c444e20622icggikokic44444e00qllll00uhhhh00ehhhe0uhhugg0fhhf1100moggg00fge1u88u888600hhhhf00hhha400hllla00ha4ah0hhhf1e00v248v688g8864444444c22122c008l200';
const plain = char => char.normalize('NFD')[0];
// The dots of a character that are on: [column, row].
export function dots(char) {
  const at = NAMES.indexOf(plain(char));
  const rows = at < 0 ? 'vhhhhhv' : ROWS.slice(7 * at, 7 * at + 7);
  return [...rows].flatMap((digit, y) =>
    Array.from({ length: 5 }, (_, x) => x)
      .filter(x => (parseInt(digit, 32) >> (4 - x)) & 1)
      .map(x => [x, y]),
  );
}

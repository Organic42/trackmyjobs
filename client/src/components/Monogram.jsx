const TONES = 5;

const initials = (name) =>
  name
    .split(/\s+/)
    .filter((word) => /^[\p{L}\p{N}]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

/** Stand-in for a logo. The colour comes from the name, so a company always looks the same. */
export default function Monogram({ name, round = false }) {
  const tone = [...name].reduce((sum, letter) => sum + letter.codePointAt(0), 0) % TONES;
  return (
    <span className={`monogram ${round ? 'is-round' : `tone-${tone}`}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

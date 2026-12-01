/**
 * A hand-made rule: a run of mono middots standing in for a drawn line.
 *
 * Characters rather than a border or a repeating-gradient, because the line is
 * meant to read as part of the same typographic material as the labels either
 * side of it — it picks up --font-mono and --ink-faint, so it shifts with the
 * theme and the type system instead of being a separate hairline that has to
 * be kept in sync with them by hand.
 *
 * The run is deliberately longer than any slot it will ever sit in and is
 * clipped, not measured: the element takes `flex: 1 1 0` with `min-width: 0`
 * (see .ascii-rule in globals.css), so it absorbs exactly the room its
 * neighbours leave and can never be the thing that widens a bar. A JS
 * measurement of the available width and a matching repeat count would buy an
 * identical result, a resize listener, and a layout read per frame.
 *
 * Both ends fade out under a mask so the dots trail off rather than stopping
 * against the adjacent text on a hard edge, which is what made it read as a
 * stray row of punctuation instead of a rule.
 *
 * aria-hidden: it is a divider drawn in text. A screen reader announcing two
 * hundred middots is strictly worse than silence, and the regions it separates
 * carry their own labels already.
 */

/**
 * Long enough to span the widest slot this can land in at the letter-spacing
 * .ascii-rule sets, with room to spare — the overflow costs nothing, since the
 * element clips and the glyphs past its edge are never painted.
 */
const RULE = "·".repeat(200);

export function AsciiRule({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`ascii-rule ${className}`}>
      {RULE}
    </span>
  );
}

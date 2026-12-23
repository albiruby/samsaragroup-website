/**
 * The home headline: its lines slide up into place once, on load (`.line-rise` in
 * globals.css). Other pages keep a still title.
 */
export default function HeadlineLines({ lines }) {
  return lines.filter(Boolean).map((line, i) => (
    <span key={i} className="line-mask">
      <span className="line-rise" style={{ "--line": i }}>
        {line}{" "}
      </span>
    </span>
  ));
}

// Comment & Close screen <-> record. The old panel keeps `comment`, `signatureField1` (an image data
// URL), `dateTime`, `Name` and `commentListDisplay` at the top of the record. The signature is drawn
// with strokes here, so it is saved as an SVG image data URL (shows in an <img> like the old PNG) and
// the strokes are kept too (`signatureStrokes`) so it can be shown and signed again exactly.

const RASTER = /^data:image\/(png|jpe?g|webp);base64,/i;

const esc = n => Math.round(n * 10) / 10;

/** Strokes ([[{x, y}]]) -> SVG data URL, black on transparent. */
export function strokesToDataUrl(strokes) {
  const points = strokes.flat();
  const width = Math.max(300, Math.ceil(Math.max(...points.map(p => p.x)) + 8));
  const height = Math.max(160, Math.ceil(Math.max(...points.map(p => p.y)) + 8));
  const shapes = strokes
    .map(stroke =>
      stroke.length === 1
        ? `<circle cx="${esc(stroke[0].x)}" cy="${esc(stroke[0].y)}" r="1.2" fill="black"/>`
        : `<path d="${stroke
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${esc(p.x)} ${esc(p.y)}`)
            .join(' ')}" stroke="black" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    )
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${shapes}</svg>`;
  return `data:image/svg+xml;charset=utf8,${encodeURIComponent(svg)}`;
}

/** Screen state -> API fields. `userName` is the signed-in doctor's login name. */
export function toPayload(data, userName = '') {
  const out = {
    comment: data.comment || '',
    commentListDisplay: data.comments || [],
  };
  if (data.signed) {
    // A signature drawn in the old panel is a picture (`signed.image`): it stays in the record as it is.
    if (data.signed.strokes) {
      out.signatureField1 = strokesToDataUrl(data.signed.strokes);
      out.signatureStrokes = JSON.stringify(data.signed.strokes);
    }
    out.dateTime = data.signed.dateTime;
    out.Name = userName;
  }
  return out;
}

/** API record -> the screen fields the record has. */
export function fromRecord(record = {}) {
  const out = {};
  if (record.comment) out.comment = record.comment;
  if (Array.isArray(record.commentListDisplay)) out.comments = record.commentListDisplay;
  if (record.signatureStrokes) {
    try {
      const strokes = JSON.parse(record.signatureStrokes);
      if (Array.isArray(strokes) && strokes.length) {
        out.signed = { strokes, dateTime: record.dateTime || '' };
      }
    } catch (e) {
      // Unreadable strokes: fall back to the picture below, if there is one.
    }
  }
  // A signature saved by the old panel is a PNG / JPEG picture without strokes: shown as it is.
  if (!out.signed && RASTER.test(String(record.signatureField1 || ''))) {
    out.signed = { image: record.signatureField1, dateTime: record.dateTime || '' };
  }
  return out;
}

// The printable version of the Preview report: plain black-on-white HTML for the phone's print dialog
// (print or "Save as PDF"). It is built from the same data as the on-screen Preview (`buildPreview`).
// Colours are CSS names only (no hex), as in the rest of the app.

const escapeHtml = value =>
  String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const CSS = `
  @page { margin: 14mm 12mm; }
  body { font-family: sans-serif; color: black; font-size: 12px; margin: 0; }
  h1 { font-size: 20px; margin: 0 0 2px 0; }
  .meta { color: dimgray; margin: 0 0 10px 0; }
  .top { border: 1px solid gray; padding: 8px 10px; margin-bottom: 10px; }
  .figures { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
  .figures td { border: 1px solid lightgray; padding: 6px 8px; width: 25%; }
  .figures b { display: block; font-size: 14px; }
  h2 { font-size: 13px; margin: 14px 0 4px 0; padding: 3px 6px; background: whitesmoke; border-left: 3px solid black; page-break-after: avoid; }
  h3 { font-size: 12px; margin: 8px 0 3px 0; color: dimgray; page-break-after: avoid; }
  table.rows { width: 100%; border-collapse: collapse; page-break-inside: avoid; }
  table.rows td { border-bottom: 1px solid gainsboro; padding: 3px 5px; vertical-align: top; }
  td.l { color: dimgray; width: 17%; }
  td.v { font-weight: bold; width: 16%; }
  .sig { margin-top: 6px; }
  .sig img { max-height: 70px; max-width: 240px; border-bottom: 1px solid gray; }
  .foot { color: gray; font-size: 9px; margin-top: 16px; text-align: center; }
`;

/** Rows [label, value] -> a table with three label/value pairs per line. */
function rowsTable(rows) {
  const lines = [];
  for (let i = 0; i < rows.length; i += 3) {
    const cells = rows
      .slice(i, i + 3)
      .map(([label, value]) => {
        const shown = value === '' || value == null ? '&mdash;' : escapeHtml(value);
        return `<td class="l">${escapeHtml(label)}</td><td class="v">${shown}</td>`;
      })
      .join('');
    const padding = '<td class="l"></td><td class="v"></td>'.repeat(3 - rows.slice(i, i + 3).length);
    lines.push(`<tr>${cells}${padding}</tr>`);
  }
  return `<table class="rows">${lines.join('')}</table>`;
}

function sectionHtml(section) {
  const body = section.groups
    ? section.groups
        // A group with nothing to list (no medicines added, say) is left out of the printout.
        .filter(group => group.rows.length > 0)
        .map(group => `<h3>${escapeHtml(group.title)}</h3>${rowsTable(group.rows)}`)
        .join('')
    : rowsTable(section.rows || []);
  return `<h2>${escapeHtml(section.title)}</h2>${body}`;
}

/** `preview` is what `buildPreview(record)` returns. */
export function buildPrintHtml(preview) {
  const { PATIENT, HIGHLIGHTS, SECTIONS, closed, cancelled, signature } = preview;
  const figures = HIGHLIGHTS.map(
    item => `<td><b>${escapeHtml(item.value)}</b>${escapeHtml(item.label)}</td>`,
  ).join('');
  const picture =
    signature && /^data:image\//i.test(signature)
      ? `<div class="sig">Signature<br/><img src="${escapeHtml(signature)}"/></div>`
      : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${escapeHtml(
    PATIENT.name,
  )} - anesthesia record</title><style>${CSS}</style></head><body>
<div class="top">
  <h1>${escapeHtml(PATIENT.name)}</h1>
  <p class="meta">${escapeHtml(PATIENT.meta)}${PATIENT.place ? ` &middot; ${escapeHtml(PATIENT.place)}` : ''}</p>
  <div>Surgeon: <b>${escapeHtml(PATIENT.surgeon)}</b> &nbsp;&nbsp; Anesthetist: <b>${escapeHtml(
    PATIENT.anesthetist,
  )}</b> &nbsp;&nbsp; Status: <b>${cancelled ? 'Cancelled' : closed ? 'Closed' : 'Open'}</b></div>
</div>
<table class="figures"><tr>${figures}</tr></table>
${SECTIONS.map(sectionHtml).join('')}
${picture}
<div class="foot">NeoGenAna &middot; ${SECTIONS.length} sections</div>
</body></html>`;
}

import { buildPreview } from '../src/screens/procedure/preview/previewData';
import { buildPrintHtml } from '../src/screens/procedure/preview/printHtml';
import { printReport } from '../src/utils/printReport';

describe('buildPrintHtml', () => {
  const record = {
    ID: 'P1',
    PP_Name: 'Asha <Rao> & Co',
    PP_Age: '45',
    PP_Age_Unit: 'Years',
    PP_Sex: 'Female',
    PMH_PresentCondition: 'Pain "right" side',
    procedureCompleted: true,
    signatureField1: 'data:image/png;base64,iVBORw0KGgo=',
  };

  it('builds a full report with every section and the patient', () => {
    const html = buildPrintHtml(buildPreview(record));
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect((html.match(/<h2>/g) || []).length).toBe(26);
    expect(html).toContain('Status: <b>Closed</b>');
    expect(html).toContain('Medical History');
  });

  it('escapes text so a name cannot break the page', () => {
    const html = buildPrintHtml(buildPreview(record));
    expect(html).toContain('Asha &lt;Rao&gt; &amp; Co');
    expect(html).toContain('Pain &quot;right&quot; side');
    expect(html).not.toContain('<Rao>');
  });

  it('shows empty values as a dash and includes a signature picture', () => {
    const html = buildPrintHtml(buildPreview(record));
    expect(html).toContain('&mdash;');
    expect(html).toContain('<img src="data:image/png;base64,iVBORw0KGgo="/>');
    expect(buildPrintHtml(buildPreview({ ...record, signatureField1: '' }))).not.toContain('<img');
  });

  it('uses no hex colours', () => {
    expect(buildPrintHtml(buildPreview(record))).not.toMatch(/#[0-9a-fA-F]{3,6}\b/);
  });
});

describe('printReport', () => {
  it('says so clearly when the print library is not in this build', async () => {
    await expect(printReport('<p>x</p>', 'job')).rejects.toThrow('rebuilt');
  });
});

describe('buildPrintHtml empty groups', () => {
  it('leaves out a group that has no rows', () => {
    const preview = buildPreview({ ID: 'P1', PP_Name: 'A' });
    const html = buildPrintHtml(preview);
    // "Intraoperative antibiotic" has no entries for this case, so no heading is printed for it.
    expect(html).not.toContain('<h3>Intraoperative antibiotic</h3>');
    expect(html).toContain('<h3>Patient details</h3>');
  });
});

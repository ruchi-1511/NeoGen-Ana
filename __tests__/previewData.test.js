import { buildPreview } from '../src/screens/procedure/preview/previewData';
import * as ga from '../src/screens/procedure/general/apiMap';
import * as drugs from '../src/screens/procedure/drugs/apiMap';
import * as duration from '../src/screens/procedure/duration/apiMap';
import * as recovery from '../src/screens/procedure/recovery/apiMap';
import * as close from '../src/screens/procedure/commentClose/apiMap';

const find = (preview, section, label) => {
  const sec = preview.SECTIONS.find(s => s.title === section);
  const rows = sec.rows || sec.groups.flatMap(g => g.rows);
  const hit = rows.find(r => r[0] === label);
  return hit ? hit[1] : undefined;
};

describe('buildPreview', () => {
  it('builds every section from an empty record without failing', () => {
    const preview = buildPreview({});
    expect(preview.SECTIONS.length).toBe(26);
    expect(preview.PATIENT.name).toBe('New patient');
    expect(preview.closed).toBe(false);
    preview.SECTIONS.forEach(section => {
      expect(section.rows || section.groups.length).toBeTruthy();
    });
  });

  it('shows saved values from each stage', () => {
    const record = {
      ID: 'P1',
      PP_Name: 'Asha Rao',
      PP_Age: '45',
      PP_Age_Unit: 'Years',
      PP_Sex: 'Female',
      PP_DateOfProcedure: '2026-10-21',
      GE_GL: 'consciousoriented',
      GE_Tongue: 'pink',
      PMH_MajorMedicalIllness: 'Yes',
      PMH_HT_Year: '5',
      PMH_HT_Medicine: [{ name: 'Amlodipine', Dosage: '5', unit: 'mG', Frequency: '1-0-0' }],
      passHostoryData: [{ DiagnosisName: 'Appendectomy', DiagnosisDate: '2012-06-12', DiagnosisNotes: '' }],
      POA_Type: 'General',
      ...ga.toPayload({ GA_Propofol: '120', GA_Flags: ['Awake'] }),
      ...drugs.toPayload({ IV_RL500: '3' }),
      ...duration.toPayload({ DOA_UrineOP: '200' }, drugs.toPayload({ IV_RL500: '3' })),
      ...recovery.toPayload({ scores: { color: '2', Respiration: '2', Circulation: '2', Consciousness: '2', Activity: '2', PainServeityAsPerVAS: '2', AssociatedComplains: '1' } }),
      ...close.toPayload({ comment: 'Stable', comments: [{ userName: 'a', newComment: 'b', DateTime: 'c' }] }, 'dr'),
      Monitor_Pulse: [{ value: '70' }, { value: '78' }],
      procedureCompleted: true,
    };
    const p = buildPreview(record);
    expect(p.PATIENT.name).toBe('Asha Rao');
    expect(p.PATIENT.initials).toBe('AR');
    expect(find(p, 'Patient Profile', 'Date of Pre-op Assessment')).toBe('21/10/2026');
    expect(find(p, 'General Examination', 'General Look')).toBe('Conscious Oriented');
    expect(find(p, 'General Examination', 'Tongue')).toBe('Pink');
    expect(find(p, 'Medical History', 'HT')).toBe('Yes · 5 y');
    expect(find(p, 'Medical History', 'DM')).toBe('No');
    expect(find(p, 'Medical History', 'HT medicines')).toBe('Amlodipine · 5 mG · 1-0-0');
    expect(find(p, 'Past History of Operation', 'Date')).toBe('12/06/2012');
    expect(find(p, 'General Anesthesia', 'Propofol')).toBe('120');
    expect(find(p, 'General Anesthesia', 'Awake')).toBe('Yes');
    const fluids = p.SECTIONS.find(x => x.title === 'IV Fluids & Drug').groups;
    expect(fluids[0].rows[0]).toEqual(['RL', '']);
    expect(fluids[1].rows[0]).toEqual(['RL', '3 × 500 ml']);
    expect(find(p, 'Duration of Anesthesia', 'Total IV Fluids (ml)')).toBe('1500');
    expect(find(p, 'Recovery Criteria', 'Total Score')).toBe('13 / 14');
    expect(find(p, 'Graph Monitoring', 'Pulse')).toBe('78 bpm (last)');
    expect(find(p, 'Comment & Close', 'Comment History')).toBe('1 comment');
    expect(p.HIGHLIGHTS[3].value).toBe('13/14');
    expect(p.closed).toBe(true);
  });
});

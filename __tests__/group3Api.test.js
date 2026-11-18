import * as pain from '../src/screens/procedure/postOpPain/apiMap';
import * as comp from '../src/screens/procedure/postOpComplications/apiMap';
import * as recovery from '../src/screens/procedure/recovery/apiMap';
import * as close from '../src/screens/procedure/commentClose/apiMap';

describe('Post-Op Pain map', () => {
  it('saves the analgesics and the epidural list without empty rows', () => {
    const payload = pain.toPayload({
      Drug: 'Diclofenac',
      Dose: '75',
      epidurals: [
        { EpiduralDrug: 'Bupivacaine', EpiduralRate: '5', Unit: 'mL' },
        { EpiduralDrug: '', EpiduralDilution: '', EpiduralRate: '', Unit: '' },
      ],
    });
    expect(payload.Drug).toBe('Diclofenac');
    expect(payload.OtherDose).toBe('');
    expect(payload.POPM_EpiduralFields).toHaveLength(1);
    expect(pain.fromRecord(payload).epidurals[0].EpiduralDrug).toBe('Bupivacaine');
    expect(pain.fromRecord({})).toEqual({});
  });
});

describe('Post-Op Complications map', () => {
  it('uses the nested object with the old (misspelt) names', () => {
    const payload = comp.toPayload({
      RespiratoryComplication: 'Yes',
      Spasm: 'Bronchospasm',
      Motabolic: 'No',
      Score: 'No',
      Reason: 'Slow',
    });
    const inner = payload.PostOperativeCompilationMonitorung;
    expect(inner.Spasm).toBe('Bronchospasm');
    expect(inner.Motabolic).toBe('No');
    expect(inner.Hypotension).toBe('');
    expect(comp.fromRecord(payload).Reason).toBe('Slow');
    expect(comp.fromRecord({})).toEqual({});
  });
});

describe('Recovery Criteria map', () => {
  const scores = {
    color: '2',
    Respiration: '2',
    Circulation: '1',
    Consciousness: '2',
    Activity: '2',
    PainServeityAsPerVAS: '2',
    AssociatedComplains: '2',
  };

  it('adds up the total and says Yes only for a perfect score', () => {
    const good = recovery.toPayload({ scores: { ...scores, Circulation: '2' } });
    expect(good.recoverycriteria.total).toBe(14);
    expect(good.recoverycriteria.Score).toBe('Yes');
    const mixed = recovery.toPayload({ scores });
    expect(mixed.recoverycriteria.total).toBe(13);
    expect(mixed.recoverycriteria.Score).toBe('No');
    expect(mixed.recoverycriteria.Circulation).toBe('1');
  });

  it('reads scores back; a missing criterion stays unanswered', () => {
    expect(recovery.fromRecord(recovery.toPayload({ scores })).scores).toEqual(scores);
    const partial = recovery.fromRecord({ recoverycriteria: { color: '0', Activity: '' } }).scores;
    expect(partial.color).toBe('0');
    expect(partial.Activity).toBeUndefined();
    expect(recovery.fromRecord({})).toEqual({});
  });

  it('records no total or score until every criterion is answered', () => {
    const none = recovery.toPayload({ scores: {} }).recoverycriteria;
    expect(none.total).toBe('');
    expect(none.Score).toBe('');
    expect(none.color).toBe('');
    const some = recovery.toPayload({ scores: { color: '2', Respiration: '1' } }).recoverycriteria;
    expect(some.total).toBe('');
    expect(some.Score).toBe('');
    expect(some.color).toBe('2');
    expect(recovery.assessedTotal({ color: '2' })).toBeNull();
    expect(recovery.assessedTotal(scores)).toBe(13);
    expect(recovery.answeredCount({ color: '2', Respiration: '0', Activity: '' })).toBe(2);
  });
});

describe('Comment & Close map', () => {
  const strokes = [
    [
      { x: 10, y: 20 },
      { x: 50, y: 60 },
    ],
    [{ x: 5, y: 5 }],
  ];

  it('saves the signature as an image data URL and keeps the strokes', () => {
    const payload = close.toPayload(
      {
        comment: 'Stable',
        comments: [{ userName: 'Dr. A', newComment: 'ok', DateTime: 'x' }],
        signed: { strokes, dateTime: '2025-01-01 - 10:00 AM' },
      },
      'drsmith',
    );
    expect(payload.comment).toBe('Stable');
    expect(payload.Name).toBe('drsmith');
    expect(payload.signatureField1.startsWith('data:image/svg+xml')).toBe(true);
    expect(decodeURIComponent(payload.signatureField1)).toContain('<path');
    expect(payload.commentListDisplay).toHaveLength(1);
    const back = close.fromRecord(payload);
    expect(back.signed.strokes).toEqual(strokes);
    expect(back.signed.dateTime).toBe('2025-01-01 - 10:00 AM');
  });

  it('does not invent a signature', () => {
    expect(close.toPayload({ comment: 'x' }).signatureField1).toBeUndefined();
    expect(close.fromRecord({ signatureField1: 'data:image/svg+xml;charset=utf8,x' }).signed).toBeUndefined();
  });
});

describe('Comment & Close: signature drawn in the old panel', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo=';

  it('shows a PNG signature as a picture', () => {
    const back = close.fromRecord({ signatureField1: png, dateTime: '2024-11-15 - 11:30AM' });
    expect(back.signed.image).toBe(png);
    expect(back.signed.dateTime).toBe('2024-11-15 - 11:30AM');
  });

  it('keeps the picture when the case is saved again (no strokes, nothing overwritten)', () => {
    const back = close.fromRecord({ signatureField1: png });
    const payload = close.toPayload({ comment: 'ok', signed: back.signed }, 'dr');
    expect(payload.signatureField1).toBeUndefined();
    expect(payload.signatureStrokes).toBeUndefined();
    expect(payload.comment).toBe('ok');
  });

  it('prefers our strokes over a picture, and ignores non-image values', () => {
    const strokes = [[{ x: 1, y: 2 }, { x: 3, y: 4 }]];
    const own = close.toPayload({ signed: { strokes, dateTime: 'x' } }, 'dr');
    expect(close.fromRecord(own).signed.strokes).toEqual(strokes);
    expect(close.fromRecord({ signatureField1: 'not an image' }).signed).toBeUndefined();
  });
});

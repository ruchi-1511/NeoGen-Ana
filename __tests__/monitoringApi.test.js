import {
  fromRecord,
  newEntry,
  toPayload,
  apiKeyOf,
} from '../src/screens/procedure/monitoring/apiMap';

describe('Monitoring Graph map', () => {
  const record = {
    Monitor_Pulse: [
      { value: '', edit_time: '', edit_time_meridiem: '' },
      { value: '72', edit_time: '09:30', edit_time_meridiem: 'AM', notes: 'x', datecur: 'd' },
    ],
    Monitor_N_Stimulare: [{ value: '4', edit_time: '10:05', edit_time_meridiem: 'PM' }],
  };

  it('uses the old Monitor_* keys, including the misspelt nerve stimulator', () => {
    expect(apiKeyOf('pulse')).toBe('Monitor_Pulse');
    expect(apiKeyOf('N_Stimulator')).toBe('Monitor_N_Stimulare');
    expect(apiKeyOf('EvokeP')).toBe('Monitor_Evoke_P');
  });

  it('reads saved entries, skipping blank ones', () => {
    const readings = fromRecord(record);
    expect(readings.pulse).toHaveLength(1);
    expect(readings.pulse[0].value).toBe('72');
    expect(readings.pulse[0].time).toBe('09:30 AM');
    expect(readings.N_Stimulator[0].time).toBe('10:05 PM');
    expect(readings.SPO2).toBeUndefined();
  });

  it('adds an entry at the end of the whole list, keeping the saved ones as they were', () => {
    const entry = newEntry('78', '10:00 AM');
    expect(entry.edit_time).toBe('10:00');
    expect(entry.edit_time_meridiem).toBe('AM');
    const payload = toPayload(record, 'pulse', entry);
    expect(Object.keys(payload)).toEqual(['Monitor_Pulse']);
    expect(payload.Monitor_Pulse).toHaveLength(2);
    expect(payload.Monitor_Pulse[0].notes).toBe('x');
    expect(payload.Monitor_Pulse[1].value).toBe('78');
  });
});

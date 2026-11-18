import * as general from '../src/screens/procedure/general/apiMap';
import * as regional from '../src/screens/procedure/regional/apiMap';
import * as drugs from '../src/screens/procedure/drugs/apiMap';
import * as complication from '../src/screens/procedure/complication/apiMap';
import * as duration from '../src/screens/procedure/duration/apiMap';

// Each stage saves under the old panel's key names and reads them back unchanged.
const roundTrip = (map, data, record) => ({
  payload: map.toPayload(data, record),
  back: map.fromRecord(map.toPayload(data, record)),
});

describe('General Anesthesia map', () => {
  const data = {
    GA_Propofol: '100',
    GA_Ketamine: '20',
    GA_Atracurium: '25',
    GA_Device: 'ETT',
    GA_Size: '7.5',
    GA_Flags: ['Awake', 'Oral Pack'],
    GA_OralPackAfter: '2',
    GA_ReflexDrugs: ['Lignocaine 10% Spray'],
    GA_Position: 'Supine',
    GA_PositionChecks: ['Eye Protected'],
    GA_Agents: ['Sevoflurane', 'Propofol Infusion', 'Other'],
    GA_Sevoflurane: '2',
    'GA_Propofol Infusion': '50',
    GA_Other: 'xenon',
    GA_Ventilation: 'Assisted',
    GA_Circuit: ['Bain'],
  };

  it('writes whole nested objects with the old key names', () => {
    const { payload } = roundTrip(general, data);
    expect(payload.Ventilation).toBe('Assisted');
    expect(payload.InductionAgents.ketamine).toBe('20');
    expect(payload.LaryngoscopyReflaxAttenuation.Lma_Ett).toBe('ETT');
    expect(payload.LaryngoscopyReflaxAttenuation.OralPack).toBe(true);
    expect(payload.LaryngoscopyReflaxAttenuation.RapidSeque).toBe(false);
    expect(payload.Position.position1).toBe('Supine');
    expect(payload.Position.EyeProtected).toBe(true);
    expect(payload.MaintenanceOfAnesthesia.IsSevoflurane).toBe(true);
    expect(payload.MaintenanceOfAnesthesia.PropofolInfactionPercentage).toBe('50');
    expect(payload.MaintenanceOfAnesthesia.MaintenanceOther).toBe(true);
    expect(payload.MaintenanceOfAnesthesia.Other).toBe('xenon');
    expect(payload.Circuit).toEqual({
      IsBain: true,
      IsCircleAbsorber: false,
      IsJacksonRees: false,
    });
  });

  it('reads the same values back', () => {
    const { back } = roundTrip(general, data);
    expect(back.GA_Flags).toEqual(['Awake', 'Oral Pack']);
    expect(back.GA_Agents).toEqual(['Sevoflurane', 'Propofol Infusion', 'Other']);
    expect(back.GA_Ventilation).toBe('Assisted');
    expect(back.GA_OralPackAfter).toBe('2');
  });

  it('gives nothing for a record without these fields', () => {
    expect(general.fromRecord({})).toEqual({});
  });
});

describe('Regional Anesthesia map', () => {
  const blocks = [
    {
      RA_Type: 'Spinal Anesthesia',
      RA_Start_Time: '09:30 AM',
      RA_Spinal_Level: 'L3-4',
      RA_Effect: 'No',
      RA_RecursivePlan: 'Regional Anesthesia',
    },
    { RA_Type: 'Nerve Blocks', RA_Start_Time: '10:05 PM', RA_Nerve_Type: 'ISB' },
  ];

  it('saves a block list under the old keys plus one start time per type', () => {
    const payload = regional.toPayload({ blocks });
    expect(payload.RegionalAnesthesia[0].RA_TypeofRegionalAnesthesia).toBe(
      'Spinal Anesthesia',
    );
    expect(payload.RegionalAnesthesia[0].RA_Spinal_Effect).toBe('No');
    expect(payload.RegionalAnesthesia[0].RA_Spinal_Start_Time).toBe('09:30');
    expect(payload.RA_Spinal_Start_Time).toBe('09:30');
    expect(payload.RA_Spinal_Start_Time_Meridiem).toBe('AM');
    expect(payload.RA_Nerve_Start_Time_Meridiem).toBe('PM');
    expect(payload.RA_Epidural_Start_Time).toBe('');
  });

  it('reads the blocks back', () => {
    const back = regional.fromRecord(regional.toPayload({ blocks }));
    expect(back.blocks).toHaveLength(2);
    expect(back.blocks[0].RA_Type).toBe('Spinal Anesthesia');
    expect(back.blocks[0].RA_Start_Time).toBe('09:30 AM');
    expect(back.blocks[0].RA_RecursivePlan).toBe('Regional Anesthesia');
    expect(back.blocks[1].RA_Start_Time).toBe('10:05 PM');
  });

  it('keeps the default form for a record without blocks', () => {
    expect(regional.fromRecord({})).toEqual({});
  });
});

describe('Drugs Given map', () => {
  const data = {
    antibiotic: [{ name: 'Cefazolin', Dosage: '1', unit: 'Gm', Frequency: '1-0-1' }],
    intraMeds: [
      { name: 'Lasix', Dosage: '8', unit: 'mG', time: '09:30 AM' },
      { name: '', Dosage: '', unit: '', time: '' },
    ],
    PCV250: '2',
    IV_RL500: '3',
    IV_ISOMGP50: '4',
    IvFlaids_NS1000: '1',
    IODG_TransplantCase: 'Yes',
    IODG_Clamp_Start: '08:15 PM',
  };

  it('pads bag sizes like the old keys and drops empty rows', () => {
    const { payload } = roundTrip(drugs, data);
    expect(payload.IntraOperativerugGiven.PCV_PRC_FFP.PCV0250).toBe('2');
    expect(payload.IntraOperativerugGiven.IV_Fluids.RL0500).toBe('3');
    expect(payload.IntraOperativerugGiven.IV_Fluids.ISOMGP0050).toBe('4');
    expect(payload.IntraOperativerugGiven.IvFlaids.NS1000).toBe('1');
    expect(payload.IntraoperativeMedicine).toEqual([
      { name: 'Lasix', Dosage: '8', unit: 'mG', time: '09:30', End_Time_Meridiem: 'AM' },
    ]);
    expect(payload.Antibiotic[0].Frequency).toBe('1-0-1');
    expect(payload.IODG_Clamp_Start).toBe('08:15');
    expect(payload.IODG_Clamp_Start_Meridiem).toBe('PM');
  });

  it('reads everything back', () => {
    const { back } = roundTrip(drugs, data);
    expect(back.PCV250).toBe('2');
    expect(back.IV_RL500).toBe('3');
    expect(back.IvFlaids_NS1000).toBe('1');
    expect(back.intraMeds).toEqual([
      { name: 'Lasix', Dosage: '8', unit: 'mG', time: '09:30 AM' },
    ]);
    expect(back.IODG_Clamp_Start).toBe('08:15 PM');
  });

  it('totals fluids and blood in ml from the saved quantities', () => {
    const record = drugs.toPayload(data);
    // IV: 3 x 500 + 4 x 50 = 1700; blood: 2 x 250 = 500 (the simple 500/1000 grid is not counted, as in the old panel)
    expect(drugs.fluidTotals(record)).toEqual({ ivFluidsTotal: 1700, bloodTotal: 500 });
  });
});

describe('Complication map', () => {
  it('saves booleans and the free text at the top of the record', () => {
    const { payload, back } = roundTrip(complication, {
      IntraOperativeComplications: 'Yes',
      IOC_Types: ['Cyanosis', 'Other'],
      IOC_OtherText: 'Rash',
      Complication_Notes: 'At 09:45',
      Treatment_Notes: 'O2',
    });
    expect(payload.Cyanosis).toBe(true);
    expect(payload.Spasm).toBe(false);
    expect(payload.OtherText).toBe('Rash');
    expect(back.IOC_Types).toEqual(['Cyanosis', 'Other']);
    expect(back.IOC_OtherText).toBe('Rash');
    expect(back.IntraOperativeComplications).toBe('Yes');
  });
});

describe('Duration map', () => {
  const record = {
    ...drugs.toPayload({ IV_RL500: '3', PCV250: '2' }),
    POA_OT_Time_H: '09',
    POA_OT_Time_M: '00',
    POA_OT_Time_AMPM: 'AM',
    POA_SurgeryStartTime_H: '09',
    POA_SurgeryStartTime_M: '15',
    POA_SurgeryStartTime_AMPM: 'AM',
  };
  const data = {
    DOA_UrineOP: '400',
    DOA_Bloodloss: '100',
    OT_End_Time: '12:00 PM',
    Anaesthesia_End_Time: '11:30 AM',
    DOA_PlanToExtubate: 'Yes',
    DOA_InNeostigmine: '2.5',
  };

  it('works out totals, balance and durations', () => {
    const d = duration.toPayload(data, record).DurationOfAnesathesia;
    expect(d.ivFluidsTotal).toBe(1500);
    expect(d.PCV_PRC_FFP_Total).toBe(500);
    expect(d.Input_Total).toBe(2000);
    expect(d.IU_Difference).toBe(1500);
    expect(d.OT_Duration).toBe('03:00');
    expect(d.AT_Duration).toBe('02:15');
    expect(d.OT_End_Time).toBe('12:00');
    expect(d.OT_End_Time_Meridiem).toBe('PM');
    expect(d.plantoextubate).toBe(true);
  });

  it('reads the saved values back', () => {
    const back = duration.fromRecord(duration.toPayload(data, record));
    expect(back.DOA_UrineOP).toBe('400');
    expect(back.DOA_RtAspiration).toBeUndefined();
    expect(back.OT_End_Time).toBe('12:00 PM');
    expect(back.DOA_PlanToExtubate).toBe('Yes');
  });
});

describe('Duration safety notes', () => {
  const warn = (end, start) =>
    duration.timeWarning(end, start, 'OT End Time', 'OT In Time');

  test('no note while the end time is empty or the times are sensible', () => {
    expect(warn('', '09:00 AM')).toBe('');
    expect(warn('11:30 AM', '09:00 AM')).toBe('');
    // a case past midnight is fine
    expect(warn('01:00 AM', '11:00 PM')).toBe('');
  });

  test('same time, or more than 12 hours after the start, is flagged', () => {
    expect(warn('09:00 AM', '09:00 AM')).toMatch(/same time/);
    expect(warn('08:00 AM', '09:00 AM')).toMatch(/looks earlier than OT In Time/);
    expect(warn('09:00 PM', '08:00 AM')).toMatch(/looks earlier than OT In Time/);
  });

  test('an end time without a start time asks for the start', () => {
    expect(warn('11:00 AM', '')).toMatch(/Set OT In Time/);
  });

  test('fluid figures that do not add up are flagged', () => {
    expect(duration.fluidWarning(1500, '300', '', '200')).toBe('');
    expect(duration.fluidWarning(0, '', '', '')).toBe('');
    expect(duration.fluidWarning(0, '300', '', '')).toMatch(/no fluids/);
    expect(duration.fluidWarning(500, '6000', '', '')).toMatch(/much more/);
  });
});

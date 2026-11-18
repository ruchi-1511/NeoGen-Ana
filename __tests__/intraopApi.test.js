import {
  toApiDate,
  fromApiDate,
  toApiTime,
  fromApiTime,
  yesNoToBool,
  boolToYesNo,
} from '../src/utils/apiFormat';
import { toPayload, fromRecord } from '../src/screens/procedure/intraop/apiMap';

test('dates and times convert both ways', () => {
  expect(toApiDate('15/11/2024')).toBe('2024-11-15');
  expect(fromApiDate('2024-11-15')).toBe('15/11/2024');
  expect(fromApiDate('2024-11-15T10:00:00Z')).toBe('15/11/2024');
  expect(toApiDate('')).toBe('');
  expect(toApiTime('9:05 pm')).toEqual({ H: '09', M: '05', AMPM: 'PM' });
  expect(toApiTime('')).toEqual({ H: '', M: '', AMPM: '' });
  expect(fromApiTime('09', '30', 'AM')).toBe('09:30 AM');
  expect(fromApiTime('', '', '')).toBe('');
  expect(yesNoToBool('Yes')).toBe(true);
  expect(boolToYesNo(false)).toBe('No');
  expect(boolToYesNo(undefined)).toBe('');
});

test('Intra-Op saves with the API doc key names', () => {
  const out = toPayload({
    PM_Atorpine: '0.6',
    PM_Rantac: '50',
    POA_TypeofAnesthesia: 'GA',
    POA_OIT: '09:30 AM',
    POA_DOO: '15/11/2024',
    POP_Arterial_Line: 'Yes',
    MS_special_monitors: ['IBP'],
    MS_equipment: ['BIS Monitoring'],
  });
  expect(out.PM_Atropine).toBe('0.6');
  expect(out.PM_Ranitidine).toBe('50');
  expect(out.POA_Type).toBe('General');
  expect(out.POA_OT_Time_H).toBe('09');
  expect(out.POA_OT_Time_AMPM).toBe('AM');
  expect(out.POA_DOO).toBe('2024-11-15');
  expect(out.POP_ALine).toBe(true);
  expect(out.POP_CVP).toBe(false);
  expect(out.MS_ECG).toBe(true);
  expect(out.MS_IBP).toBe(true);
  expect(out.MS_BIS).toBe(true);
  expect(out.MS_CVP).toBe(false);
});

test('Intra-Op loads a record and only returns the fields it has', () => {
  expect(fromRecord({})).toEqual({});
  const data = fromRecord({
    PM_Atropine: '0.6',
    POA_Type: 'General',
    POA_OT_Time_H: '09',
    POA_OT_Time_M: '30',
    POA_OT_Time_AMPM: 'PM',
    POA_DOO: '2024-11-15',
    POP_ALine: true,
    MS_IBP: true,
    MS_CVP: false,
    MS_BIS: true,
  });
  expect(data.PM_Atorpine).toBe('0.6');
  expect(data.POA_TypeofAnesthesia).toBe('GA');
  expect(data.POA_OIT).toBe('09:30 PM');
  expect(data.POA_DOO).toBe('15/11/2024');
  expect(data.POP_Arterial_Line).toBe('Yes');
  expect(data.MS_special_monitors).toEqual(['IBP']);
  expect(data.MS_equipment).toEqual(['BIS Monitoring']);
  expect(data.PM_Rantac).toBeUndefined();
});

test('saving then loading gives the same screen values', () => {
  const screen = {
    POA_BP: '120/80',
    POA_AIT: '10:15 AM',
    POP_Intracath: '18',
    POP_Ryle_Tube: '12',
    POP_FoleysCatheter: 'No',
    MS_support: ['Blanketrol', 'Other'],
    MS_OtherRoutine: 'Cooling',
  };
  const back = fromRecord(toPayload(screen));
  expect(back).toMatchObject(screen);
});

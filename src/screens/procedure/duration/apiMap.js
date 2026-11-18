import {
  toApiTime,
  fromApiTime,
  yesNoToBool,
  boolToYesNo,
} from '../../../utils/apiFormat';
import { fluidTotals } from '../drugs/apiMap';
import { timeOrderWarning } from '../../../utils/timeMath';

// Duration of Anesthesia screen <-> record. The old panel keeps everything in one nested object,
// `DurationOfAnesathesia`, which is replaced whole on every save.

const num = value => parseFloat(value) || 0;
const has = value => value !== undefined && value !== null && value !== '';
const timeText = t => (t.H ? `${t.H}:${t.M}` : '');

/** Start times saved by Intra-Operative (OT time and anesthesia start) as 'hh:mm AM'. */
export function startTimes(record = {}) {
  return {
    ot: fromApiTime(
      record.POA_OT_Time_H,
      record.POA_OT_Time_M,
      record.POA_OT_Time_AMPM,
    ),
    anesthesia: fromApiTime(
      record.POA_SurgeryStartTime_H,
      record.POA_SurgeryStartTime_M,
      record.POA_SurgeryStartTime_AMPM,
    ),
  };
}

const toMinutes = value => {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(value || '');
  if (!m) return null;
  return (Number(m[1]) % 12 + (m[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m[2]);
};

/** 'HH:MM' from start to end ('' until both are set); past midnight wraps. */
export const duration = (end, start) => {
  const a = toMinutes(end);
  const b = toMinutes(start);
  if (a == null || b == null) return '';
  const diff = (a - b + 1440) % 1440;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(Math.floor(diff / 60))}:${pad(diff % 60)}`;
};

/**
 * A note to check an end time ('' when it looks fine); the labels name the end and the start it is
 * compared with (see `timeOrderWarning`). A missing start asks for it in Intra-Operative.
 */
export const timeWarning = (end, start, endLabel, startLabel) =>
  timeOrderWarning(
    end,
    start,
    endLabel,
    startLabel,
    `Set ${startLabel} in Intra-Operative to see the ${endLabel} duration.`,
  );

/** A note when the fluid figures do not add up ('' when they look fine). */
export function fluidWarning(input, urine, rtAspiration, bloodLoss) {
  const output = num(urine) + num(rtAspiration) + num(bloodLoss);
  if (input === 0 && output > 0) {
    return 'Output is entered but Drugs Given has no fluids or blood. Please check.';
  }
  if (output - input > 5000) {
    return 'Output is much more than the input. Please check the quantities.';
  }
  return '';
}

/** Screen state + the record's saved start times and quantities -> API fields. */
export function toPayload(data, record = {}) {
  const { ivFluidsTotal, bloodTotal } = fluidTotals(record);
  const { ot, anesthesia } = startTimes(record);
  const input = ivFluidsTotal + bloodTotal;
  const end = toApiTime(data.Anaesthesia_End_Time);
  const otEnd = toApiTime(data.OT_End_Time);
  return {
    DurationOfAnesathesia: {
      Anaesthesia_End_Time: timeText(end),
      Anaesthesia_End_Time_Meridiem: end.AMPM,
      OT_End_Time: timeText(otEnd),
      OT_End_Time_Meridiem: otEnd.AMPM,
      AT_Duration: duration(data.Anaesthesia_End_Time, anesthesia),
      OT_Duration: duration(data.OT_End_Time, ot),
      ivFluidsTotal,
      PCV_PRC_FFP_Total: bloodTotal,
      Input_Total: input,
      DOA_UrineOP: num(data.DOA_UrineOP),
      DOA_RtAspiration: num(data.DOA_RtAspiration),
      DOA_Bloodloss: num(data.DOA_Bloodloss),
      IU_Difference:
        input -
        num(data.DOA_UrineOP) -
        num(data.DOA_RtAspiration) -
        num(data.DOA_Bloodloss),
      plantoextubate: yesNoToBool(data.DOA_PlanToExtubate),
      ElectiveVentilation: yesNoToBool(data.DOA_ElectiveVentilation),
      InNeostigmine: data.DOA_InNeostigmine || '',
      Other: data.DOA_Other || '',
    },
  };
}

export function fromRecord(record = {}) {
  const d = record.DurationOfAnesathesia;
  if (!d || typeof d !== 'object') return {};
  const out = {};
  // Zero is shown as an empty box, so an untouched field stays empty.
  ['DOA_UrineOP', 'DOA_RtAspiration', 'DOA_Bloodloss'].forEach(key => {
    if (has(d[key]) && Number(d[key]) !== 0) out[key] = String(d[key]);
  });
  if (has(d.Anaesthesia_End_Time)) {
    const [h, m] = String(d.Anaesthesia_End_Time).split(':');
    out.Anaesthesia_End_Time = fromApiTime(h, m, d.Anaesthesia_End_Time_Meridiem);
  }
  if (has(d.OT_End_Time)) {
    const [h, m] = String(d.OT_End_Time).split(':');
    out.OT_End_Time = fromApiTime(h, m, d.OT_End_Time_Meridiem);
  }
  if (d.plantoextubate !== undefined) out.DOA_PlanToExtubate = boolToYesNo(d.plantoextubate);
  if (d.ElectiveVentilation !== undefined) out.DOA_ElectiveVentilation = boolToYesNo(d.ElectiveVentilation);
  if (has(d.InNeostigmine)) out.DOA_InNeostigmine = d.InNeostigmine;
  if (has(d.Other)) out.DOA_Other = d.Other;
  return out;
}

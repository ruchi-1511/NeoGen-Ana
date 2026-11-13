import {
  UserRound,
  FileClock,
  Scissors,
  ClipboardList,
  Stethoscope,
  HeartPulse,
  Microscope,
  FileCheck,
  ClipboardPen,
  CalendarCheck,
  MonitorCheck,
  Pill,
  Syringe,
  Wind,
  Droplets,
  Timer,
  TriangleAlert,
  Clock,
  ShieldAlert,
  Bandage,
  ClipboardCheck,
  TrendingUp,
  MessageSquare,
  Activity,
  FlaskConical,
  Heart,
  Blocks,
} from 'lucide-react-native';

// Sections follow the old admin panel's Preview page, one per step of the case, with every field
// of that step. Sample values stand in until the wizard screens share their data; an empty value
// shows as a dash. A section is `rows` or `groups` (`{ title, rows }`); a row is [label, value].
export const PATIENT = {
  name: 'Rahul Sharma',
  initials: 'RS',
  meta: '45 Years · Male · 72 kg · 172 cm',
  place: 'Suriya Hospital · OT Complex · Bed 4',
  surgeon: 'Dr. Mehta',
  anesthetist: 'Dr. Suriya',
};

export const HIGHLIGHTS = [
  { value: 'GA', label: 'Anesthesia', icon: Wind, tone: 'warning' },
  { value: '01:45', label: 'Duration', icon: Timer, tone: 'info' },
  { value: '1250', label: 'I/U ml', icon: Droplets, tone: 'secondary' },
  { value: '14/14', label: 'Recovery', icon: ClipboardCheck, tone: 'closed' },
];

export const SECTIONS = [
  {
    title: 'Patient Profile',
    icon: UserRound,
    groups: [
      {
        title: 'Patient details',
        rows: [
          ['Name', 'Rahul Sharma'],
          ['Age', '45'],
          ['Age in', 'Years'],
          ['Gender', 'Male'],
          ['Weight (KG)', '72'],
          ['Height (CM)', '172'],
          ['Id No', 'HID-20481'],
        ],
      },
      {
        title: 'Procedure details',
        rows: [
          ['Department', 'General Surgery'],
          ['Ward', 'Ward 3'],
          ['Anesthesiologist', 'Dr. Suriya'],
          ['Surgeon', 'Dr. Mehta'],
          ['Diagnosis', 'Cholelithiasis'],
          ['Name of Procedure', 'Laparoscopic cholecystectomy'],
          ['Name of Hospital', 'Suriya Hospital'],
          ['Pre-Op Assessment by', 'Dr. Suriya'],
          ['Date of Pre-op Assessment', '21/10/2026'],
        ],
      },
    ],
  },
  {
    title: 'Medical History',
    icon: FileClock,
    groups: [
      {
        title: 'Medical history',
        rows: [
          ['Present Condition', 'Pain in right upper abdomen'],
          ['Past Medical History', 'Hypertension for 5 years'],
        ],
      },
      {
        title: 'Major Medical Illness',
        rows: [
          ['HT', 'Yes'],
          ['DM', 'No'],
          ['CAD', 'No'],
          ['Hypothyroidism', 'No'],
          ['Hyperthyroidism', 'No'],
          ['Cardiomyopathy', 'No'],
          ['Asthma', 'No'],
          ['COPD', 'No'],
          ['CRF', 'No'],
          ['Tuberculosis', 'No'],
          ['Other', 'No'],
          ['Year', '5'],
          ['Month', '0'],
          ['Notes', 'On regular medication'],
        ],
      },
      {
        title: 'Allergies',
        rows: [
          ['Drug Allergy', 'No'],
          ['Drugs', ''],
        ],
      },
    ],
  },
  {
    title: 'Past History of Operation',
    icon: Scissors,
    groups: [
      {
        title: 'Past history',
        rows: [['Hospitalisation / Operation', 'Yes']],
      },
      {
        title: 'Entry 1',
        rows: [
          ['Name', 'Appendectomy'],
          ['Date', '12/06/2012'],
          ['Special Notes', 'No complications'],
        ],
      },
    ],
  },
  {
    title: 'Personal History',
    icon: ClipboardList,
    groups: [
      {
        title: 'Smoking',
        rows: [
          ['Smoking', 'No'],
          ['Year', ''],
          ['Month', ''],
          ['Schedule', ''],
          ['Frequency', ''],
        ],
      },
      {
        title: 'Tobacco',
        rows: [
          ['Tobacco', 'No'],
          ['Year', ''],
          ['Month', ''],
          ['Schedule', ''],
          ['Frequency', ''],
        ],
      },
      {
        title: 'Alcohol',
        rows: [
          ['Alcohol', 'Yes'],
          ['Year', '8'],
          ['Month', '0'],
          ['Schedule', 'Weekly'],
          ['Frequency', '1-0-0'],
        ],
      },
      { title: 'Remarks', rows: [['Remarks', 'Occasional alcohol']] },
    ],
  },
  {
    title: 'General Examination',
    icon: Stethoscope,
    groups: [
      {
        title: 'General appearance',
        rows: [
          ['General Look', 'Conscious Oriented'],
          ['Tongue', 'Pink'],
          ['Nail', 'Pink'],
          ['Conjunctiva', 'Pink'],
          ['Neck Veins', 'No'],
          ['Edema Feet', 'No'],
          ['Obesity', 'No'],
          ['Temperature', 'Normal'],
          ['Spine', 'Normal'],
          ['Sclera', 'White'],
        ],
      },
      {
        title: 'Circulation',
        rows: [
          ['Peripheral Pulsation', 'Present'],
          ['Pulse Volume', 'Good'],
          ["Allen's Test", 'Positive'],
        ],
      },
      {
        title: 'Eyes',
        rows: [
          ['Pupils', 'BERL'],
          ['Lens', 'No'],
          ['If Abnormal', ''],
        ],
      },
      {
        title: 'Vitals',
        rows: [
          ['GCS (/15)', '15'],
          ['Pulse (per min)', '78'],
          ['BP', '120/80'],
          ['SPO2 (%)', '98'],
          ['Breath Holding Time (sec)', '35'],
        ],
      },
      {
        title: 'Airway',
        rows: [
          ['Difficult Intubation', 'No'],
          ['Cause', ''],
          ['Neck Movement', 'Normal'],
          ['MPC Grade', 'II'],
        ],
      },
    ],
  },
  {
    title: 'Systemic Examination',
    icon: HeartPulse,
    groups: [
      {
        title: 'Cardio vascular system',
        rows: [
          ['CVS', 'Normal'],
          ['Heart Sounds', 'S1, S2 present'],
        ],
      },
      {
        title: 'Respiratory system',
        rows: [
          ['Respiratory System', 'Normal'],
          ['Bilateral Air Entry Equal', 'Yes'],
          ['Ronchi', 'No'],
          ['Creps', 'No'],
          ['Reduced Air Entry', 'No'],
        ],
      },
      {
        title: 'GI system',
        rows: [
          ['Abdomen', 'Soft'],
          ['GI System', 'Normal'],
          ['Liver Spleen', 'Non-Palpable'],
          ['Ascites', 'No'],
        ],
      },
      {
        title: 'Central nervous system',
        rows: [
          ['CNS', 'Normal'],
          ['Weakness', ''],
          ['Others', ''],
        ],
      },
    ],
  },
  {
    title: 'Investigation',
    icon: Microscope,
    groups: [
      {
        title: 'Blood counts',
        rows: [
          ['HB (gm%)', '13.4'],
          ['TC (cmm)', '7600'],
          ['Platelet Count (lakhs)', '2.4'],
          ['Blood Group', 'B+'],
        ],
      },
      {
        title: 'Coagulation',
        rows: [
          ['PT C / sec', '13'],
          ['PT T / sec', '13.5'],
          ['APTT C / sec', '30'],
          ['APTT T / sec', '31'],
          ['INR', '1.0'],
          ['BT (/min)', '2'],
          ['CT (/min)', '5'],
        ],
      },
      {
        title: 'Biochemistry',
        rows: [
          ['Blood Sugar (mg%)', '96'],
          ['Blood Urea', '24'],
          ['S. Creatinine (mg%)', '0.9'],
          ['Hb1Ac', '5.4'],
          ['Cardiac Enzymes', ''],
        ],
      },
      {
        title: 'S. Bilirubin',
        rows: [
          ['Total (mg%)', '0.8'],
          ['Direct (mg%)', '0.2'],
          ['Indirect', '0.6'],
        ],
      },
      {
        title: 'S. Proteins and enzymes',
        rows: [
          ['Albumin (gl%)', '4.2'],
          ['Globulin (mg%)', '2.8'],
          ['A/G Ratio', '1.5'],
          ['SGPT (u/l)', '28'],
          ['SGOT (u/l)', '24'],
        ],
      },
      {
        title: 'Electrolytes',
        rows: [
          ['Na+ (mcq/l)', '140'],
          ['K+ (mcq/l)', '4.1'],
          ['Cl- (mcq/l)', '102'],
          ['HCO3- (mcq/l)', '24'],
        ],
      },
      {
        title: 'ECG and X-ray',
        rows: [
          ['ECG', 'Normal'],
          ['ECG Notes', ''],
          ['X Ray Chest', 'Normal'],
          ['X Ray Notes', ''],
        ],
      },
      {
        title: 'Scans and other tests',
        rows: [
          ['Echocardiography', 'EF 60%'],
          ['CT Scan', ''],
          ['Coronary Angiography', ''],
          ['MRI Scan', ''],
          ['ABG', ''],
          ['Doppler Study', ''],
          ['TMT', ''],
          ['Other', ''],
        ],
      },
    ],
  },
  {
    title: 'Pre-Operative Advice',
    icon: FileCheck,
    groups: [
      {
        title: 'Fasting and risk',
        rows: [
          ['NBM', 'Yes'],
          ['NBM Notes', '8 hours before surgery'],
          ['ASA Grade', 'II'],
          ['Case Type', 'Elective'],
        ],
      },
      {
        title: 'Consents',
        rows: [
          ['Procedure explained, risks explained, consent taken', 'Yes'],
          ['Blood transfusion consent taken', 'Yes'],
          ['Name', 'Sunita Sharma'],
          ['Relation', 'Wife'],
          ['Anaesthesia risk consent taken', 'Yes'],
        ],
      },
      {
        title: 'Pre-operative advice',
        rows: [
          ['Pre Operative Advice', 'Continue BP medicine. NBM from midnight.'],
        ],
      },
    ],
  },
  {
    title: 'Immediate Pre-Operative Assessment',
    icon: ClipboardPen,
    groups: [
      {
        title: 'Immediate assessment',
        rows: [
          ['Medication Notes', 'Taken BP tablet'],
          ['Special Investigation', 'None'],
          ['NRM Hrs', '8'],
          ['Surgery Name', 'Lap. cholecystectomy'],
        ],
      },
      {
        title: 'Vitals',
        rows: [
          ['BP', '124/82'],
          ['Pulse (per min)', '76'],
          ['SPO2 (%)', '99'],
        ],
      },
      {
        title: 'Systems',
        rows: [
          ['R/S', 'Clear'],
          ['CVS', 'S1 S2 normal'],
          ['Other', ''],
        ],
      },
    ],
  },
  {
    title: 'Plan of Anesthesia',
    icon: CalendarCheck,
    rows: [
      ['Type of Anesthesia', 'GA'],
      ['Date of Operation', '22/10/2026'],
      ['OT In Time', '09:00 AM'],
      ['Anesthesia In Time', '09:15 AM'],
    ],
  },
  {
    title: 'Monitoring Selection',
    icon: MonitorCheck,
    groups: [
      {
        title: 'Routine monitors',
        rows: [
          ['ECG', 'Yes'],
          ['SPO₂', 'Yes'],
          ['NIBP', 'Yes'],
          ['Temperature', 'Yes'],
          ['ETCO₂', 'Yes'],
          ['Urine Output', 'Yes'],
          ['Blood Loss', 'Yes'],
        ],
      },
      {
        title: 'Additional',
        rows: [
          ['Special monitors', 'IBP'],
          ['Equipment', 'Warmer'],
          ['Support', 'Blood Warmer'],
          ['Other Notes', ''],
        ],
      },
    ],
  },
  {
    title: 'Premedication',
    icon: Pill,
    groups: [
      {
        title: 'Anticholinergics',
        rows: [
          ['Atropine (mg)', '0.6'],
          ['Glycopyrrolate (mg)', ''],
        ],
      },
      {
        title: 'Acid control and antiemetics',
        rows: [
          ['Rantac (mg)', '50'],
          ['Pantoprazole (mg)', ''],
          ['Emeset (mg)', '4'],
          ['Metoclopramide (mg)', ''],
        ],
      },
      {
        title: 'Sedation and analgesia',
        rows: [
          ['Fentanyl (μg)', '100'],
          ['Remifentanil (μg)', ''],
          ['Midazolam (mg)', '1'],
          ['Pentazocine (mg)', ''],
        ],
      },
      { title: 'Others', rows: [['Other drugs', '']] },
    ],
  },
  {
    title: 'Pre-Operative Procedure',
    icon: Syringe,
    groups: [
      {
        title: 'Intracath',
        rows: [
          ['Intracath (G)', '18'],
          ['Intracath Notes', 'Left hand'],
          ['Intracath 2 (G)', '20'],
          ['Intracath 2 Notes', ''],
        ],
      },
      {
        title: "Ryle's tube",
        rows: [
          ["Ryle's Tube", 'No'],
          ['Size', ''],
        ],
      },
      {
        title: 'Lines and catheters',
        rows: [
          ['Arterial Line', 'No'],
          ['Place', ''],
          ['Central Line', 'No'],
          ['Place', ''],
          ["Foley's Catheter", 'Yes'],
          ['Size', '16'],
        ],
      },
    ],
  },
  {
    title: 'Regional Anesthesia',
    icon: Blocks,
    groups: [
      {
        title: 'Block 1',
        rows: [
          ['Type of regional anesthesia', 'Spinal Anesthesia'],
          ['Start Time', '09:10 AM'],
          ['Level', 'L3-4'],
          ['Size Of Needle', '25G'],
          ['Bupivacaine Heavy 0.5% (ml)', '3'],
          ['Lignocaine Heavy 0.5% (ml)', ''],
          ['Add On Drugs', 'Fentanyl'],
          ['Dose', '25 μg'],
          ['Effect achieved', 'Yes'],
          ['If No, then plan of anesthesia', ''],
        ],
      },
    ],
  },
  {
    title: 'General Anesthesia',
    icon: Wind,
    groups: [
      {
        title: 'Induction agents',
        rows: [
          ['Propofol', '120 mg'],
          ['Thiopentone', ''],
          ['Ketamine', ''],
          ['Etomidate', ''],
          ['Other', ''],
        ],
      },
      {
        title: 'Muscle relaxant',
        rows: [
          ['Atracurium', '30 mg'],
          ['Rocuronium', ''],
          ['Suxamethonium', ''],
          ['Vecuronium', ''],
        ],
      },
      {
        title: 'Laryngoscopy reflex attenuation',
        rows: [
          ['Lignocaine 10% Spray', 'No'],
          ['Lignocaine (Xylocard) 2%', 'Yes'],
        ],
      },
      {
        title: 'Airway',
        rows: [
          ['Airway device', 'ETT'],
          ['Size', '7.5'],
          ['Kind', 'Cuffed'],
          ['OT/NT (Cm)', '21'],
          ['Cuff', 'Inflated'],
          ['Rapid Seque', 'No'],
          ['Awake', 'No'],
          ['Difficult', 'No'],
          ['Attempt', '1'],
          ['Oral Pack', 'No'],
          ['Oralpack Before', ''],
          ['Oralpack After', ''],
          ['Note', ''],
        ],
      },
      {
        title: 'Position',
        rows: [
          ['Position', 'Supine'],
          ['Eye Protected', 'Yes'],
          ['Pressure Point Checked', 'Yes'],
          ['Machine & Equipment Checked', 'Yes'],
        ],
      },
      {
        title: 'Maintenance of anesthesia',
        rows: [
          ['O₂ ltr/min', '2'],
          ['Air ltr/min', '2'],
          ['N₂O ltr/min', ''],
          ['Sevoflurane %', '2'],
          ['Desflurane %', ''],
          ['Isoflurane %', ''],
          ['Halothane %', ''],
          ['Propofol Infusion (ml/hr)', ''],
        ],
      },
      {
        title: 'Ventilation and circuit',
        rows: [
          ['Ventilation', 'Controlled'],
          ['Circuit', 'Circle Absorber'],
        ],
      },
    ],
  },
  {
    title: 'Intra-Operative Drugs Given',
    icon: FlaskConical,
    groups: [
      {
        title: 'Intraoperative antibiotic',
        rows: [['Antibiotic 1', 'Cefazolin · 1 Gm · 1-0-0']],
      },
      {
        title: 'Intraoperative medicines',
        rows: [
          ['Medicine 1', 'Paracetamol · 100 mL · 09:40 AM'],
          ['Medicine 2', 'Lasix · 20 mG · 10:15 AM'],
        ],
      },
      {
        title: 'Anesthesia drugs entry',
        rows: [
          ['Drug 1', 'Fentanyl · 50 uG · 09:20 AM'],
          ['Drug 2', 'Atracurium · 10 mG · 10:00 AM'],
        ],
      },
      { title: 'Other drugs', rows: [['Other drug 1', '']] },
    ],
  },
  {
    title: 'Blood Products',
    icon: Droplets,
    groups: [
      {
        title: 'Quantity per bag size (ml)',
        rows: [
          ['PCV', ''],
          ['PRC', ''],
          ['FFP', ''],
          ['Cryo-precipitate', ''],
        ],
      },
    ],
  },
  {
    title: 'IV Fluids & Drug',
    icon: Droplets,
    groups: [
      {
        title: 'IV fluids (ml)',
        rows: [
          ['RL', '1000'],
          ['Plasmalite', ''],
          ['NS', '500'],
          ['Iso-M/G/P', ''],
          ['DNS', ''],
          ['Colloids', ''],
        ],
      },
    ],
  },
  {
    title: 'Intra-Operative Events',
    icon: Heart,
    groups: [
      {
        title: 'Transplant',
        rows: [
          ['Clamp Start Time', ''],
          ['Clamp Release Time', ''],
          ['Cold Ischamia Time', ''],
          ['Warm Ischamia Time', ''],
        ],
      },
      {
        title: 'Cardiac surgery',
        rows: [
          ['CPB Pump ON Time', ''],
          ['CPB Pump OFF Time', ''],
        ],
      },
      {
        title: 'Event notes',
        rows: [
          ['Intra Operative Event Notes', ''],
          ['Treatment of Intra Operative Event Notes', ''],
        ],
      },
    ],
  },
  {
    title: 'Intra-Operative Complication',
    icon: TriangleAlert,
    rows: [
      ['Intra Operative Complication', 'No'],
      ['Complication', ''],
      ['Treatment', ''],
    ],
  },
  {
    title: 'Duration of Anesthesia',
    icon: Clock,
    groups: [
      {
        title: 'Input',
        rows: [
          ['Total IV Fluids (ml)', '1500'],
          ['Blood Products (ml)', '0'],
          ['Total Input (ml)', '1500'],
        ],
      },
      {
        title: 'Output',
        rows: [
          ['Urine Output (ml)', '250'],
          ['RT Aspiration (ml)', '0'],
          ['Bloodloss (ml)', '50'],
          ['I/U Difference (ml)', '1250'],
        ],
      },
      {
        title: 'Extubation',
        rows: [
          ['Plan to Extubate', 'Yes'],
          ['Elective Ventilation', 'No'],
          ['Neostigmine (ml) + Glycopyrrolate (ml)', '2.5'],
          ['Other', ''],
        ],
      },
      {
        title: 'Duration',
        rows: [
          ['Anesthesia End Time', '11:00 AM'],
          ['OT End Time', '11:20 AM'],
          ['Anesthesia (HH:MM)', '01:45'],
          ['OT Duration (HH:MM)', '02:20'],
        ],
      },
    ],
  },
  {
    title: 'Post-Op Complications',
    icon: ShieldAlert,
    groups: [
      {
        title: 'By system',
        rows: [
          ['Respiratory Complication', 'No'],
          ['Cardiovascular', 'No'],
          ['Central NS', 'No'],
          ['Metabolic', 'No'],
        ],
      },
      {
        title: 'Other',
        rows: [
          ['Other complication', ''],
          ['Treatment Of Complication', ''],
        ],
      },
      {
        title: 'Outcome',
        rows: [
          ['Good Recovery?', 'Yes'],
          ['Reason', ''],
        ],
      },
    ],
  },
  {
    title: 'Post-Op Pain Management',
    icon: Bandage,
    groups: [
      {
        title: 'Analgesics',
        rows: [
          ['NSAID Drug', 'Diclofenac'],
          ['NSAID Dose (IV/IM/PO)', '75 mg IM'],
          ['Paracetamol (ml) IV/IM/PO', '100 ml IV'],
          ['Opioids Drug', ''],
          ['Opioids Dose (mg/IM/IV)', ''],
        ],
      },
      {
        title: 'Epidural / infusion pump',
        rows: [
          ['Drug', ''],
          ['Dilution (IV/IM/PO)', ''],
          ['Rate (unit/hr)', ''],
          ['Unit', ''],
        ],
      },
      { title: 'Other', rows: [['Other drug and dose', '']] },
    ],
  },
  {
    title: 'Recovery Criteria',
    icon: Activity,
    rows: [
      ['Color / Oxygenation', 'Pink · 2'],
      ['Respiration', 'Can breath deeply and cough · 2'],
      ['Circulation', 'Blood pressure within 20% of normal · 2'],
      ['Consciousness', 'Awake, alert and oriented · 2'],
      ['Activity', 'Moves all extremities · 2'],
      ['Pain severity as per VAS', '1 to 5 · 2'],
      ['Associated complaints', 'Mild · 2'],
      ['Total Score', '14 / 14'],
    ],
  },
  {
    title: 'Graph Monitoring',
    icon: TrendingUp,
    rows: [
      ['Pulse', '78 bpm (last)'],
      ['SPO₂', '99 % (last)'],
      ['NIBP', '118/76 (last)'],
      ['Urine Output', '250 ml (last)'],
      ['Temperature', '98.4 °F (last)'],
      ['ETCO₂', '34 mmHg (last)'],
      ['Readings taken', '24'],
    ],
  },
  {
    title: 'Comment & Close',
    icon: MessageSquare,
    rows: [
      ['Comments by Dr.', 'Uneventful anesthesia. Shifted to recovery.'],
      ['Signed By', 'Dr. Suriya'],
      ['Signed on', '22/10/2026 11:35 AM'],
      ['Comment History', '1 comment'],
    ],
  },
];

import { OfficialM01Section } from '../types/module01Pilot';

/**
 * Official EC-Council CEH v13 — Module 01 Curriculum Hierarchy
 * Preserved verbatim from the official supplied syllabus outline.
 * Only "Elements of Information Security" is active as the built pilot lesson;
 * all remaining official topics are explicitly marked "planned" (Not Yet Built).
 */
export const OFFICIAL_M01_SYLLABUS: OfficialM01Section[] = [
  {
    id: 'm01-sec-01',
    code: 'Section 01',
    title: 'Information Security Overview',
    topics: [
      {
        id: 'm01-s01-t01',
        title: 'Elements of Information Security',
        status: 'active_pilot',
        supplementalActivities: [
          {
            id: 'supp-cia-triad-visual',
            title: 'Interactive CIA Triad Visualizer',
            truthLevel: 'Conceptual',
            sceneId: 'scene-3-cia-triad',
          },
          {
            id: 'supp-infosec-sim',
            title: 'Information Security Control Simulator',
            truthLevel: 'Simulated',
            sceneId: 'scene-5-simulator',
          },
          {
            id: 'supp-cia-troubleshoot',
            title: 'Misconfiguration Troubleshooting Lab',
            truthLevel: 'Simulated',
            sceneId: 'scene-6-troubleshoot',
          },
          {
            id: 'supp-interview-prep',
            title: 'Industry Interview Readiness Prep',
            truthLevel: 'Conceptual',
            sceneId: 'scene-7-interview',
          },
        ],
      },
      {
        id: 'm01-s01-t02',
        title: 'Information Security Attacks: Motives, Goals, and Objectives',
        status: 'planned',
        children: [
          { id: 'm01-s01-t02-c1', title: 'Motives (Goals)', status: 'planned' },
          { id: 'm01-s01-t02-c2', title: 'TTPs', status: 'planned' },
          { id: 'm01-s01-t02-c3', title: 'Vulnerability', status: 'planned' },
        ],
      },
      { id: 'm01-s01-t03', title: 'Classification of Attacks', status: 'planned' },
      { id: 'm01-s01-t04', title: 'Information Warfare', status: 'planned' },
    ],
  },
  {
    id: 'm01-sec-02',
    code: 'Section 02',
    title: 'Hacking Concepts',
    topics: [
      { id: 'm01-s02-t01', title: 'What is Hacking?', status: 'planned' },
      { id: 'm01-s02-t02', title: 'Who is a Hacker?', status: 'planned' },
      { id: 'm01-s02-t03', title: 'Hacker and their Motivations', status: 'planned' },
    ],
  },
  {
    id: 'm01-sec-03',
    code: 'Section 03',
    title: 'Ethical Hacking Concepts',
    topics: [
      { id: 'm01-s03-t01', title: 'What is Ethical Hacking?', status: 'planned' },
      { id: 'm01-s03-t02', title: 'Why Ethical Hacking is Necessary', status: 'planned' },
      { id: 'm01-s03-t03', title: 'Scope and Limitations of Ethical Hacking', status: 'planned' },
      { id: 'm01-s03-t04', title: 'Skills of an Ethical Hacker', status: 'planned' },
      { id: 'm01-s03-t05', title: 'AI-Driven Ethical Hacking', status: 'planned' },
      { id: 'm01-s03-t06', title: 'How AI-Driven Ethical Hacking Helps Ethical Hacker?', status: 'planned' },
      { id: 'm01-s03-t07', title: 'Myth: AI will Replace Ethical Hackers', status: 'planned' },
      { id: 'm01-s03-t08', title: 'ChatGPT-Powered AI Tools for Ethical Hackers', status: 'planned' },
    ],
  },
  {
    id: 'm01-sec-04',
    code: 'Section 04',
    title: 'Hacking Methodologies and Frameworks',
    topics: [
      { id: 'm01-s04-t01', title: 'CEH Ethical Hacking Framework', status: 'planned' },
      { id: 'm01-s04-t02', title: 'Cyber Kill Chain Methodology (TTPs)', status: 'planned' },
      { id: 'm01-s04-t03', title: 'Adversary Behavioral Identification', status: 'planned' },
      { id: 'm01-s04-t04', title: 'Indicators of Compromise (IoCs)', status: 'planned' },
      { id: 'm01-s04-t05', title: 'Categories of Indicators of Compromise', status: 'planned' },
      { id: 'm01-s04-t06', title: 'MITRE ATT&CK Framework', status: 'planned' },
      { id: 'm01-s04-t07', title: 'Diamond Model of Intrusion Analysis', status: 'planned' },
    ],
  },
  {
    id: 'm01-sec-05',
    code: 'Section 05',
    title: 'Information Security Controls',
    topics: [
      { id: 'm01-s05-t01', title: 'Information Assurance (IA)', status: 'planned' },
      { id: 'm01-s05-t02', title: 'Continual/Adaptive Security Strategy', status: 'planned' },
      { id: 'm01-s05-t03', title: 'Defense-in-Depth', status: 'planned' },
      { id: 'm01-s05-t04', title: 'What is Risk?', status: 'planned' },
      { id: 'm01-s05-t05', title: 'Risk Management', status: 'planned' },
      { id: 'm01-s05-t06', title: 'Cyber Threat Intelligence', status: 'planned' },
      { id: 'm01-s05-t07', title: 'Threat Intelligence Lifecycle', status: 'planned' },
      { id: 'm01-s05-t08', title: 'Threat Modeling', status: 'planned' },
      { id: 'm01-s05-t09', title: 'Incident Management', status: 'planned' },
      { id: 'm01-s05-t10', title: 'Incident Handling and Response', status: 'planned' },
      { id: 'm01-s05-t11', title: 'Role of AI and ML in Cyber Security', status: 'planned' },
      { id: 'm01-s05-t12', title: 'How Do AI and ML Prevent Cyber Attacks?', status: 'planned' },
    ],
  },
  {
    id: 'm01-sec-06',
    code: 'Section 06',
    title: 'Information Security Laws and Standards',
    topics: [
      { id: 'm01-s06-t01', title: 'PCI DSS', status: 'planned' },
      { id: 'm01-s06-t02', title: 'ISO/IEC Standards', status: 'planned' },
      { id: 'm01-s06-t03', title: 'HIPAA', status: 'planned' },
      { id: 'm01-s06-t04', title: 'SOX', status: 'planned' },
      { id: 'm01-s06-t05', title: 'DMCA', status: 'planned' },
      { id: 'm01-s06-t06', title: 'FISMA', status: 'planned' },
      { id: 'm01-s06-t07', title: 'GDPR', status: 'planned' },
      { id: 'm01-s06-t08', title: 'Data Protection Act 2018', status: 'planned' },
      { id: 'm01-s06-t09', title: 'Cyber Law in Different Countries', status: 'planned' },
    ],
  },
];

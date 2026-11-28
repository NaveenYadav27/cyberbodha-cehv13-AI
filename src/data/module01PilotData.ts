import {
  BilingualText,
  CiaPillar,
  Module01PilotState,
  OrgScenarioConfig,
  OrgScenarioPresetId,
  PilotQuizQuestion,
  PilotSceneId,
  PilotStudioConfig,
  SceneAuthoringConfig,
  SimProtectedRecord,
  SimulatorPersistedState,
} from '../types/module01Pilot';

export const DEFAULT_SCENE_ORDER: PilotSceneId[] = [
  'scene-1-scenario',
  'scene-2-incidents',
  'scene-3-cia-triad',
  'scene-4-classify',
  'scene-5-simulator',
  'scene-6-troubleshoot',
  'scene-7-interview',
  'scene-8-assessment',
];

export const DEFAULT_SCENE_CONFIGS: Record<PilotSceneId, SceneAuthoringConfig> = {
  'scene-1-scenario': {
    sceneId: 'scene-1-scenario',
    shortLabel: '1. Real-World Scenario',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 1 — Why Organizations Need Information Security',
      te: 'దృశ్యం 1 — సంస్థలకు సమాచార భద్రత ఎందుకు అవసరం?',
    },
    explanation: {
      en: 'Every modern organization—whether a university, hospital, bank, or company—runs on digital information. People log in to applications, applications read databases, networks carry requests, and critical services keep daily operations running. Security controls protect all of these moving parts.',
      te: 'ప్రతి ఆధునిక సంస్థ—విశ్వవిద్యాలయం, ఆసుపత్రి, బ్యాంకు లేదా కంపెనీ అయినా—డిజిటల్ సమాచారంపై ఆధారపడుతుంది. వినియోగదారులు అప్లికేషన్లలో లాగిన్ అవుతారు, అప్లికేషన్లు డేటాబేస్‌లను చదువుతాయి, నెట్‌వర్క్‌లు అభ్యర్థనలను పంపుతాయి. వీటన్నింటినీ సురక్షితంగా ఉంచడానికి భద్రతా నియంత్రణలు అవసరం.',
    },
    transcript: {
      en: 'Welcome to Elements of Information Security. Before learning any cybersecurity term, let us look at a familiar place—our fictional Horizon University campus system. Click on the users, student records, login gateway, database, network, and security controls to see how digital trust keeps everyday life running smoothly.',
      te: 'సమాచార భద్రత మౌలిక అంశాలకు స్వాగతం. సైబర్ సెక్యూరిటీ పదాలు నేర్చుకునే ముందు, మనకు తెలిసిన ఒక విశ్వవిద్యాలయ వ్యవస్థను చూద్దాం. వినియోగదారులు, విద్యార్థుల రికార్డులు, లాగిన్ గేట్‌వే, డేటాబేస్, నెట్‌వర్క్ మరియు భద్రతా నియంత్రణలపై క్లిక్ చేసి ప్రతి భాగం ఎలా పనిచేస్తుందో పరిశీలించండి.',
    },
    interactionInstruction: {
      en: 'Inspect at least 3 components in the interactive organization map (and try switching between University, Hospital, Bank, or Company).',
      te: 'సంస్థ పటంలో కనీసం 3 భాగాలపై క్లిక్ చేసి పరిశీలించండి (విశ్వవిద్యాలయం, ఆసుపత్రి, బ్యాంకు లేదా కంపెనీ మధ్య మార్చి చూడండి).',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Click at least 3 nodes on the live campus map to inspect what assets flow through them before advancing.',
      te: 'ఆగి పరిశీలించండి: ముందుకు వెళ్లే ముందు మ్యాప్‌లోని కనీసం 3 నోడ్‌లపై క్లిక్ చేసి వాటి పాత్రను అర్థం చేసుకోండి.',
    },
  },
  'scene-2-incidents': {
    sceneId: 'scene-2-incidents',
    shortLabel: '2. Three Incidents',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 2 — Three Real-World Security Incidents',
      te: 'దృశ్యం 2 — మూడు ముఖ్యమైన భద్రతా సంఘటనలు',
    },
    explanation: {
      en: 'When information security breaks down, it almost always fails in one of three fundamental ways: private information leaks to the wrong eyes, important records get silently altered, or essential services stop working when people desperately need them.',
      te: 'సమాచార భద్రత విఫలమైనప్పుడు అది ప్రధానంగా మూడు రకాలుగా జరుగుతుంది: రహస్య సమాచారం అనధికార వ్యక్తులకు లీక్ అవ్వడం, ముఖ్యమైన రికార్డులు అనుమతి లేకుండా మార్చబడటం, లేదా అవసరమైన సమయంలో సేవలు నిలిచిపోవడం.',
    },
    transcript: {
      en: 'Now watch what happens when security controls fail in our organization. Select Incident A, Incident B, and Incident C one by one. Play the step-by-step animation for each incident and observe who acted, what control failed, and what impact occurred.',
      te: 'ఇప్పుడు భద్రతా నియంత్రణలు విఫలమైతే ఏం జరుగుతుందో చూద్దాం. సంఘటన A, సంఘటన B, మరియు సంఘటన C లను ఒక్కొక్కటిగా ఎంచుకోండి. ప్రతి సంఘటన యానిమేషన్‌ను ప్లే చేసి ఏ నియంత్రణ విఫలమైందో మరియు దాని ప్రభావం ఏమిటో గమనించండి.',
    },
    interactionInstruction: {
      en: 'Inspect all three incidents (A, B, and C) and step through their animated event timelines.',
      te: 'మూడు సంఘటనలను (A, B, మరియు C) ఎంచుకుని, వాటి దశలవారీ యానిమేషన్లను పరిశీలించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Select and inspect Incident A, Incident B, and Incident C to see all three types of security failure.',
      te: 'ఆగి పరిశీలించండి: మూడు రకాల భద్రతా వైఫల్యాలను చూడటానికి సంఘటన A, B, మరియు C మూడింటినీ పరిశీలించండి.',
    },
  },
  'scene-3-cia-triad': {
    sceneId: 'scene-3-cia-triad',
    shortLabel: '3. Interactive CIA Triad',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 3 — The CIA Triad: Core Elements of Information Security',
      te: 'దృశ్యం 3 — CIA త్రయం: సమాచార భద్రత యొక్క మూడు స్తంభాలు',
    },
    explanation: {
      en: 'Those three incidents map directly to the foundation of all cybersecurity: Confidentiality, Integrity, and Availability—known worldwide as the CIA Triad. Security engineers balance all three properties to protect information assets.',
      te: 'మనం చూసిన ఆ మూడు సంఘటనలు సైబర్ సెక్యూరిటీ పునాది అయిన CIA త్రయానికి నేరుగా సరిపోతాయి: గోప్యత (Confidentiality), సమగ్రత (Integrity), మరియు లభ్యత (Availability). ఈ మూడింటిని సమతుల్యంగా రక్షించడమే సమాచార భద్రత.',
    },
    transcript: {
      en: 'Every cybersecurity control you will learn in CEH v13 protects at least one pillar of the CIA Triad. Click Confidentiality, Integrity, and Availability on the animated triad to inspect daily-life analogies, real organizational examples, technical controls, and how each links back to Scene 2.',
      te: 'CEH v13 లో మీరు నేర్చుకునే ప్రతి భద్రతా నియంత్రణ CIA త్రయంలోని కనీసం ఒక స్తంభాన్ని రక్షిస్తుంది. యానిమేటెడ్ త్రయంపై Confidentiality, Integrity, మరియు Availability లపై క్లిక్ చేసి రోజువారీ ఉదాహరణలు మరియు సాంకేతిక నియంత్రణలను తెలుసుకోండి.',
    },
    interactionInstruction: {
      en: 'Click all three vertices of the animated CIA Triad (Confidentiality, Integrity, Availability) to explore their controls and consequences.',
      te: 'యానిమేటెడ్ CIA త్రయంలోని మూడు కోణాలపై (గోప్యత, సమగ్రత, లభ్యత) క్లిక్ చేసి పూర్తి వివరాలను చూడండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Inspect all 3 pillars on the interactive CIA Triad visualization before continuing to classification.',
      te: 'ఆగి పరిశీలించండి: తర్వాతి అభ్యాసానికి వెళ్లే ముందు CIA త్రయంలోని 3 స్తంభాలనూ పరిశీలించండి.',
    },
  },
  'scene-4-classify': {
    sceneId: 'scene-4-classify',
    shortLabel: '4. Classify Incidents',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 4 — Classify Real-World Security Incidents',
      te: 'దృశ్యం 4 — భద్రతా సంఘటనల వర్గీకరణ అభ్యాసం',
    },
    explanation: {
      en: 'A security analyst must rapidly identify which security property is primarily affected when an incident occurs. Read each incident carefully, choose Confidentiality, Integrity, or Availability, and submit to verify your reasoning.',
      te: 'ఒక భద్రతా సంఘటన జరిగినప్పుడు ఏ భద్రతా లక్షణం ప్రధానంగా ప్రభావితమైందో విశ్లేషకుడు త్వరగా గుర్తించాలి. ప్రతి సంఘటనను చదివి గోప్యత, సమగ్రత లేదా లభ్యత ఎంచుకుని సబ్మిట్ చేయండి.',
    },
    transcript: {
      en: 'Now it is your turn to apply the CIA Triad. For each short scenario, decide whether the primary failure is Confidentiality, Integrity, or Availability. Notice we do not show the answer beforehand—think through what actually went wrong, submit, and watch the visual triad highlight the affected pillar.',
      te: 'ఇప్పుడు మీరు CIA త్రయాన్ని అన్వయించాల్సిన సమయం. ప్రతి సంఘటనలో ప్రధాన వైఫల్యం గోప్యత, సమగ్రత లేదా లభ్యతలో ఏదో ఎంచుకుని సబ్మిట్ చేయండి. తప్పుగా ఎంచుకుంటే కారణాన్ని చదివి మళ్లీ ప్రయత్నించవచ్చు.',
    },
    interactionInstruction: {
      en: 'Classify all 6 incident scenarios and submit each answer. You may retry any missed scenario.',
      te: 'మొత్తం 6 సంఘటనలను వర్గీకరించి ప్రతిదానిని సబ్మిట్ చేయండి. తప్పు జరిగిన వాటిని మళ్లీ ప్రయత్నించండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Submit your classification for all 6 incidents to unlock the hands-on Information Security Simulator.',
      te: 'ఆగి పరిశీలించండి: హ్యాండ్స్-ఆన్ సిమ్యులేటర్‌కు వెళ్లే ముందు మొత్తం 6 సంఘటనలను వర్గీకరించండి.',
    },
  },
  'scene-5-simulator': {
    sceneId: 'scene-5-simulator',
    shortLabel: '5. Security Simulator',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 5 — Interactive Information Security Simulator',
      te: 'దృశ్యం 5 — ఇంటరాక్టివ్ సమాచార భద్రతా సిమ్యులేటర్',
    },
    explanation: {
      en: 'Experience how security controls work in practice inside a safe, deterministic browser simulator. First trigger attacks with weak controls, capture a "Before" snapshot, then harden the controls, repeat the experiments, and compare the "After" state.',
      te: 'సురక్షితమైన బ్రౌజర్ సిమ్యులేటర్‌లో భద్రతా నియంత్రణలు ఎలా పనిచేస్తాయో ప్రత్యక్షంగా పరీక్షించండి. ముందుగా బలహీనమైన సెట్టింగ్‌లతో దాడులను పరీక్షించి "Before" స్నాప్‌షాట్ తీసుకోండి, తర్వాత నియంత్రణలను ప్రారంభించి మళ్లీ పరీక్షించండి.',
    },
    transcript: {
      en: 'Welcome to the Information Security Simulator. Every action here runs a deterministic model—no real server is harmed. Try all five guided experiments: cause a confidentiality leak with excessive permissions, disable integrity checks and tamper with a grade, disrupt service without redundancy or backups, then enable proper controls and verify how each attack is blocked or recovered.',
      te: 'సమాచార భద్రతా సిమ్యులేటర్‌కు స్వాగతం. ఇది సురక్షితమైన బ్రౌజర్ ఆధారిత నమూనా. 5 ప్రయోగాలను ప్రయత్నించండి: అధిక అనుమతుల వల్ల లీక్ చూడండి, సమగ్రత తనిఖీ లేకుండా రికార్డ్ మార్చండి, బ్యాకప్ లేకుండా అంతరాయం కలిగించి, తర్వాత సరైన భద్రతా నియంత్రణలను ఆన్ చేసి తేడాను గమనించండి.',
    },
    interactionInstruction: {
      en: 'Complete at least 3 of the 5 guided experiments (and compare Before vs After snapshots). Use Reset anytime to start fresh.',
      te: '5 మార్గదర్శక ప్రయోగాలలో కనీసం 3 పూర్తి చేయండి (Before vs After పోల్చండి). ఎప్పుడైనా Reset ఉపయోగించవచ్చు.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Run at least 3 simulator experiments and observe the deterministic event log before moving to Troubleshooting.',
      te: 'ఆగి పరిశీలించండి: ట్రబుల్‌షూటింగ్‌కు వెళ్లే ముందు కనీసం 3 సిమ్యులేటర్ ప్రయోగాలను పూర్తి చేసి ఈవెంట్ లాగ్‌ను గమనించండి.',
    },
  },
  'scene-6-troubleshoot': {
    sceneId: 'scene-6-troubleshoot',
    shortLabel: '6. Troubleshooting',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 6 — Real-World Misconfiguration Troubleshooting',
      te: 'దృశ్యం 6 — భద్రతా తప్పుల నిర్ధారణ మరియు పరిష్కారం',
    },
    explanation: {
      en: 'In real security operations, breaches often begin with everyday misconfigurations—excessive permissions, missing checksums, untested backups, or single-server bottlenecks. Investigate each alert, choose the right corrective control, and verify system recovery.',
      te: 'నిజమైన సంస్థలలో చాలా భద్రతా లోపాలు సాధారణ కాన్ఫిగరేషన్ తప్పుల వల్లే జరుగుతాయి—అధిక అనుమతులు, చెక్‌సమ్ లేకపోవడం, పరీక్షించని బ్యాకప్‌లు. ప్రతి లోపాన్ని పరిశీలించి సరైన పరిష్కారాన్ని ఎంచుకోండి.',
    },
    transcript: {
      en: 'Let us step into the shoes of a junior security analyst handling five misconfiguration tickets. Inspect the configuration evidence, select the corrective action, and test the outcome. If you get stuck, adaptive assistance will guide you step-by-step with a contextual hint, a visual chain diagram, and instructor walkthrough notes.',
      te: 'ఇప్పుడు ఒక జూనియర్ సెక్యూరిటీ విశ్లేషకుడిలా 5 కాన్ఫిగరేషన్ సమస్యలను పరిష్కరించండి. తప్పు జరిగితే మొదటి ప్రయత్నంలో హింట్, తర్వాత విజువల్ వివరణ మరియు బోధకుడి మార్గదర్శకత్వం లభిస్తాయి.',
    },
    interactionInstruction: {
      en: 'Investigate and resolve at least 3 of the 5 misconfiguration challenges. Adaptive hints unlock automatically if an attempt fails.',
      te: '5 ట్రబుల్‌షూటింగ్ సవాళ్లలో కనీసం 3 పరిష్కరించండి. తప్పు ప్రయత్నాల తర్వాత అడాప్టివ్ సహాయం అందుబాటులోకి వస్తుంది.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Resolve at least 3 troubleshooting challenges to prove you can fix real CIA misconfigurations.',
      te: 'ఆగి పరిశీలించండి: CIA తప్పులను సరిదిద్దగలరని నిరూపించడానికి కనీసం 3 సవాళ్లను పరిష్కరించండి.',
    },
  },
  'scene-7-interview': {
    sceneId: 'scene-7-interview',
    shortLabel: '7. Interview Prep',
    truthLevel: 'Conceptual',
    title: {
      en: 'Scene 7 — Industry Interview Preparation (Beginner to Scenario)',
      te: 'దృశ్యం 7 — ఇంటర్వ్యూ సన్నద్ధత (ప్రాథమిక నుండి సన్నివేశ ఆధారిత వరకు)',
    },
    explanation: {
      en: 'Understanding a concept is half the journey—explaining it clearly and practically in an interview gets you hired. Practice answering Beginner, Intermediate, and Scenario-based questions before revealing the model answer, industry relevance, common mistakes, and follow-up probes.',
      te: 'కాన్సెప్ట్ అర్థం చేసుకోవడం సగం ప్రయాణం మాత్రమే—ఇంటర్వ్యూలో స్పష్టంగా వివరించడం ఉద్యోగాన్ని తెస్తుంది. ప్రాథమిక, మధ్యస్థ, మరియు సన్నివేశ ఆధారిత ప్రశ్నలను ముందుగా మీరే ఆలోచించి, ఆపై ఆదర్శ సమాధానాన్ని పరిశీలించండి.',
    },
    transcript: {
      en: 'Hiring managers love asking CIA Triad questions in SOC Analyst and Ethical Hacker interviews because they test clear thinking under pressure. Think through your own answer first, then open the model response, pay close attention to Common Mistakes, and practice the Follow-up Question.',
      te: 'SOC అనలిస్ట్ మరియు ఎథికల్ హ్యాకర్ ఇంటర్వ్యూలలో CIA త్రయంపై తప్పకుండా ప్రశ్నలు అడుగుతారు. ముందు మీ సమాధానాన్ని ఆలోచించి, తర్వాత ఆదర్శ సమాధానం, సాధారణ తప్పులు మరియు ఫాలో-అప్ ప్రశ్నలను సాధన చేయండి.',
    },
    interactionInstruction: {
      en: 'Explore Beginner, Intermediate, and Scenario-based interview questions and mark at least 3 questions as practiced.',
      te: 'ప్రాథమిక, మధ్యస్థ మరియు సన్నివేశ ఆధారిత ఇంటర్వ్యూ ప్రశ్నలను పరిశీలించి కనీసం 3 ప్రశ్నలను ప్రాక్టీస్ చేసినట్లు మార్క్ చేయండి.',
    },
    guidedPausePrompt: {
      en: 'Pause & Interact: Review and mark at least 3 interview questions as practiced before taking the final Knowledge Assessment.',
      te: 'ఆగి పరిశీలించండి: ఫైనల్ అసెస్‌మెంట్‌కు వెళ్లే ముందు కనీసం 3 ఇంటర్వ్యూ ప్రశ్నలను సాధన చేయండి.',
    },
  },
  'scene-8-assessment': {
    sceneId: 'scene-8-assessment',
    shortLabel: '8. Assessment',
    truthLevel: 'Simulated',
    title: {
      en: 'Scene 8 — Knowledge Validation & Lesson Completion',
      te: 'దృశ్యం 8 — జ్ఞాన మూల్యాంకనం మరియు పాఠం పూర్తి నిర్ధారణ',
    },
    explanation: {
      en: 'Validate your mastery across multiple-choice, scenario-based, incident classification, and decision-making questions. Score at least 80% (default pass mark) alongside your interactive activities to officially complete this pilot lesson.',
      te: 'బహుళ-ఎంపిక, సన్నివేశ ఆధారిత, సంఘటన వర్గీకరణ మరియు నిర్ణయ ప్రశ్నలతో మీ అవగాహనను పరీక్షించుకోండి. పాఠం పూర్తిగా గుర్తించబడటానికి కనీసం 80% స్కోరు సాధించండి.',
    },
    transcript: {
      en: 'You have reached the final validation stage. Answer all questions thoughtfully and click Submit Assessment. You will see detailed explanations, topic-level mastery bars, and targeted revision recommendations for anything you missed. You can retry anytime until you reach the pass mark.',
      te: 'మీరు చివరి మూల్యాంకన దశకు చేరుకున్నారు. అన్ని ప్రశ్నలకు సమాధానమిచ్చి సబ్మిట్ చేయండి. ప్రతి ప్రశ్నకు వివరణ మరియు పునశ్చరణ సూచనలు కనిపిస్తాయి. ఉత్తీర్ణత మార్కు వచ్చేవరకు మళ్లీ ప్రయత్నించవచ్చు.',
    },
    interactionInstruction: {
      en: 'Answer all assessment questions and achieve the required pass mark (default 80%) to earn verified lesson completion.',
      te: 'అన్ని ప్రశ్నలకు సమాధానమిచ్చి నిర్దేశించిన ఉత్తీర్ణత మార్కు (80%) సాధించండి.',
    },
    guidedPausePrompt: {
      en: 'Final Milestone: Submit the assessment and review your Student Learning Summary below.',
      te: 'చివరి మైలురాయి: అసెస్‌మెంట్ సబ్మిట్ చేసి మీ లెర్నింగ్ సమ్మరీని పరిశీలించండి.',
    },
  },
};

export const ORG_SCENARIO_PRESETS: Record<Exclude<OrgScenarioPresetId, 'custom'>, OrgScenarioConfig> = {
  university: {
    id: 'university',
    name: 'Horizon University',
    tagline: {
      en: 'Default Classroom Scenario — Campus Academic & Examination Ecosystem',
      te: 'డిఫాల్ట్ ఉదాహరణ — విశ్వవిద్యాలయ విద్యా మరియు పరీక్షా వ్యవస్థ',
    },
    introStory: {
      en: 'Horizon University serves 14,000 students and 600 faculty members. Every day, students log in to view grades and submit exams, faculty update attendance and marks, and administrators manage fees and transcripts across connected web portals and databases.',
      te: 'హొరైజన్ విశ్వవిద్యాలయంలో 14,000 మంది విద్యార్థులు మరియు 600 మంది అధ్యాపకులు ఉన్నారు. ప్రతిరోజూ విద్యార్థులు ఫలితాలు చూసుకోవడానికి, పరీక్షలు రాయడానికి పోర్టల్‌లో లాగిన్ అవుతారు. ఈ మొత్తం వ్యవస్థ సురక్షితంగా పనిచేయాలి.',
    },
    usersLabel: 'Students, Faculty & Registrar Staff',
    recordsLabel: 'Student Grades, Transcripts & Personal IDs',
    appLabel: 'Campus Academic Portal & Exam App',
    criticalServiceLabel: 'Online Examination & Course Registration',
    nodes: [
      {
        id: 'users',
        label: 'Users & Staff',
        roleLabel: 'Students, Faculty, Registrar',
        x: 95,
        y: 95,
        category: 'users',
        assetExample: {
          en: '14,000 students, 600 professors, and exam administrators using laptops and mobile phones.',
          te: '14,000 విద్యార్థులు, 600 అధ్యాపకులు మరియు పరీక్షా సిబ్బంది.',
        },
        whySecurityMatters: {
          en: 'Each person must only see and change what matches their role—a student should view their own grades, never edit someone else’s marks.',
          te: 'ప్రతి వ్యక్తి తమ పాత్రకు తగిన సమాచారాన్ని మాత్రమే చూడాలి—విద్యార్థి తన మార్కులను మాత్రమే చూడాలి, ఇతరులవి మార్చకూడదు.',
        },
        ciaRelevance: ['confidentiality', 'integrity'],
      },
      {
        id: 'access',
        label: 'Login & Access Permissions',
        roleLabel: 'SSO, Passwords, MFA, RBAC',
        x: 270,
        y: 95,
        category: 'access',
        assetExample: {
          en: 'Campus Single Sign-On gateway checking identity and role (Student vs Faculty vs Admin).',
          te: 'క్యాంపస్ లాగిన్ గేట్‌వే (విద్యార్థి vs అధ్యాపకుడు vs అడ్మిన్ అనుమతులు).',
        },
        whySecurityMatters: {
          en: 'Acts as the digital security guard. Weak passwords or overly broad permissions allow unauthorized outsiders or curious students inside restricted areas.',
          te: 'ఇది డిజిటల్ సెక్యూరిటీ గార్డ్ లాంటిది. బలహీనమైన పాస్‌వర్డ్‌లు లేదా అధిక అనుమతులు అనధికార ప్రవేశానికి దారితీస్తాయి.',
        },
        ciaRelevance: ['confidentiality', 'integrity'],
      },
      {
        id: 'apps',
        label: 'Applications & Databases',
        roleLabel: 'Academic ERP & Grade DB',
        x: 470,
        y: 95,
        category: 'apps',
        assetExample: {
          en: 'Campus Portal web server connected to the central Examination & Grade SQL Database.',
          te: 'క్యాంపస్ పోర్టల్ వెబ్ అప్లికేషన్ మరియు పరీక్షా మార్కుల డేటాబేస్.',
        },
        whySecurityMatters: {
          en: 'Stores and processes every grade, scholarship, and degree record. Must stay protected against unauthorized reads, silent tampering, and crashes.',
          te: 'ప్రతి మార్కు, స్కాలర్‌షిప్ మరియు డిగ్రీ రికార్డును నిల్వ చేస్తుంది. లీక్‌లు, మార్పులు మరియు క్రాష్‌ల నుండి రక్షణ అవసరం.',
        },
        ciaRelevance: ['confidentiality', 'integrity', 'availability'],
      },
      {
        id: 'records',
        label: 'Student Records',
        roleLabel: 'Grades, Aadhaar/ID, Fees',
        x: 665,
        y: 95,
        category: 'records',
        assetExample: {
          en: 'Private student phone numbers, medical exemptions, exam answer scripts, and semester CGPA.',
          te: 'విద్యార్థుల వ్యక్తిగత వివరాలు, ఫీజు రసీదులు, పరీక్షా మార్కులు మరియు CGPA.',
        },
        whySecurityMatters: {
          en: 'This is the crown-jewel information asset. Leaking it harms student privacy; altering it ruins academic trust.',
          te: 'ఇదే అత్యంత విలువైన సమాచార ఆస్తి. ఇది లీక్ అయితే గోప్యత పోతుంది; మారిపోతే విశ్వసనీయత దెబ్బతింటుంది.',
        },
        ciaRelevance: ['confidentiality', 'integrity'],
      },
      {
        id: 'infra',
        label: 'Network & Server Infra',
        roleLabel: 'Campus Wi-Fi, Routers, Cloud',
        x: 195,
        y: 245,
        category: 'infra',
        assetExample: {
          en: 'Campus fiber backbone, firewalls, load balancers, and cloud servers hosting portals.',
          te: 'క్యాంపస్ నెట్‌వర్క్, ఫైర్‌వాల్స్, లోడ్ బ్యాలెన్సర్లు మరియు సర్వర్లు.',
        },
        whySecurityMatters: {
          en: 'Carries every login and exam submission. If overloaded or unencrypted, traffic can be eavesdropped or cut off.',
          te: 'ప్రతి లాగిన్ మరియు పరీక్షా సమర్పణ దీని ద్వారా వెళ్తుంది. ఓవర్‌లోడ్ అయితే సేవ ఆగిపోతుంది.',
        },
        ciaRelevance: ['confidentiality', 'availability'],
      },
      {
        id: 'services',
        label: 'Critical Services',
        roleLabel: 'Exam Portal & Enrollment',
        x: 430,
        y: 245,
        category: 'services',
        assetExample: {
          en: 'Final semester online exam portal and fee payment window during deadline week.',
          te: 'ఫైనల్ సెమిస్టర్ ఆన్‌లైన్ పరీక్షా పోర్టల్ మరియు రిజిస్ట్రేషన్ సేవ.',
        },
        whySecurityMatters: {
          en: 'If the exam portal goes down on exam morning, thousands of students cannot take their exam—even if no data was stolen.',
          te: 'పరీక్ష ఉదయం పోర్టల్ పనిచేయకపోతే, డేటా దొంగిలించబడకపోయినా వేలాది విద్యార్థులు ఇబ్బంది పడతారు.',
        },
        ciaRelevance: ['availability'],
      },
      {
        id: 'controls',
        label: 'Security Controls',
        roleLabel: 'Encryption, Audit Logs, Backups',
        x: 645,
        y: 245,
        category: 'controls',
        assetExample: {
          en: 'Role-Based Access Control (RBAC), TLS/AES encryption, SHA-256 checksums, DDoS protection, and daily offline backups.',
          te: 'RBAC, ఎన్‌క్రిప్షన్, చెక్‌సమ్ తనిఖీలు, DDoS రక్షణ మరియు రోజువారీ బ్యాకప్‌లు.',
        },
        whySecurityMatters: {
          en: 'Layered safeguards that enforce privacy, verify authenticity, detect tampering, and restore operations rapidly.',
          te: 'గోప్యతను కాపాడి, తప్పులను గుర్తించి, సమస్య వస్తే త్వరగా పునరుద్ధరించే రక్షణ పొరలు.',
        },
        ciaRelevance: ['confidentiality', 'integrity', 'availability'],
      },
    ],
    incidents: {
      confidentiality: {
        id: 'univ-inc-a',
        code: 'A',
        pillar: 'confidentiality',
        title: 'Incident A — Student Personal & Scholarship Records Leaked',
        headline: {
          en: 'An unauthorized guest account downloads 3,400 private student records from a misconfigured portal folder.',
          te: 'అనధికార గెస్ట్ ఖాతా ద్వారా 3,400 మంది విద్యార్థుల వ్యక్తిగత వివరాలు డౌన్‌లోడ్ చేయబడి బహిర్గతమయ్యాయి.',
        },
        impactSummary: {
          en: 'Student phone numbers, addresses, and financial aid data are exposed publicly—a classic Confidentiality failure.',
          te: 'విద్యార్థుల ఫోన్ నంబర్లు, చిరునామాలు మరియు ఆర్థిక సహాయ వివరాలు బహిరంగమయ్యాయి—ఇది గోప్యత (Confidentiality) వైఫల్యం.',
        },
        stages: [
          {
            id: 'a1',
            stepNumber: 1,
            title: 'Unauthorized User',
            actor: 'External Guest / Curious Outsider',
            systemState: 'normal',
            summary: {
              en: 'An outsider with a temporary guest portal login browses campus web links without authorization to view student files.',
              te: 'తాత్కాలిక గెస్ట్ లాగిన్ ఉన్న బయటి వ్యక్తి విద్యార్థుల ఫైళ్లను చూసే అనుమతి లేకుండా పోర్టల్ లింక్‌లను పరిశీలిస్తాడు.',
            },
            technicalDetail: 'Session: guest_temp_09 (Role: Guest, Privilege Level: Low)',
          },
          {
            id: 'a2',
            stepNumber: 2,
            title: 'Access Attempt',
            actor: 'HTTP GET /exports/student-records-2026.csv',
            systemState: 'warning',
            summary: {
              en: 'The user discovers a direct export link and sends a request to download the registrar’s student directory.',
              te: 'అతడు డైరెక్ట్ ఎక్స్‌పోర్ట్ లింక్ కనుగొని విద్యార్థుల డైరెక్టరీ డౌన్‌లోడ్ అభ్యర్థన పంపుతాడు.',
            },
            technicalDetail: 'GET /exports/student-records-2026.csv | Cookie: role=guest',
          },
          {
            id: 'a3',
            stepNumber: 3,
            title: 'Protected Information',
            actor: 'Registrar Student Records Store',
            systemState: 'warning',
            summary: {
              en: 'The file contains confidential student IDs, home addresses, parent phone numbers, and scholarship bank details.',
              te: 'ఆ ఫైల్‌లో రహస్యమైన విద్యార్థి IDలు, చిరునామాలు, ఫోన్ నంబర్లు మరియు స్కాలర్‌షిప్ వివరాలు ఉన్నాయి.',
            },
            technicalDetail: 'Classification: CONFIDENTIAL PII (3,412 rows, plaintext CSV)',
          },
          {
            id: 'a4',
            stepNumber: 4,
            title: 'Access-Control Failure',
            actor: 'Misconfigured Permission Rule',
            systemState: 'breach',
            summary: {
              en: 'Because the folder permission was left set to "Any Authenticated User" instead of "Registrar Only", the server approves the request!',
              te: 'ఫోల్డర్ అనుమతిని "రిజిస్ట్రార్ మాత్రమే" బదులుగా "ఏ లాగిన్ యూజర్ అయినా" అని ఉంచడం వల్ల సర్వర్ అనుమతిస్తుంది!',
            },
            technicalDetail: 'ACL Check: allow_all_logged_in = TRUE -> HTTP 200 OK (Should be 403 Forbidden)',
          },
          {
            id: 'a5',
            stepNumber: 5,
            title: 'Disclosure Event',
            actor: 'Unauthorized Download & Sharing',
            systemState: 'breach',
            summary: {
              en: 'All 3,412 private student records are downloaded in seconds and shared in an online messaging group.',
              te: 'సెకన్లలో 3,412 మంది విద్యార్థుల వ్యక్తిగత రికార్డులు డౌన్‌లోడ్ అయి బయట గ్రూపుల్లో షేర్ చేయబడతాయి.',
            },
            technicalDetail: 'Data Exfiltration: 4.2 MB transferred to unauthorized IP',
          },
          {
            id: 'a6',
            stepNumber: 6,
            title: 'Resulting Impact',
            actor: 'Privacy Breach & Legal Exposure',
            systemState: 'detect',
            summary: {
              en: 'Students face phishing scams, parents lose trust in Horizon University, and regulators open a privacy investigation. Confidentiality has been breached.',
              te: 'విద్యార్థులకు స్కామ్ కాల్స్ వస్తాయి, విశ్వవిద్యాలయంపై నమ్మకం తగ్గుతుంది, చట్టపరమైన విచారణ ఎదురవుతుంది.',
            },
            technicalDetail: 'CIA Impact: CONFIDENTIALITY COMPROMISED (Data untouched & online, but secret exposed)',
          },
        ],
      },
      integrity: {
        id: 'univ-inc-b',
        code: 'B',
        pillar: 'integrity',
        title: 'Incident B — Examination Grade Silently Altered',
        headline: {
          en: 'An unauthorized modification changes a failing semester exam score (41/100) into a distinction (94/100).',
          te: 'అనధికార మార్పు ద్వారా ఫెయిల్ అయిన పరీక్ష మార్కులు (41/100) డిస్టింక్షన్ (94/100) గా మార్చబడ్డాయి.',
        },
        impactSummary: {
          en: 'Official academic records can no longer be trusted as accurate or authentic—a textbook Integrity failure.',
          te: 'అధికారిక పరీక్షా రికార్డుల ఖచ్చితత్వంపై నమ్మకం పోతుంది—ఇది సమగ్రత (Integrity) వైఫల్యం.',
        },
        stages: [
          {
            id: 'b1',
            stepNumber: 1,
            title: 'Original Record',
            actor: 'Verified Exam Gradebook',
            systemState: 'normal',
            summary: {
              en: 'Professor Rao submits verified marks for Student #CS-2041: 41/100 (Grade: F).',
              te: 'ప్రొఫెసర్ రావు విద్యార్థి #CS-2041 కోసం 41/100 (గ్రేడ్: F) మార్కులను నమోదు చేశారు.',
            },
            technicalDetail: 'Record CS-2041 | Score: 41 | Signed Hash: 8a9f...c31e',
            visualDataBefore: 'Student: CS-2041 | Exam: CS301 | Marks: 41/100 | Status: FAIL',
          },
          {
            id: 'b2',
            stepNumber: 2,
            title: 'Unauthorized Modification',
            actor: 'Compromised Staff Session',
            systemState: 'warning',
            summary: {
              en: 'Using an unattended logged-in terminal with no change-approval check, an unauthorized actor sends an UPDATE query to the database.',
              te: 'లాక్ చేయని కంప్యూటర్ ద్వారా ఎటువంటి అప్రూవల్ లేకుండా డేటాబేస్‌లో UPDATE క్వెరీ నడుపుతారు.',
            },
            technicalDetail: 'SQL: UPDATE grades SET score=94, grade="A+" WHERE id="CS-2041";',
          },
          {
            id: 'b3',
            stepNumber: 3,
            title: 'Changed Record',
            actor: 'Tampered Gradebook Row',
            systemState: 'breach',
            summary: {
              en: 'The record now shows 94/100 (A+). Because integrity signing was turned off, the portal displays the fake score as if it were official!',
              te: 'ఇప్పుడు రికార్డు 94/100 (A+) అని చూపిస్తుంది. సమగ్రత తనిఖీ ఆఫ్‌లో ఉండటం వల్ల పోర్టల్ నకిలీ మార్కులను నిజమైనవిగా చూపిస్తుంది.',
            },
            technicalDetail: 'Record CS-2041 | Score: 94 (MODIFIED) | Stored Hash: MISMATCH (unchecked)',
            visualDataBefore: 'Marks: 41/100 (FAIL)',
            visualDataAfter: 'Marks: 94/100 (A+ DISTINCTION — TAMPERED!)',
          },
          {
            id: 'b4',
            stepNumber: 4,
            title: 'Integrity Verification',
            actor: 'Weekly Registrar Checksum Audit',
            systemState: 'detect',
            summary: {
              en: 'Days later, a manual audit compares paper answer scripts against database hashes and spots the hash mismatch.',
              te: 'కొన్ని రోజుల తర్వాత ఆడిట్‌లో పేపర్ మార్కులకు మరియు డేటాబేస్ హాష్‌కు తేడా ఉన్నట్లు బయటపడుతుంది.',
            },
            technicalDetail: 'SHA-256 Audit Alert: Expected 8a9f...c31e, Computed 4d2b...77a0 -> TAMPER DETECTED',
          },
          {
            id: 'b5',
            stepNumber: 5,
            title: 'Detection & Consequences',
            actor: 'Exam Results Frozen & Re-Audited',
            systemState: 'recover',
            summary: {
              en: 'All 14,000 transcripts must be audited, graduation certificates are delayed, and academic credibility suffers. Integrity was violated.',
              te: 'మొత్తం 14,000 రికార్డులను మళ్లీ తనిఖీ చేయాల్సి వస్తుంది, డిగ్రీలు ఆలస్యమవుతాయి. సమగ్రత దెబ్బతింది.',
            },
            technicalDetail: 'CIA Impact: INTEGRITY COMPROMISED (Unauthorized alteration destroyed data trustworthiness)',
          },
        ],
      },
      availability: {
        id: 'univ-inc-c',
        code: 'C',
        pillar: 'availability',
        title: 'Incident C — Online Examination Portal Crashes on Exam Morning',
        headline: {
          en: 'A traffic flood overwhelms the single exam server right at 9:00 AM when 4,000 students log in for finals.',
          te: 'ఉదయం 9:00 గంటలకు 4,000 మంది విద్యార్థులు ఫైనల్ పరీక్షకు లాగిన్ అయ్యే సమయానికి ట్రాఫిక్ దాడితో సర్వర్ క్రాష్ అయింది.',
        },
        impactSummary: {
          en: 'No records were leaked or edited, yet authorized students cannot access their exam—a clear Availability failure.',
          te: 'ఏ డేటా దొంగిలించబడలేదు లేదా మారలేదు, కానీ అర్హత గల విద్యార్థులు పరీక్ష రాయలేకపోయారు—ఇది లభ్యత (Availability) వైఫల్యం.',
        },
        stages: [
          {
            id: 'c1',
            stepNumber: 1,
            title: 'Normal Service State',
            actor: 'Campus Exam Portal (Online)',
            systemState: 'normal',
            summary: {
              en: 'At 8:45 AM, the exam portal is healthy at 22% CPU load with 99.98% uptime.',
              te: 'ఉదయం 8:45 కు పరీక్షా పోర్టల్ 22% CPU లోడ్‌తో సాధారణంగా పనిచేస్తోంది.',
            },
            technicalDetail: 'Status: 200 OK | Latency: 48 ms | Active Sessions: 420',
          },
          {
            id: 'c2',
            stepNumber: 2,
            title: 'Disruption Event',
            actor: 'Flood of Fake Requests (DoS) + Single Server',
            systemState: 'breach',
            summary: {
              en: 'At 9:00 AM, a flood of automated requests hits the unprotected single server. CPU spikes to 100% and connections time out.',
              te: 'ఉదయం 9:00 కు ఆటోమేటెడ్ ట్రాఫిక్ దాడితో ఒకే సర్వర్ 100% CPU కు చేరి క్రాష్ అవుతుంది.',
            },
            technicalDetail: 'Status: 503 Service Unavailable | Incoming: 48,000 req/sec | Rate Limiting: OFF',
          },
          {
            id: 'c3',
            stepNumber: 3,
            title: 'User Impact',
            actor: '4,000 Authorized Students Locked Out',
            systemState: 'breach',
            summary: {
              en: 'Legitimate students see blank error screens. The semester examination has to be postponed across 12 departments.',
              te: 'అర్హత గల విద్యార్థులకు ఎర్రర్ స్క్రీన్ కనిపిస్తుంది. 12 విభాగాల పరీక్షలను వాయిదా వేయాల్సి వస్తుంది.',
            },
            technicalDetail: 'Downtime: 112 minutes | Affected Authorized Users: 4,000 students',
          },
          {
            id: 'c4',
            stepNumber: 4,
            title: 'Recovery Process',
            actor: 'IT Ops Traffic Filtering & Failover',
            systemState: 'detect',
            summary: {
              en: 'Engineers enable rate limiting, block malicious traffic sources, and spin up redundant backup application servers.',
              te: 'ఇంజనీర్లు రేట్ లిమిటింగ్ ఆన్ చేసి, హానికర ట్రాఫిక్‌ను ఆపి, అదనపు బ్యాకప్ సర్వర్లను ప్రారంభిస్తారు.',
            },
            technicalDetail: 'Mitigation: WAF Rate Limit ON + Auto-Scaled Standby Node Activated',
          },
          {
            id: 'c5',
            stepNumber: 5,
            title: 'Restoration of Service',
            actor: 'Exam Portal Back Online',
            systemState: 'recover',
            summary: {
              en: 'Service returns to normal latency and students resume exams—proving why Availability controls must exist BEFORE peak events.',
              te: 'సేవ తిరిగి సాధారణ స్థితికి వస్తుంది. కీలక సమయాలకు ముందే లభ్యత నియంత్రణలు ఉండాలని ఇది నిరూపిస్తుంది.',
            },
            technicalDetail: 'CIA Impact: AVAILABILITY RESTORED (Lesson: Redundancy + Rate Limiting prevent outages)',
          },
        ],
      },
    },
    triadExamples: {
      confidentiality: {
        en: 'Only the student, their advisor, and the registrar can view private scholarship and health accommodation records—never guests or classmates.',
        te: 'విద్యార్థి, వారి అడ్వైజర్ మరియు రిజిస్ట్రార్ మాత్రమే వ్యక్తిగత స్కాలర్‌షిప్ మరియు రికార్డులను చూడగలరు.',
      },
      integrity: {
        en: 'Exam scores entered by faculty are cryptographically signed and audited so nobody can secretly alter a 41 into a 94.',
        te: 'అధ్యాపకులు నమోదు చేసిన పరీక్ష మార్కులు హాష్ మరియు ఆడిట్ లాగ్స్ ద్వారా రక్షించబడి, రహస్య మార్పులు జరగకుండా నిరోధిస్తాయి.',
      },
      availability: {
        en: 'The online exam portal stays fast and reachable during 9:00 AM final exams using load balancers, rate limits, and tested backups.',
        te: 'ఫైనల్ పరీక్షల సమయంలో లోడ్ బ్యాలెన్సర్లు మరియు బ్యాకప్‌ల సహాయంతో పరీక్ష పోర్టల్ నిరంతరంగా అందుబాటులో ఉంటుంది.',
      },
    },
  },
  hospital: {
    id: 'hospital',
    name: 'Arogya General Hospital',
    tagline: {
      en: 'Healthcare Scenario — Patient EHR, Prescriptions & Emergency Care',
      te: 'ఆసుపత్రి ఉదాహరణ — రోగుల రికార్డులు, మందుల చీటీలు మరియు అత్యవసర సేవలు',
    },
    introStory: {
      en: 'Arogya General Hospital treats 900 patients daily. Doctors check lab reports and allergy histories, nurses administer digital prescriptions, and emergency rooms depend on instant 24/7 access to electronic health records (EHR).',
      te: 'ఆరోగ్య జనరల్ ఆసుపత్రిలో ప్రతిరోజూ 900 మంది రోగులకు చికిత్స అందిస్తారు. వైద్యులు ల్యాబ్ రిపోర్టులు చూస్తారు, నర్సులు డిజిటల్ ప్రిస్క్రిప్షన్లు పాటిస్తారు. అత్యవసర విభాగానికి 24/7 వ్యవస్థ పనిచేయడం ప్రాణాధారం.',
    },
    usersLabel: 'Doctors, Nurses, Pharmacists & Patients',
    recordsLabel: 'Electronic Health Records (EHR) & Lab Results',
    appLabel: 'Clinical EHR Portal & Pharmacy System',
    criticalServiceLabel: 'Emergency Room Triage & ICU Monitoring',
    nodes: [
      {
        id: 'users',
        label: 'Clinical Staff & Patients',
        roleLabel: 'Doctors, Nurses, Lab Techs',
        x: 95,
        y: 95,
        category: 'users',
        assetExample: {
          en: 'Physicians, ICU nurses, billing clerks, and patients accessing health portals.',
          te: 'వైద్యులు, ICU నర్సులు, బిల్లింగ్ సిబ్బంది మరియు రోగులు.',
        },
        whySecurityMatters: {
          en: 'A billing clerk should never read psychiatric notes, and an unauthorized user must never alter medication dosages.',
          te: 'బిల్లింగ్ సిబ్బంది రహస్య వైద్య నివేదికలను చూడకూడదు, అనధికార వ్యక్తులు మందుల మోతాదును మార్చకూడదు.',
        },
        ciaRelevance: ['confidentiality', 'integrity'],
      },
      {
        id: 'access',
        label: 'Login & Access Permissions',
        roleLabel: 'Badge + MFA + Clinical RBAC',
        x: 270,
        y: 95,
        category: 'access',
        assetExample: {
          en: 'Smartcard tap + PIN login separating ER Doctors, Receptionists, and Pharmacy.',
          te: 'స్మార్ట్‌కార్డ్ + పిన్ లాగిన్ (వైద్యులు, రిసెప్షన్, ఫార్మసీ అనుమతులు).',
        },
        whySecurityMatters: {
          en: 'Stops unauthorized snooping into celebrity or neighbor medical charts.',
          te: 'రోగుల వ్యక్తిగత వైద్య సమాచారాన్ని ఇతరులు చూడకుండా అడ్డుకుంటుంది.',
        },
        ciaRelevance: ['confidentiality', 'integrity'],
      },
      {
        id: 'apps',
        label: 'EHR Apps & Databases',
        roleLabel: 'Patient Chart & Pharmacy DB',
        x: 470,
        y: 95,
        category: 'apps',
        assetExample: {
          en: 'Electronic Health Record server storing diagnoses, blood types, and drug allergies.',
          te: 'రోగ నిర్ధారణ, బ్లడ్ గ్రూప్ మరియు అలెర్జీ వివరాలు ఉండే EHR డేటాబేస్.',
        },
        whySecurityMatters: {
          en: 'Life-safety depends on accurate blood type and allergy data being available immediately.',
          te: 'బ్లడ్ గ్రూప్ మరియు అలెర్జీ వివరాలు ఖచ్చితంగా మరియు తక్షణమే అందుబాటులో ఉండటం ప్రాణరక్షణకు కీలకం.',
        },
        ciaRelevance: ['confidentiality', 'integrity', 'availability'],
      },
      {
        id: 'records',
        label: 'Patient Health Records',
        roleLabel: 'Diagnoses, Allergies, Prescriptions',
        x: 665,
        y: 95,
        category: 'records',
        assetExample: {
          en: 'Sensitive medical history, lab imaging, and active medication orders.',
          te: 'సున్నితమైన వైద్య చరిత్ర, ల్యాబ్ నివేదికలు మరియు మందుల ఆర్డర్లు.',
        },
        whySecurityMatters: {
          en: 'Protected by strict privacy regulations (like HIPAA); tampering can directly endanger human lives.',
          te: 'కఠినమైన గోప్యతా చట్టాల రక్షణలో ఉంటాయి; మార్పు జరిగితే ప్రాణాపాయం కలగవచ్చు.',
        },
        ciaRelevance: ['confidentiality', 'integrity'],
      },
      {
        id: 'infra',
        label: 'Hospital Network & Servers',
        roleLabel: 'Clinical LAN, Isolated Medical IoT',
        x: 195,
        y: 245,
        category: 'infra',
        assetExample: {
          en: 'Segmented hospital network separating guest Wi-Fi from ICU monitors and EHR servers.',
          te: 'గెస్ట్ Wi-Fi ని ICU మానిటర్లు మరియు EHR సర్వర్ల నుండి వేరు చేసే నెట్‌వర్క్.',
        },
        whySecurityMatters: {
          en: 'Prevents ransomware from spreading across critical care equipment.',
          te: 'రాన్సమ్‌వేర్ అత్యవసర వైద్య పరికరాలకు వ్యాపించకుండా నిరోధిస్తుంది.',
        },
        ciaRelevance: ['confidentiality', 'availability'],
      },
      {
        id: 'services',
        label: 'Critical Care Services',
        roleLabel: 'ER Triage & Lab Dispatch',
        x: 430,
        y: 245,
        category: 'services',
        assetExample: {
          en: '24/7 Emergency Room intake, surgical scheduling, and automated pharmacy dispensing.',
          te: '24/7 అత్యవసర విభాగం మరియు ఫార్మసీ సేవలు.',
        },
        whySecurityMatters: {
          en: 'Even 30 minutes of EHR downtime forces ambulances to divert to other hospitals.',
          te: '30 నిమిషాల అంతరాయం కలిగినా అత్యవసర రోగులకు చికిత్స ఆలస్యమవుతుంది.',
        },
        ciaRelevance: ['availability'],
      },
      {
        id: 'controls',
        label: 'Security Controls',
        roleLabel: 'Encryption, Audit Trail, Immutable Backups',
        x: 645,
        y: 245,
        category: 'controls',
        assetExample: {
          en: 'Encrypted EHR storage, prescription digital signatures, and offline immutable backups.',
          te: 'ఎన్‌క్రిప్ట్ చేసిన EHR నిల్వ, డిజిటల్ సంతకాలు మరియు ఆఫ్‌లైన్ బ్యాకప్‌లు.',
        },
        whySecurityMatters: {
          en: 'Safeguards patient privacy, ensures prescription accuracy, and guarantees rapid failover.',
          te: 'రోగుల గోప్యత, మందుల ఖచ్చితత్వం మరియు నిరంతర సేవను నిర్ధారిస్తుంది.',
        },
        ciaRelevance: ['confidentiality', 'integrity', 'availability'],
      },
    ],
    incidents: {
      confidentiality: {
        id: 'hosp-inc-a',
        code: 'A',
        pillar: 'confidentiality',
        title: 'Incident A — Patient Medical Charts Exposed',
        headline: {
          en: 'A receptionist account with excessive permissions exports 1,800 private patient diagnosis records.',
          te: 'అధిక అనుమతులు ఉన్న రిసెప్షన్ ఖాతా ద్వారా 1,800 మంది రోగుల వైద్య నివేదికలు లీక్ అయ్యాయి.',
        },
        impactSummary: {
          en: 'Private medical diagnoses are disclosed to unauthorized outsiders—a severe Confidentiality breach.',
          te: 'రోగుల వ్యక్తిగత వైద్య వివరాలు బయటకు పొక్కాయి—ఇది తీవ్రమైన గోప్యత వైఫల్యం.',
        },
        stages: [
          { id: 'ha1', stepNumber: 1, title: 'Unauthorized User', actor: 'External Attacker using Stolen Front-Desk Login', systemState: 'normal', summary: { en: 'An attacker phishes a front-desk receptionist password that has no MFA.', te: 'MFA లేని రిసెప్షన్ పాస్‌వర్డ్‌ను దాడి చేసే వ్యక్తి దొంగిలిస్తాడు.' }, technicalDetail: 'Account: frontdesk_04 (MFA: Disabled)' },
          { id: 'ha2', stepNumber: 2, title: 'Access Attempt', actor: 'Bulk EHR Export Query', systemState: 'warning', summary: { en: 'The attacker requests full diagnostic reports for all oncology and cardiology patients.', te: 'అన్ని విభాగాల రోగుల పూర్తి నివేదికలను ఎక్స్‌పోర్ట్ చేయడానికి ప్రయత్నిస్తాడు.' }, technicalDetail: 'GET /ehr/export?dept=all&include_notes=true' },
          { id: 'ha3', stepNumber: 3, title: 'Protected Information', actor: 'Confidential Patient Records', systemState: 'warning', summary: { en: 'Protected Health Information (PHI) including diagnoses and national IDs.', te: 'రహస్య వైద్య చరిత్ర మరియు గుర్తింపు వివరాలు.' }, technicalDetail: 'Classification: RESTRICTED PHI (1,800 patient files)' },
          { id: 'ha4', stepNumber: 4, title: 'Access-Control Failure', actor: 'Excessive Role Privilege', systemState: 'breach', summary: { en: 'Front-desk staff were mistakenly granted full doctor-level read access.', te: 'రిసెప్షన్ సిబ్బందికి డాక్టర్ స్థాయి అనుమతులు పొరపాటున ఇచ్చారు.' }, technicalDetail: 'RBAC Policy Error: frontdesk inherits clinical_read_all' },
          { id: 'ha5', stepNumber: 5, title: 'Disclosure Event', actor: 'External Download', systemState: 'breach', summary: { en: 'Sensitive medical charts are exfiltrated outside the hospital network.', te: 'సున్నితమైన వైద్య చార్టులు ఆసుపత్రి బయటకు డౌన్‌లోడ్ అవుతాయి.' }, technicalDetail: 'Exfiltrated: 1,800 PDF records over unmonitored HTTPS' },
          { id: 'ha6', stepNumber: 6, title: 'Resulting Impact', actor: 'Patient Privacy Harm & Regulatory Fine', systemState: 'detect', summary: { en: 'Patient trust is shattered and the hospital faces healthcare privacy penalties.', te: 'రోగుల నమ్మకం దెబ్బతింటుంది మరియు ఆసుపత్రికి జరిమానాలు పడతాయి.' }, technicalDetail: 'CIA Impact: CONFIDENTIALITY BREACHED' },
        ],
      },
      integrity: {
        id: 'hosp-inc-b',
        code: 'B',
        pillar: 'integrity',
        title: 'Incident B — Medication Dosage & Allergy Record Altered',
        headline: {
          en: 'A corrupted interface alters a patient’s prescription dosage from 5 mg to 50 mg without checksum verification.',
          te: 'తనిఖీ లేని మార్పు వల్ల రోగి మందు మోతాదు 5 mg నుండి 50 mg గా మారిపోయింది.',
        },
        impactSummary: {
          en: 'Corrupted clinical data directly threatens patient safety—an urgent Integrity failure.',
          te: 'తప్పు వైద్య డేటా రోగి ప్రాణాలకు ప్రమాదం కలిగిస్తుంది—ఇది సమగ్రత వైఫల్యం.',
        },
        stages: [
          { id: 'hb1', stepNumber: 1, title: 'Original Record', actor: 'Doctor Prescription Order', systemState: 'normal', summary: { en: 'Dr. Meera prescribes 5 mg daily medication with a verified penicillin allergy flag.', te: 'డాక్టర్ మీరా రోజుకు 5 mg మోతాదును నమోదు చేశారు.' }, technicalDetail: 'Rx #8821 | Dose: 5 mg | Allergy: Penicillin', visualDataBefore: 'Patient #P-402 | Medication: Warfarin | Dose: 5 mg' },
          { id: 'hb2', stepNumber: 2, title: 'Unauthorized Modification', actor: 'Unvalidated API Write', systemState: 'warning', summary: { en: 'An unauthenticated internal script overwrites the dosage field without digital signature validation.', te: 'డిజిటల్ సంతకం తనిఖీ లేకుండా మందు మోతాదు ఫీల్డ్ మారుతుంది.' }, technicalDetail: 'PUT /pharmacy/rx/8821 { "dose_mg": 50 }' },
          { id: 'hb3', stepNumber: 3, title: 'Changed Record', actor: 'Dangerous Altered Prescription', systemState: 'breach', summary: { en: 'Pharmacy screen now displays 50 mg—ten times the prescribed dose!', te: 'ఫార్మసీ స్క్రీన్‌పై 10 రెట్లు ఎక్కువగా 50 mg కనిపిస్తుంది!' }, technicalDetail: 'Rx #8821 | Dose: 50 mg (UNVERIFIED CHANGE)', visualDataBefore: 'Dose: 5 mg', visualDataAfter: 'Dose: 50 mg (DANGEROUS TAMPER!)' },
          { id: 'hb4', stepNumber: 4, title: 'Integrity Verification', actor: 'Pharmacist Safety Cross-Check', systemState: 'detect', summary: { en: 'Clinical integrity alert and pharmacist checksum verification flag the impossible dose jump.', te: 'ఫార్మసిస్ట్ మరియు చెక్‌సమ్ తనిఖీ ఈ ప్రమాదకర మార్పును గుర్తిస్తాయి.' }, technicalDetail: 'Integrity Guard: Signature mismatch against doctor order hash' },
          { id: 'hb5', stepNumber: 5, title: 'Detection & Consequences', actor: 'Medication Held & Audit Triggered', systemState: 'recover', summary: { en: 'Harm is narrowly averted, but pharmacy orders pause until integrity controls are enforced.', te: 'ప్రమాదం తప్పినా సమగ్రత నియంత్రణలు పెట్టేవరకు సేవ నిలిపివేయాల్సి వస్తుంది.' }, technicalDetail: 'CIA Impact: INTEGRITY VIOLATED' },
        ],
      },
      availability: {
        id: 'hosp-inc-c',
        code: 'C',
        pillar: 'availability',
        title: 'Incident C — Ransomware Locks Emergency Room EHR System',
        headline: {
          en: 'Malware encrypts the main clinical server and backups were kept on the same machine, halting ER intake.',
          te: 'రాన్సమ్‌వేర్ ప్రధాన సర్వర్‌ను లాక్ చేయడంతో పాటు అదే సర్వర్‌లో ఉన్న బ్యాకప్‌ను కూడా దెబ్బతీసింది.',
        },
        impactSummary: {
          en: 'Doctors cannot access patient charts during emergencies—a life-critical Availability failure.',
          te: 'అత్యవసర సమయంలో వైద్యులు రోగుల రికార్డులు చూడలేకపోయారు—ఇది లభ్యత వైఫల్యం.',
        },
        stages: [
          { id: 'hc1', stepNumber: 1, title: 'Normal Service State', actor: 'ER EHR Server Online', systemState: 'normal', summary: { en: 'Emergency room doctors view charts in under 1 second.', te: 'అత్యవసర విభాగంలో రికార్డులు సెకను లోపే తెరుచుకుంటాయి.' }, technicalDetail: 'EHR Uptime: 99.99% | Response: 120 ms' },
          { id: 'hc2', stepNumber: 2, title: 'Disruption', actor: 'Ransomware Lockout', systemState: 'breach', summary: { en: 'Ransomware encrypts live clinical databases; online-only backups are encrypted too.', te: 'రాన్సమ్‌వేర్ డేటాబేస్ మరియు ఆన్‌లైన్ బ్యాకప్ రెండింటినీ లాక్ చేస్తుంది.' }, technicalDetail: 'EHR Status: OFFLINE (Encrypted) | Backup Status: CORRUPTED' },
          { id: 'hc3', stepNumber: 3, title: 'User Impact', actor: 'ER Forced to Paper & Ambulance Diversion', systemState: 'breach', summary: { en: 'Staff revert to slow paper forms and incoming critical ambulances are diverted.', te: 'సిబ్బంది కాగితపు ఫారాలకు మారాల్సి వచ్చింది, అంబులెన్సులను ఇతర ఆసుపత్రులకు మళ్లించారు.' }, technicalDetail: 'Clinical Impact: 6 hours degraded care' },
          { id: 'hc4', stepNumber: 4, title: 'Recovery Process', actor: 'Clean Rebuild from Offline Archive', systemState: 'detect', summary: { en: 'IT isolates infected hosts and restores from an older cold offline archive.', te: 'IT బృందం వైరస్ సోకిన సిస్టమ్‌లను వేరు చేసి ఆఫ్‌లైన్ బ్యాకప్ నుండి పునరుద్ధరిస్తుంది.' }, technicalDetail: 'Recovery: Clean server image + verified offline snapshot' },
          { id: 'hc5', stepNumber: 5, title: 'Restoration of Service', actor: 'EHR Back Online with Offline Backup Policy', systemState: 'recover', summary: { en: 'Normal ER care resumes with immutable air-gapped backups in place.', te: 'సురక్షితమైన ఆఫ్‌లైన్ బ్యాకప్‌లతో అత్యవసర సేవలు మళ్లీ ప్రారంభమవుతాయి.' }, technicalDetail: 'CIA Impact: AVAILABILITY RESTORED' },
        ],
      },
    },
    triadExamples: {
      confidentiality: {
        en: 'Only the attending care team can view a patient’s lab reports and medical history—keeping sensitive health data private.',
        te: 'చికిత్స అందించే వైద్య బృందం మాత్రమే రోగి ల్యాబ్ నివేదికలు మరియు వైద్య చరిత్రను చూడగలదు.',
      },
      integrity: {
        en: 'Prescriptions, blood types, and allergy warnings remain 100% accurate and digitally signed from doctor to pharmacy.',
        te: 'వైద్యుడు రాసిన మందుల మోతాదు మరియు అలెర్జీ వివరాలు ఫార్మసీ వరకు 100% ఖచ్చితంగా ఉంటాయి.',
      },
      availability: {
        en: 'Emergency rooms can open patient records 24/7 even during power failures or cyberattacks using failover clusters and offline backups.',
        te: 'అత్యవసర విభాగానికి 24/7 రోగుల రికార్డులు అందుబాటులో ఉండేలా ఫెయిల్‌ఓవర్ మరియు ఆఫ్‌లైన్ బ్యాకప్‌లు పనిచేస్తాయి.',
      },
    },
  },
  bank: {
    id: 'bank',
    name: 'NavaTrust Digital Bank',
    tagline: {
      en: 'Financial Scenario — Customer Accounts, Transfers & UPI/ATM Services',
      te: 'బ్యాంకింగ్ ఉదాహరణ — ఖాతాదారుల వివరాలు, లావాదేవీలు మరియు చెల్లింపు సేవలు',
    },
    introStory: {
      en: 'NavaTrust Digital Bank manages 250,000 customer accounts, instant fund transfers, and card payments. Trust is everything: customer KYC must stay secret, account balances must never be tampered with, and payments must work 24/7.',
      te: 'నవట్రస్ట్ డిజిటల్ బ్యాంక్ 2,50,000 ఖాతాలు మరియు తక్షణ నగదు బదిలీలను నిర్వహిస్తుంది. కస్టమర్ KYC రహస్యంగా ఉండాలి, ఖాతా బ్యాలెన్స్ ఖచ్చితంగా ఉండాలి, చెల్లింపులు 24/7 పనిచేయాలి.',
    },
    usersLabel: 'Customers, Tellers & Risk Analysts',
    recordsLabel: 'KYC Profiles, Card Vaults & Account Ledgers',
    appLabel: 'Mobile Banking App & Core Ledger',
    criticalServiceLabel: 'Instant Payments (UPI/NEFT) & ATM Switch',
    nodes: [
      { id: 'users', label: 'Customers & Staff', roleLabel: 'Account Holders, Tellers', x: 95, y: 95, category: 'users', assetExample: { en: 'Retail customers using mobile apps and branch employees.', te: 'మొబైల్ యాప్ కస్టమర్లు మరియు బ్యాంక్ ఉద్యోగులు.' }, whySecurityMatters: { en: 'Strict identity verification prevents account takeover.', te: 'కఠినమైన గుర్తింపు తనిఖీ ఖాతా దోపిడీని నిరోధిస్తుంది.' }, ciaRelevance: ['confidentiality', 'integrity'] },
      { id: 'access', label: 'Login & MFA Gateway', roleLabel: 'Biometrics, OTP, Maker-Checker', x: 270, y: 95, category: 'access', assetExample: { en: 'Multi-factor authentication and dual-approval for large transfers.', te: 'మల్టీ-ఫ్యాక్టర్ లాగిన్ మరియు పెద్ద లావాదేవీలకు ద్వంద్వ ఆమోదం.' }, whySecurityMatters: { en: 'Blocks stolen credentials from draining accounts.', te: 'దొంగిలించిన పాస్‌వర్డ్‌లతో నగదు బదిలీ కాకుండా ఆపుతుంది.' }, ciaRelevance: ['confidentiality', 'integrity'] },
      { id: 'apps', label: 'Core Banking & Ledger', roleLabel: 'Transaction Engine & Vault DB', x: 470, y: 95, category: 'apps', assetExample: { en: 'Central ledger computing debits, credits, and daily balances.', te: 'డెబిట్, క్రెడిట్ మరియు బ్యాలెన్స్ లెక్కించే కోర్ బ్యాంకింగ్ ఇంజిన్.' }, whySecurityMatters: { en: 'Every rupee must balance accurately with immutable audit logs.', te: 'ప్రతి రూపాయి ఖచ్చితంగా లెక్కించబడి ఆడిట్ లాగ్‌లో నమోదు కావాలి.' }, ciaRelevance: ['confidentiality', 'integrity', 'availability'] },
      { id: 'records', label: 'Customer Financial Data', roleLabel: 'KYC, PAN, Balances, Cards', x: 665, y: 95, category: 'records', assetExample: { en: 'Encrypted PAN/KYC documents, account balances, and card tokens.', te: 'ఎన్‌క్రిప్ట్ చేసిన KYC, ఖాతా బ్యాలెన్స్ మరియు కార్డు వివరాలు.' }, whySecurityMatters: { en: 'Exposure causes identity theft; alteration causes direct financial theft.', te: 'లీక్ అయితే గుర్తింపు దొంగతనం, మార్పు జరిగితే ఆర్థిక నష్టం జరుగుతుంది.' }, ciaRelevance: ['confidentiality', 'integrity'] },
      { id: 'infra', label: 'Payment Network Infra', roleLabel: 'Encrypted Payment Backbone', x: 195, y: 245, category: 'infra', assetExample: { en: 'TLS-encrypted API gateways and redundant data centers.', te: 'ఎన్‌క్రిప్ట్ చేసిన API గేట్‌వేలు మరియు డేటా సెంటర్లు.' }, whySecurityMatters: { en: 'Protects payment traffic in transit and keeps links resilient.', te: 'లావాదేవీల డేటాను సురక్షితంగా మరియు నిరంతరంగా చేరవేస్తుంది.' }, ciaRelevance: ['confidentiality', 'availability'] },
      { id: 'services', label: 'Critical Payment Services', roleLabel: 'UPI Switch & Card Auth', x: 430, y: 245, category: 'services', assetExample: { en: 'Real-time UPI transfers and merchant card checkout.', te: 'రియల్-టైమ్ UPI బదిలీలు మరియు కార్డు చెల్లింపులు.' }, whySecurityMatters: { en: 'Outages during salary day or festivals halt commerce for millions.', te: 'జీతాల రోజున లేదా పండుగ వేళ సేవ ఆగితే లక్షలాది మందికి ఇబ్బంది.' }, ciaRelevance: ['availability'] },
      { id: 'controls', label: 'Security Controls', roleLabel: 'HSM Encryption, Dual Control, DR', x: 645, y: 245, category: 'controls', assetExample: { en: 'Hardware encryption, transaction signing, anti-DDoS, and Disaster Recovery site.', te: 'ఎన్‌క్రిప్షన్, లావాదేవీ సంతకాలు, DDoS రక్షణ మరియు డిజాస్టర్ రికవరీ.' }, whySecurityMatters: { en: 'Ensures regulatory compliance (PCI DSS) and customer trust.', te: 'బ్యాంకింగ్ నిబంధనలు మరియు కస్టమర్ నమ్మకాన్ని కాపాడుతుంది.' }, ciaRelevance: ['confidentiality', 'integrity', 'availability'] },
    ],
    incidents: {
      confidentiality: {
        id: 'bank-inc-a', code: 'A', pillar: 'confidentiality',
        title: 'Incident A — Customer KYC Archive Exposed',
        headline: { en: 'An unencrypted backup bucket allows unauthorized download of 12,000 customer KYC documents.', te: 'ఎన్‌క్రిప్షన్ లేని బ్యాకప్ బకెట్ నుండి 12,000 మంది కస్టమర్ల KYC పత్రాలు లీక్ అయ్యాయి.' },
        impactSummary: { en: 'Confidential customer financial identities are exposed—a major Confidentiality failure.', te: 'రహస్య కస్టమర్ KYC వివరాలు బహిర్గతమయ్యాయి—ఇది గోప్యత వైఫల్యం.' },
        stages: [
          { id: 'ba1', stepNumber: 1, title: 'Unauthorized User', actor: 'External Data Scraper', systemState: 'normal', summary: { en: 'An external scanner probes cloud storage URLs.', te: 'బయటి స్కానర్ క్లౌడ్ స్టోరేజ్ లింక్‌లను పరిశీలిస్తుంది.' }, technicalDetail: 'Source: External automated scanner' },
          { id: 'ba2', stepNumber: 2, title: 'Access Attempt', actor: 'Anonymous Storage Read', systemState: 'warning', summary: { en: 'Requests the KYC archive without authentication.', te: 'లాగిన్ లేకుండా KYC ఆర్కైవ్‌ను చదవడానికి ప్రయత్నిస్తుంది.' }, technicalDetail: 'GET /navatrust-kyc-archive/2026-q1.zip' },
          { id: 'ba3', stepNumber: 3, title: 'Protected Information', actor: 'Customer KYC & Account Numbers', systemState: 'warning', summary: { en: 'Contains unencrypted ID scans and bank account metadata.', te: 'ఎన్‌క్రిప్ట్ చేయని ID స్కాన్‌లు మరియు ఖాతా వివరాలు ఉన్నాయి.' }, technicalDetail: 'Encryption at Rest: DISABLED' },
          { id: 'ba4', stepNumber: 4, title: 'Access-Control Failure', actor: 'Public Read Misconfiguration', systemState: 'breach', summary: { en: 'Bucket ACL was accidentally set to Public Read.', te: 'బకెట్ అనుమతి పొరపాటున పబ్లిక్‌గా ఉంచబడింది.' }, technicalDetail: 'ACL: public-read -> HTTP 200 OK' },
          { id: 'ba5', stepNumber: 5, title: 'Disclosure Event', actor: 'Archive Downloaded', systemState: 'breach', summary: { en: '12,000 KYC records are copied by an unauthorized party.', te: '12,000 KYC రికార్డులు అనధికార వ్యక్తుల చేతికి వెళ్తాయి.' }, technicalDetail: 'Exfiltrated: 1.8 GB plaintext KYC' },
          { id: 'ba6', stepNumber: 6, title: 'Resulting Impact', actor: 'Fraud Risk & Regulatory Penalty', systemState: 'detect', summary: { en: 'Customers face identity fraud and the bank faces regulatory fines.', te: 'కస్టమర్లకు మోసాల ముప్పు మరియు బ్యాంకుకు జరిమానాలు.' }, technicalDetail: 'CIA Impact: CONFIDENTIALITY COMPROMISED' },
        ],
      },
      integrity: {
        id: 'bank-inc-b', code: 'B', pillar: 'integrity',
        title: 'Incident B — Transfer Destination Account Tampered',
        headline: { en: 'A wire transfer amount and beneficiary account are altered mid-flight without cryptographic signing.', te: 'సంతకం తనిఖీ లేకపోవడంతో నగదు బదిలీ మొత్తం మరియు ఖాతా సంఖ్య మార్చబడ్డాయి.' },
        impactSummary: { en: 'Money is routed to the wrong account because transaction integrity was not verified.', te: 'లావాదేవీ సమగ్రత తనిఖీ లేకపోవడం వల్ల డబ్బు తప్పు ఖాతాకు వెళ్ళింది.' },
        stages: [
          { id: 'bb1', stepNumber: 1, title: 'Original Record', actor: 'Approved Supplier Payment', systemState: 'normal', summary: { en: 'Customer approves ₹50,000 transfer to Verified Vendor #A109.', te: 'కస్టమర్ ₹50,000 చెల్లింపును వెండర్ #A109 కు ఆమోదించారు.' }, technicalDetail: 'Txn #9910 | To: A109 | Amount: 50,000', visualDataBefore: 'Payee: Vendor #A109 | Amount: ₹50,000' },
          { id: 'bb2', stepNumber: 2, title: 'Unauthorized Modification', actor: 'Unchecked Batch File Edit', systemState: 'warning', summary: { en: 'An insider modifies the pending payout batch file before clearing.', te: 'క్లియరింగ్ ముందు పేమెంట్ ఫైల్‌లో అనధికార మార్పు జరుగుతుంది.' }, technicalDetail: 'Edit: Payee -> X999, Amount -> 5,00,000' },
          { id: 'bb3', stepNumber: 3, title: 'Changed Record', actor: 'Tampered Payout Entry', systemState: 'breach', summary: { en: 'Without a digital checksum, the payout engine accepts the altered entry.', te: 'చెక్‌సమ్ లేకపోవడం వల్ల సిస్టమ్ మార్చిన ఎంట్రీని అంగీకరిస్తుంది.' }, technicalDetail: 'Batch Verification: SKIPPED', visualDataBefore: 'To: A109 | ₹50,000', visualDataAfter: 'To: X999 | ₹5,00,000 (TAMPERED!)' },
          { id: 'bb4', stepNumber: 4, title: 'Integrity Verification', actor: 'Reconciliation Mismatch Alert', systemState: 'detect', summary: { en: 'End-of-day reconciliation flags the unauthorized balance discrepancy.', te: 'రోజు చివరి లెక్కల్లో తేడా బయటపడుతుంది.' }, technicalDetail: 'Ledger Audit: Hash mismatch detected' },
          { id: 'bb5', stepNumber: 5, title: 'Detection & Consequences', actor: 'Account Freeze & Investigation', systemState: 'recover', summary: { en: 'Emergency clawback initiated; strict cryptographic signing enabled.', te: 'ఖాతా స్తంభింపజేసి కఠినమైన డిజిటల్ సంతకాలు అమలు చేస్తారు.' }, technicalDetail: 'CIA Impact: INTEGRITY COMPROMISED' },
        ],
      },
      availability: {
        id: 'bank-inc-c', code: 'C', pillar: 'availability',
        title: 'Incident C — Payment Gateway Outage on Salary Day',
        headline: { en: 'A DDoS attack floods the mobile banking gateway on the 1st of the month.', te: 'నెల మొదటి తేదీన DDoS దాడితో మొబైల్ బ్యాంకింగ్ గేట్‌వే నిలిచిపోయింది.' },
        impactSummary: { en: 'Customers cannot pay bills or withdraw cash—a high-visibility Availability failure.', te: 'కస్టమర్లు బిల్లులు చెల్లించలేకపోయారు—ఇది లభ్యత వైఫల్యం.' },
        stages: [
          { id: 'bc1', stepNumber: 1, title: 'Normal Service State', actor: 'UPI Gateway Healthy', systemState: 'normal', summary: { en: 'Payments process smoothly in 200 ms.', te: 'చెల్లింపులు 200 ms లో సజావుగా జరుగుతున్నాయి.' }, technicalDetail: 'Uptime: 99.99%' },
          { id: 'bc2', stepNumber: 2, title: 'Disruption', actor: 'Volumetric DDoS Flood', systemState: 'breach', summary: { en: 'Botnet traffic saturates the payment gateway link.', te: 'నకిలీ ట్రాఫిక్ పేమెంట్ గేట్‌వేను పూర్తిగా నింపేస్తుంది.' }, technicalDetail: 'HTTP 504 Gateway Timeout' },
          { id: 'bc3', stepNumber: 3, title: 'User Impact', actor: 'Failed Retail Checkouts', systemState: 'breach', summary: { en: 'Thousands of legitimate customers see "Bank Server Unavailable".', te: 'వేలాది మంది కస్టమర్లకు సర్వర్ అందుబాటులో లేదని చూపిస్తుంది.' }, technicalDetail: 'Transactions Failed: 62,000' },
          { id: 'bc4', stepNumber: 4, title: 'Recovery Process', actor: 'DDoS Scrubbing & DR Failover', systemState: 'detect', summary: { en: 'Traffic rerouted through anti-DDoS scrubbing center and standby cluster.', te: 'యాంటీ-DDoS ఫిల్టరింగ్ మరియు బ్యాకప్ క్లస్టర్‌కు ట్రాఫిక్ మళ్లించబడుతుంది.' }, technicalDetail: 'Failover Completed: Secondary Region Active' },
          { id: 'bc5', stepNumber: 5, title: 'Restoration of Service', actor: 'Payments Restored', systemState: 'recover', summary: { en: 'Transfers resume normally; customer balances remained safe throughout.', te: 'చెల్లింపులు సాధారణంగా కొనసాగుతాయి; ఖాతా బ్యాలెన్స్ సురక్షితంగా ఉంది.' }, technicalDetail: 'CIA Impact: AVAILABILITY RESTORED' },
        ],
      },
    },
    triadExamples: {
      confidentiality: { en: 'Customer KYC documents, PINs, and bank statements are encrypted and visible only to the verified account owner.', te: 'కస్టమర్ KYC, PIN మరియు స్టేట్‌మెంట్లు ఎన్‌క్రిప్ట్ చేయబడి యజమానికి మాత్రమే కనిపిస్తాయి.' },
      integrity: { en: 'Every transfer amount and destination account is cryptographically verified so balances cannot be tampered with.', te: 'ప్రతి బదిలీ మొత్తం మరియు ఖాతా సంఖ్య డిజిటల్‌గా ధృవీకరించబడుతుంది.' },
      availability: { en: 'ATMs, UPI, and online banking stay operational 24/7 via multi-region failover and DDoS mitigation.', te: 'మల్టీ-రీజియన్ ఫెయిల్‌ఓవర్ మరియు DDoS రక్షణతో బ్యాంకింగ్ సేవలు 24/7 అందుబాటులో ఉంటాయి.' },
    },
  },
  company: {
    id: 'company',
    name: 'VedaTech Software Corp',
    tagline: {
      en: 'Enterprise Scenario — Source Code, Payroll & Customer SaaS Platform',
      te: 'కంపెనీ ఉదాహరణ — సోర్స్ కోడ్, ఉద్యోగుల జీతాలు మరియు కస్టమర్ SaaS వేదిక',
    },
    introStory: {
      en: 'VedaTech Software Corp builds cloud software for 1,200 business clients. Engineers push source code, HR manages payroll, and clients rely on the SaaS dashboard every business hour.',
      te: 'వేదటెక్ సాఫ్ట్‌వేర్ కంపెనీ 1,200 క్లయింట్లకు క్లౌడ్ సాఫ్ట్‌వేర్ అందిస్తుంది. ఇంజనీర్లు కోడ్ రాస్తారు, HR జీతాలు నిర్వహిస్తుంది, క్లయింట్లు ప్రతిరోజూ SaaS డాష్‌బోర్డ్ వాడతారు.',
    },
    usersLabel: 'Employees, Engineers, HR & Clients',
    recordsLabel: 'Payroll Data, Trade Secrets & Client Records',
    appLabel: 'HR Portal, Code Repo & Client SaaS',
    criticalServiceLabel: 'Customer Cloud SaaS Platform',
    nodes: [
      { id: 'users', label: 'Employees & Clients', roleLabel: 'Engineers, HR, Contractors', x: 95, y: 95, category: 'users', assetExample: { en: 'Full-time staff, short-term interns, and enterprise customers.', te: 'ఉద్యోగులు, ఇంటర్న్‌లు మరియు క్లయింట్లు.' }, whySecurityMatters: { en: 'Interns and contractors must only access assigned project folders.', te: 'ఇంటర్న్‌లు తమకు కేటాయించిన ఫైళ్లను మాత్రమే యాక్సెస్ చేయాలి.' }, ciaRelevance: ['confidentiality', 'integrity'] },
      { id: 'access', label: 'Identity & Permissions', roleLabel: 'Enterprise SSO & Least Privilege', x: 270, y: 95, category: 'access', assetExample: { en: 'SSO with MFA enforcing separate roles for HR, Finance, and Engineering.', te: 'HR, ఫైనాన్స్ మరియు ఇంజనీరింగ్‌కు వేర్వేరు అనుమతులు.' }, whySecurityMatters: { en: 'Prevents lateral movement and insider privilege abuse.', te: 'అనధికార ప్రవేశాన్ని మరియు అధికార దుర్వినియోగాన్ని ఆపుతుంది.' }, ciaRelevance: ['confidentiality', 'integrity'] },
      { id: 'apps', label: 'SaaS Apps & Databases', roleLabel: 'Payroll DB & Git Repositories', x: 470, y: 95, category: 'apps', assetExample: { en: 'Internal payroll system, source code servers, and multi-tenant client DB.', te: 'పేరోల్ సిస్టమ్, సోర్స్ కోడ్ సర్వర్ మరియు క్లయింట్ డేటాబేస్.' }, whySecurityMatters: { en: 'Protects intellectual property and customer data separation.', te: 'కంపెనీ మేధో సంపత్తి మరియు క్లయింట్ డేటాను రక్షిస్తుంది.' }, ciaRelevance: ['confidentiality', 'integrity', 'availability'] },
      { id: 'records', label: 'Corporate & Client Data', roleLabel: 'Salaries, Contracts, Source Code', x: 665, y: 95, category: 'records', assetExample: { en: 'Employee salary sheets, signed client contracts, and proprietary algorithms.', te: 'ఉద్యోగుల జీతాల వివరాలు, ఒప్పందాలు మరియు సోర్స్ కోడ్.' }, whySecurityMatters: { en: 'Leaks give competitors unfair advantage; tampering corrupts software releases.', te: 'లీక్ అయితే వ్యాపార నష్టం, మార్పు జరిగితే సాఫ్ట్‌వేర్ దెబ్బతింటుంది.' }, ciaRelevance: ['confidentiality', 'integrity'] },
      { id: 'infra', label: 'Cloud & Corporate Network', roleLabel: 'VPN, Firewalls, Cloud VPC', x: 195, y: 245, category: 'infra', assetExample: { en: 'Encrypted corporate VPN and auto-scaling cloud regions.', te: 'ఎన్‌క్రిప్ట్ చేసిన కార్పొరేట్ VPN మరియు క్లౌడ్ సర్వర్లు.' }, whySecurityMatters: { en: 'Secures remote staff connections and absorbs traffic spikes.', te: 'రిమోట్ పనిని సురక్షితంగా మరియు నిరంతరంగా ఉంచుతుంది.' }, ciaRelevance: ['confidentiality', 'availability'] },
      { id: 'services', label: 'Customer SaaS Service', roleLabel: '99.95% SLA Cloud Portal', x: 430, y: 245, category: 'services', assetExample: { en: 'Production web dashboard used by 1,200 enterprise clients daily.', te: '1,200 క్లయింట్లు ప్రతిరోజూ ఉపయోగించే క్లౌడ్ డాష్‌బోర్డ్.' }, whySecurityMatters: { en: 'Downtime violates customer SLAs and causes immediate revenue loss.', te: 'డౌన్‌టైమ్ వల్ల SLA ఉల్లంఘన మరియు ఆదాయ నష్టం కలుగుతుంది.' }, ciaRelevance: ['availability'] },
      { id: 'controls', label: 'Security Controls', roleLabel: 'RBAC, Code Signing, Backups', x: 645, y: 245, category: 'controls', assetExample: { en: 'Least-privilege IAM, signed software builds, WAF, and tested DR backups.', te: 'లీస్ట్-ప్రివిలేజ్ IAM, కోడ్ సైనింగ్ మరియు పరీక్షించిన బ్యాకప్‌లు.' }, whySecurityMatters: { en: 'Balances speed of innovation with enterprise security assurance.', te: 'వ్యాపార వృద్ధితో పాటు భద్రతను సమతుల్యం చేస్తుంది.' }, ciaRelevance: ['confidentiality', 'integrity', 'availability'] },
    ],
    incidents: {
      confidentiality: {
        id: 'comp-inc-a', code: 'A', pillar: 'confidentiality',
        title: 'Incident A — Employee Payroll Sheet Exposed to Interns',
        headline: { en: 'An HR shared drive grants read access to all company accounts, exposing executive salary records.', te: 'HR డ్రైవ్‌లో అందరికీ రీడ్ అనుమతి ఉండటంతో జీతాల వివరాలు బహిర్గతమయ్యాయి.' },
        impactSummary: { en: 'Sensitive HR salary data is disclosed internally—a Confidentiality failure.', te: 'రహస్య జీతాల వివరాలు అనధికార వ్యక్తులకు తెలిశాయి—ఇది గోప్యత వైఫల్యం.' },
        stages: [
          { id: 'ca1', stepNumber: 1, title: 'Unauthorized User', actor: 'Summer Intern Account', systemState: 'normal', summary: { en: 'An intern searches the shared intranet drive for onboarding documents.', te: 'ఒక ఇంటర్న్ షేర్డ్ డ్రైవ్‌లో ఆన్‌బోర్డింగ్ డాక్యుమెంట్లు వెతుకుతాడు.' }, technicalDetail: 'User: intern_07 (Dept: Engineering)' },
          { id: 'ca2', stepNumber: 2, title: 'Access Attempt', actor: 'Opens /Finance/Payroll-2026.xlsx', systemState: 'warning', summary: { en: 'The payroll folder appears in search results and opens on click.', te: 'సెర్చ్‌లో జీతాల ఫైల్ కనిపించి క్లిక్ చేయగానే తెరుచుకుంటుంది.' }, technicalDetail: 'Access: Read /Finance/Payroll-2026.xlsx' },
          { id: 'ca3', stepNumber: 3, title: 'Protected Information', actor: 'Confidential HR Salary Table', systemState: 'warning', summary: { en: 'Contains full employee salaries, bonuses, and tax IDs.', te: 'అందరి జీతాలు, బోనస్‌లు మరియు పన్ను వివరాలు ఉన్నాయి.' }, technicalDetail: 'Classification: CONFIDENTIAL HR' },
          { id: 'ca4', stepNumber: 4, title: 'Access-Control Failure', actor: 'Overly Broad Group Permission', systemState: 'breach', summary: { en: 'Folder shared with "All_Employees" instead of "HR_Payroll_Only".', te: 'ఫోల్డర్ అనుమతి HR బదులు అందరు ఉద్యోగులకు ఇచ్చారు.' }, technicalDetail: 'ACL: All_Employees=READ' },
          { id: 'ca5', stepNumber: 5, title: 'Disclosure Event', actor: 'Spreadsheet Copied', systemState: 'breach', summary: { en: 'Confidential compensation details spread across team chats.', te: 'రహస్య జీతాల వివరాలు చాట్‌లలో వ్యాపిస్తాయి.' }, technicalDetail: 'Unauthorized Exposure Confirmed' },
          { id: 'ca6', stepNumber: 6, title: 'Resulting Impact', actor: 'Morale Drop & Privacy Breach', systemState: 'detect', summary: { en: 'Internal trust drops and HR must enforce strict least-privilege permissions.', te: 'నమ్మకం తగ్గుతుంది, కఠిన అనుమతులు అమలు చేయాల్సి వస్తుంది.' }, technicalDetail: 'CIA Impact: CONFIDENTIALITY COMPROMISED' },
        ],
      },
      integrity: {
        id: 'comp-inc-b', code: 'B', pillar: 'integrity',
        title: 'Incident B — Software Release Package Tampered Before Deployment',
        headline: { en: 'An unauthorized commit inserts altered billing logic into a build because commit signing was disabled.', te: 'కోడ్ సైనింగ్ లేకపోవడం వల్ల బిల్లింగ్ సాఫ్ట్‌వేర్‌లో అనధికార మార్పు చొరబడింది.' },
        impactSummary: { en: 'Production software no longer matches approved code—a critical Integrity failure.', te: 'సాఫ్ట్‌వేర్ కోడ్ అసలు రూపం మారిపోయింది—ఇది సమగ్రత వైఫల్యం.' },
        stages: [
          { id: 'cb1', stepNumber: 1, title: 'Original Record', actor: 'Approved Release v4.2', systemState: 'normal', summary: { en: 'QA signs off clean release package v4.2.', te: 'QA బృందం రిలీజ్ v4.2 ను ఆమోదిస్తుంది.' }, technicalDetail: 'Artifact SHA-256: 31e9...88f1', visualDataBefore: 'Build v4.2 | Checksum: 31e9...88f1 (CLEAN)' },
          { id: 'cb2', stepNumber: 2, title: 'Unauthorized Modification', actor: 'Compromised Build Script', systemState: 'warning', summary: { en: 'Unverified script modifies invoice routing in build output.', te: 'ధృవీకరించని స్క్రిప్ట్ బిల్డ్ ఫైల్‌ను మారుస్తుంది.' }, technicalDetail: 'Modified: billing_module.js (Unsigned)' },
          { id: 'cb3', stepNumber: 3, title: 'Changed Record', actor: 'Tampered Release Artifact', systemState: 'breach', summary: { en: 'Deployment pipeline skips checksum verification and ships altered artifact.', te: 'చెక్‌సమ్ తనిఖీ లేకుండా మారిన ఫైల్ డిప్లాయ్ అవుతుంది.' }, technicalDetail: 'Integrity Gate: BYPASSED', visualDataBefore: 'Hash: 31e9...88f1', visualDataAfter: 'Hash: f92c...11b0 (TAMPERED!)' },
          { id: 'cb4', stepNumber: 4, title: 'Integrity Verification', actor: 'Security Checksum Scan', systemState: 'detect', summary: { en: 'Post-release integrity monitor spots hash mismatch vs approved artifact.', te: 'సెక్యూరిటీ మానిటర్ హాష్ తేడాను గుర్తిస్తుంది.' }, technicalDetail: 'ALERT: Build artifact hash mismatch!' },
          { id: 'cb5', stepNumber: 5, title: 'Detection & Consequences', actor: 'Emergency Rollback', systemState: 'recover', summary: { en: 'Release rolled back and mandatory cryptographic build signing enforced.', te: 'పాత వెర్షన్‌కు రోల్‌బ్యాక్ చేసి కోడ్ సైనింగ్ తప్పనిసరి చేస్తారు.' }, technicalDetail: 'CIA Impact: INTEGRITY COMPROMISED' },
        ],
      },
      availability: {
        id: 'comp-inc-c', code: 'C', pillar: 'availability',
        title: 'Incident C — Customer SaaS Portal Goes Offline After Failed Update',
        headline: { en: 'A misconfigured server update crashes the production cloud portal with no standby node.', te: 'బ్యాకప్ సర్వర్ లేకుండా చేసిన అప్‌డేట్ వల్ల క్లయింట్ SaaS పోర్టల్ ఆగిపోయింది.' },
        impactSummary: { en: '1,200 paying businesses lose access during peak hours—an Availability failure.', te: '1,200 క్లయింట్లకు సేవ నిలిచిపోయింది—ఇది లభ్యత వైఫల్యం.' },
        stages: [
          { id: 'cc1', stepNumber: 1, title: 'Normal Service State', actor: 'SaaS Portal Online', systemState: 'normal', summary: { en: 'All 1,200 enterprise clients operate normally.', te: '1,200 క్లయింట్లు సాధారణంగా పనిచేస్తున్నారు.' }, technicalDetail: 'SLA Uptime: 99.96%' },
          { id: 'cc2', stepNumber: 2, title: 'Disruption', actor: 'Failed Server Patch & No Failover', systemState: 'breach', summary: { en: 'Database crash leaves the single production server unreachable.', te: 'ఒకే సర్వర్ క్రాష్ అవ్వడంతో పోర్టల్ అందుబాటులో లేకుండా పోతుంది.' }, technicalDetail: 'Status: 500/503 Offline' },
          { id: 'cc3', stepNumber: 3, title: 'User Impact', actor: '1,200 Client Teams Blocked', systemState: 'breach', summary: { en: 'Support lines flood and SLA penalty clauses trigger.', te: 'సపోర్ట్ కాల్స్ పెరిగి SLA జరిమానాలు వర్తిస్తాయి.' }, technicalDetail: 'Downtime: 95 minutes' },
          { id: 'cc4', stepNumber: 4, title: 'Recovery Process', actor: 'Backup Restore & Standby Provisioning', systemState: 'detect', summary: { en: 'Engineers restore the clean database snapshot onto a fresh server.', te: 'ఇంజనీర్లు క్లీన్ బ్యాకప్ నుండి కొత్త సర్వర్‌పై సేవను పునరుద్ధరిస్తారు.' }, technicalDetail: 'Restore: Verified Snapshot Applied' },
          { id: 'cc5', stepNumber: 5, title: 'Restoration of Service', actor: 'SaaS Portal Operational', systemState: 'recover', summary: { en: 'Portal resumes with automated redundancy for future deployments.', te: 'అదనపు బ్యాకప్ సర్వర్లతో పోర్టల్ తిరిగి ప్రారంభమవుతుంది.' }, technicalDetail: 'CIA Impact: AVAILABILITY RESTORED' },
        ],
      },
    },
    triadExamples: {
      confidentiality: { en: 'Payroll spreadsheets, client contracts, and trade-secret source code are restricted strictly to authorized roles.', te: 'జీతాల వివరాలు, క్లయింట్ ఒప్పందాలు మరియు సోర్స్ కోడ్ అర్హత గల ఉద్యోగులకు మాత్రమే కనిపిస్తాయి.' },
      integrity: { en: 'Signed code commits and verified build checksums ensure no unauthorized changes slip into production software.', te: 'డిజిటల్ సంతకాలు మరియు చెక్‌సమ్‌లు సాఫ్ట్‌వేర్‌లో అనధికార మార్పులను నిరోధిస్తాయి.' },
      availability: { en: 'Redundant cloud servers and verified backups keep the customer SaaS platform online to meet 99.95% SLAs.', te: 'అదనపు క్లౌడ్ సర్వర్లు మరియు బ్యాకప్‌లు క్లయింట్ సేవను 99.95% అందుబాటులో ఉంచుతాయి.' },
    },
  },
};

export interface CiaPillarDetail {
  id: CiaPillar;
  name: string;
  teluguName: string;
  shortDefinition: BilingualText;
  beginnerExplanation: BilingualText;
  dailyLifeAnalogy: BilingualText;
  technicalExample: BilingualText;
  securityControls: string[];
  consequencesOfFailure: string[];
  relatedIncidentCode: 'A' | 'B' | 'C';
  accentColor: string;
  softBg: string;
}

export const CIA_TRIAD_DETAILS: Record<CiaPillar, CiaPillarDetail> = {
  confidentiality: {
    id: 'confidentiality',
    name: 'Confidentiality',
    teluguName: 'గోప్యత (Confidentiality)',
    shortDefinition: {
      en: 'Ensure information is accessible only to authorized individuals.',
      te: 'సమాచారం కేవలం అధికారం ఉన్న వ్యక్తులకు మాత్రమే అందుబాటులో ఉండేలా చూడటం.',
    },
    beginnerExplanation: {
      en: 'Confidentiality means keeping private or sensitive information secret from people who should not see it. Think of it as "Right Eyes Only."',
      te: 'గోప్యత అంటే సున్నితమైన సమాచారాన్ని చూడకూడని వ్యక్తుల నుండి రహస్యంగా ఉంచడం. అర్హత గల వ్యక్తులు మాత్రమే దాన్ని చూడగలగాలి.',
    },
    dailyLifeAnalogy: {
      en: 'A sealed envelope addressed only to you, or your ATM PIN that you shield with your hand so nobody standing behind you can read it.',
      te: 'మీ పేరుతో సీల్ చేసిన ఉత్తరం, లేదా ATM వద్ద వెనుక ఉన్నవారు చూడకుండా చేత్తో కప్పుకుని ఎంటర్ చేసే మీ PIN నంబర్.',
    },
    technicalExample: {
      en: 'Encrypting a database with AES-256, enforcing HTTPS/TLS on web traffic, and requiring Multi-Factor Authentication (MFA) plus Role-Based Access Control (RBAC).',
      te: 'డేటాబేస్‌ను AES-256 తో ఎన్‌క్రిప్ట్ చేయడం, వెబ్ ట్రాఫిక్‌కు HTTPS/TLS వాడటం, మరియు MFA + RBAC అమలు చేయడం.',
    },
    securityControls: [
      'Encryption at rest (AES-256) & in transit (TLS 1.3)',
      'Role-Based Access Control (RBAC) & Least Privilege',
      'Strong Authentication & Multi-Factor Authentication (MFA)',
      'Data Classification & Data Loss Prevention (DLP)',
    ],
    consequencesOfFailure: [
      'Exposure of private student, patient, or customer records (Data Breach)',
      'Identity theft, phishing attacks, and financial fraud',
      'Loss of public trust and heavy legal/regulatory penalties (GDPR, HIPAA)',
    ],
    relatedIncidentCode: 'A',
    accentColor: '#1d4ed8',
    softBg: '#eff6ff',
  },
  integrity: {
    id: 'integrity',
    name: 'Integrity',
    teluguName: 'సమగ్రత (Integrity)',
    shortDefinition: {
      en: 'Ensure information remains accurate, complete, and protected from unauthorized modification.',
      te: 'సమాచారం ఖచ్చితంగా, పూర్తిగా ఉండి, అనధికార మార్పుల నుండి రక్షించబడేలా చూడటం.',
    },
    beginnerExplanation: {
      en: 'Integrity means you can trust that data has not been secretly altered, deleted, or corrupted—whether by an attacker or by accidental error.',
      te: 'సమగ్రత అంటే డేటా ఎవరి ద్వారా రహస్యంగా మార్చబడలేదని లేదా దెబ్బతినలేదని పూర్తిగా నమ్మగలగడం.',
    },
    dailyLifeAnalogy: {
      en: 'A tamper-evident seal on a medicine bottle or official university mark sheet with a hologram stamp—if someone alters it, you immediately know.',
      te: 'మందుల సీసాపై ఉన్న ట్యాంపర్-ప్రూఫ్ సీల్ లేదా ఒరిజినల్ మార్కుల జాబితాపై ఉన్న అధికారిక స్టాంప్—ఎవరైనా మార్చితే వెంటనే తెలిసిపోతుంది.',
    },
    technicalExample: {
      en: 'Generating cryptographic hashes (SHA-256), digital signatures on software packages, immutable audit trails, and strict write-permission controls.',
      te: 'క్రిప్టోగ్రాఫిక్ హాష్ (SHA-256) తనిఖీలు, డిజిటల్ సంతకాలు, మార్చలేని ఆడిట్ లాగ్స్ మరియు కఠినమైన రైట్ అనుమతులు.',
    },
    securityControls: [
      'Cryptographic Hashing & Checksums (SHA-256)',
      'Digital Signatures & Code Signing',
      'Write-Access Restrictions & Dual Approval (Maker-Checker)',
      'File Integrity Monitoring (FIM) & Immutable Audit Logs',
    ],
    consequencesOfFailure: [
      'Altered exam grades, forged financial balances, or dangerous medical dosages',
      'Silent corruption spreading into backups and business decisions',
      'Complete collapse of trust in official records and software releases',
    ],
    relatedIncidentCode: 'B',
    accentColor: '#047857',
    softBg: '#ecfdf5',
  },
  availability: {
    id: 'availability',
    name: 'Availability',
    teluguName: 'లభ్యత (Availability)',
    shortDefinition: {
      en: 'Ensure information and services remain accessible to authorized users when required.',
      te: 'అధికారం ఉన్న వినియోగదారులకు అవసరమైనప్పుడు సమాచారం మరియు సేవలు అందుబాటులో ఉండేలా చూడటం.',
    },
    beginnerExplanation: {
      en: 'Availability means systems, networks, and data actually work when legitimate users need them—not crashed, locked by ransomware, or overloaded.',
      te: 'లభ్యత అంటే సరైన వినియోగదారులకు అవసరమైన సమయంలో సిస్టమ్‌లు, నెట్‌వర్క్‌లు మరియు డేటా అంతరాయం లేకుండా పనిచేయడం.',
    },
    dailyLifeAnalogy: {
      en: 'A 24/7 hospital ambulance hotline or an ATM that has both power backup and cash whenever you need to withdraw money.',
      te: 'ఎప్పుడైనా పనిచేసే 108 అత్యవసర అంబులెన్స్ సేవ, లేదా పవర్ బ్యాకప్‌తో 24/7 పనిచేసే ATM.',
    },
    technicalExample: {
      en: 'Redundant servers with Load Balancing, DDoS mitigation & rate limiting, automated failover, UPS generators, and tested offline backups.',
      te: 'లోడ్ బ్యాలెన్సింగ్‌తో అదనపు సర్వర్లు, DDoS రక్షణ, ఆటోమేటిక్ ఫెయిల్‌ఓవర్ మరియు పరీక్షించిన ఆఫ్‌లైన్ బ్యాకప్‌లు.',
    },
    securityControls: [
      'Server Redundancy, Clustering & Load Balancing',
      'DDoS Mitigation & Request Rate Limiting',
      'Regular, Tested Offline Backups & Disaster Recovery (DR)',
      'Uninterruptible Power Supply (UPS) & High-Availability Architecture',
    ],
    consequencesOfFailure: [
      'Cancelled online exams, halted hospital ER systems, or failed banking payments',
      'Financial losses, missed SLA commitments, and operational paralysis',
      'Users forced into unsafe manual workarounds during emergencies',
    ],
    relatedIncidentCode: 'C',
    accentColor: '#b45309',
    softBg: '#fffbeb',
  },
};

export interface ClassificationIncidentItem {
  id: string;
  title: string;
  scenario: BilingualText;
  correctPillar: CiaPillar;
  explanation: BilingualText;
  hint: string;
}

export const SCENE4_CLASSIFICATION_ITEMS: ClassificationIncidentItem[] = [
  {
    id: 'cls-01',
    title: 'Case 1 — Leaked Scholarship Spreadsheet',
    scenario: {
      en: 'An internship applicant guesses an unprotected URL and downloads a spreadsheet listing 800 students’ home addresses and family income details.',
      te: 'రక్షణ లేని URL ద్వారా ఒక బయటి వ్యక్తి 800 మంది విద్యార్థుల చిరునామాలు మరియు ఆదాయ వివరాల ఫైల్‌ను డౌన్‌లోడ్ చేశాడు.',
    },
    correctPillar: 'confidentiality',
    explanation: {
      en: 'Correct! Private student information was viewed and copied by an unauthorized person without changing the data or stopping the portal. That is a Confidentiality failure.',
      te: 'సరిగ్గా చెప్పారు! వ్యక్తిగత సమాచారం అనధికార వ్యక్తికి కనిపించింది, కాబట్టి ఇది గోప్యత (Confidentiality) వైఫల్యం.',
    },
    hint: 'Ask yourself: Was data leaked to unauthorized eyes, altered, or taken offline?',
  },
  {
    id: 'cls-02',
    title: 'Case 2 — Secretly Edited Exam Score',
    scenario: {
      en: 'Someone exploits a weak database permission to change a candidate’s score from 52 to 89 before results are published.',
      te: 'బలహీనమైన డేటాబేస్ అనుమతిని ఉపయోగించి ఒక విద్యార్థి మార్కులను 52 నుండి 89 గా రహస్యంగా మార్చారు.',
    },
    correctPillar: 'integrity',
    explanation: {
      en: 'Correct! Unauthorized modification corrupted the accuracy and trustworthiness of the official record. That is an Integrity failure.',
      te: 'సరిగ్గా చెప్పారు! అధికారిక రికార్డు అనుమతి లేకుండా మారిపోయింది, కాబట్టి ఇది సమగ్రత (Integrity) వైఫల్యం.',
    },
    hint: 'Focus on what happened to the accuracy of the record.',
  },
  {
    id: 'cls-03',
    title: 'Case 3 — Fee Payment Portal Flooded',
    scenario: {
      en: 'On the final day of semester registration, a wave of automated fake traffic crashes the university fee portal for 4 hours.',
      te: 'రిజిస్ట్రేషన్ చివరి రోజున నకిలీ ట్రాఫిక్ దాడితో విశ్వవిద్యాలయ ఫీజు పోర్టల్ 4 గంటల పాటు నిలిచిపోయింది.',
    },
    correctPillar: 'availability',
    explanation: {
      en: 'Correct! Legitimate students could not access a needed service during a critical window. That is an Availability failure.',
      te: 'సరిగ్గా చెప్పారు! అవసరమైన సమయంలో అర్హత గల వినియోగదారులకు సేవ అందుబాటులో లేదు—ఇది లభ్యత (Availability) వైఫల్యం.',
    },
    hint: 'No data was read or changed—what was disrupted?',
  },
  {
    id: 'cls-04',
    title: 'Case 4 — Tampered Hospital Allergy Alert',
    scenario: {
      en: 'A software bug without checksum validation silently deletes a patient’s "Severe Penicillin Allergy" warning from their chart.',
      te: 'చెక్‌సమ్ తనిఖీ లేని బగ్ వల్ల రోగి చార్ట్‌లో ఉన్న "పెన్సిలిన్ అలెర్జీ" హెచ్చరిక తెలియకుండానే తొలగిపోయింది.',
    },
    correctPillar: 'integrity',
    explanation: {
      en: 'Correct! Even without an external hacker, an unauthorized/unintended alteration made the medical record inaccurate and incomplete—an Integrity failure.',
      te: 'సరిగ్గా చెప్పారు! డేటా ఖచ్చితత్వం మరియు పూర్తితనం దెబ్బతింది—ఇది సమగ్రత (Integrity) వైఫల్యం.',
    },
    hint: 'Remember: Integrity protects accuracy and completeness from both attackers and silent corruption.',
  },
  {
    id: 'cls-05',
    title: 'Case 5 — Unencrypted Laptop Stolen on Train',
    scenario: {
      en: 'An HR manager’s unencrypted laptop containing employee tax numbers and bank details is stolen from a commuter train.',
      te: 'ఎన్‌క్రిప్షన్ లేని HR ల్యాప్‌టాప్ రైలులో దొంగిలించబడింది, అందులో ఉద్యోగుల బ్యాంక్ వివరాలు ఉన్నాయి.',
    },
    correctPillar: 'confidentiality',
    explanation: {
      en: 'Correct! Because the disk was not encrypted, the thief can directly read private employee records—primarily a Confidentiality breach.',
      te: 'సరిగ్గా చెప్పారు! డిస్క్ ఎన్‌క్రిప్ట్ చేయకపోవడం వల్ల దొంగ ప్రైవేట్ వివరాలను చదవగలడు—ఇది గోప్యత (Confidentiality) వైఫల్యం.',
    },
    hint: 'What risk does a lack of disk encryption create when a device falls into unauthorized hands?',
  },
  {
    id: 'cls-06',
    title: 'Case 6 — Power Outage with Dead Generator',
    scenario: {
      en: 'A campus power cut hits the server room and the untested UPS battery fails immediately, shutting down the digital library and exam servers.',
      te: 'విద్యుత్ కోత సమయంలో పరీక్షించని UPS బ్యాటరీ పనిచేయకపోవడంతో డిజిటల్ లైబ్రరీ మరియు పరీక్షా సర్వర్లు ఆగిపోయాయి.',
    },
    correctPillar: 'availability',
    explanation: {
      en: 'Correct! Physical/infrastructure failures that prevent authorized users from reaching systems are classic Availability incidents.',
      te: 'సరిగ్గా చెప్పారు! వినియోగదారులు సిస్టమ్‌లను ఉపయోగించకుండా అడ్డుకునే విద్యుత్/హార్డ్‌వేర్ వైఫల్యం లభ్యత (Availability) సమస్య.',
    },
    hint: 'Not every Availability failure is a cyberattack—hardware or power failures count too!',
  },
];

export interface GuidedSimExperiment {
  id: string;
  number: number;
  title: string;
  goal: string;
  targetPillar: CiaPillar | 'all';
  instruction: string;
}

export const SIMULATOR_EXPERIMENTS: GuidedSimExperiment[] = [
  {
    id: 'exp-1-conf-fail',
    number: 1,
    title: 'Trigger a Confidentiality Failure',
    goal: 'Observe how excessive permissions + disabled encryption allow an unauthorized guest to read private records.',
    targetPillar: 'confidentiality',
    instruction: 'Ensure RBAC Least Privilege is OFF, then click "Run Unauthorized Access Attempt".',
  },
  {
    id: 'exp-2-int-fail',
    number: 2,
    title: 'Trigger an Undetected Integrity Failure',
    goal: 'Observe how disabling integrity verification allows silent grade tampering.',
    targetPillar: 'integrity',
    instruction: 'Ensure Integrity Verification is OFF, then click "Attempt Unauthorized Record Edit".',
  },
  {
    id: 'exp-3-avail-fail',
    number: 3,
    title: 'Trigger an Availability & Backup Failure',
    goal: 'Observe service downtime and failed recovery when redundancy and verified backups are OFF.',
    targetPillar: 'availability',
    instruction: 'Keep Redundancy & Verified Backups OFF, run "Simulate Service Outage", then try "Trigger Backup Recovery".',
  },
  {
    id: 'exp-4-harden-verify',
    number: 4,
    title: 'Apply Controls & Repeat Experiments',
    goal: 'Turn ON all 5 security controls and re-run an access attempt, edit attempt, or outage to verify deterministic protection.',
    targetPillar: 'all',
    instruction: 'Enable all 5 Security Controls (or click "Apply Recommended Controls"), then run any attack simulation again.',
  },
  {
    id: 'exp-5-compare',
    number: 5,
    title: 'Compare Before vs After System State',
    goal: 'Capture a "Before Hardening" snapshot and an "After Hardening" snapshot to measure improvement.',
    targetPillar: 'all',
    instruction: 'Click "Capture Before Snapshot" while controls are weak, harden controls, then click "Capture After Snapshot".',
  },
];

export function createInitialSimulatorState(): SimulatorPersistedState {
  const initialRecords: SimProtectedRecord[] = [
    {
      id: 'REC-101',
      owner: 'Ananya Sharma (CS-2041)',
      fieldLabel: 'Final Exam Score',
      value: '41 / 100 (F)',
      originalValue: '41 / 100 (F)',
      classification: 'Restricted',
      checksum: 'sha256:8a9f4c31e',
      tampered: false,
      tamperDetected: false,
      disclosed: false,
    },
    {
      id: 'REC-102',
      owner: 'Karthik Reddy (CS-2088)',
      fieldLabel: 'Scholarship Bank & Phone',
      value: 'Acct ****4819 | +91-98xxx-2104',
      originalValue: 'Acct ****4819 | +91-98xxx-2104',
      classification: 'Confidential',
      checksum: 'sha256:3b7d1a904',
      tampered: false,
      tamperDetected: false,
      disclosed: false,
    },
    {
      id: 'REC-103',
      owner: 'Divya Nair (CS-2115)',
      fieldLabel: 'Medical Exam Exemption',
      value: 'Approved — Extra Time (30 min)',
      originalValue: 'Approved — Extra Time (30 min)',
      classification: 'Confidential',
      checksum: 'sha256:6e2f90b7c',
      tampered: false,
      tamperDetected: false,
      disclosed: false,
    },
  ];

  return {
    controls: {
      rbacLeastPrivilege: false,
      encryptionAtRest: false,
      integrityVerification: false,
      serviceRedundancyAndRateLimit: false,
      verifiedBackups: false,
    },
    records: initialRecords,
    serviceOnline: true,
    serviceLoadPct: 24,
    eventLog: [
      {
        id: 'evt-init',
        timestamp: '09:00:00',
        actor: 'Simulator Engine',
        action: 'Environment Initialized (Weak Baseline)',
        pillar: 'system',
        outcome: 'info',
        detail:
          'Deterministic model ready. Controls start intentionally misconfigured so you can observe failures first, then harden the system.',
      },
    ],
    completedExperiments: [],
    beforeSnapshot: {
      label: 'Before Attack (Baseline)',
      capturedAt: '09:00:00',
      confidentialityHealth: 25,
      integrityHealth: 20,
      availabilityHealth: 30,
      controls: {
        rbacLeastPrivilege: false,
        encryptionAtRest: false,
        integrityVerification: false,
        serviceRedundancyAndRateLimit: false,
        verifiedBackups: false,
      },
      breachCount: 0,
      affectedRecordSummary: 'All 3 records intact (REC-101: 41/100)',
      accessDecisionSummary: 'Excessive permissions active (untested)',
      serviceStateSummary: 'Online (Single Server, 24% CPU)',
      latestEventSummary: 'Environment Initialized (Weak Baseline)',
    },
    duringSnapshot: null,
    afterSnapshot: null,
    siemAlerts: [],
    lifecycleStage: 'idle',
    socInvestigatedAlertIds: [],
    activeMissionId: 'mission-conf-guest',
    completedMissionIds: [],
  };
}

export interface TroubleshootingChallengeItem {
  id: string;
  code: string;
  title: string;
  affectedPillar: CiaPillar;
  category: string;
  symptom: BilingualText;
  configEvidence: string[];
  question: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    outcomeExplanation: string;
  }[];
  tier1Hint: string;
  tier2VisualChain: {
    brokenStep: string;
    consequence: string;
    fixedStep: string;
    fixedOutcome: string;
  };
  tier3InstructorNote: BilingualText;
  afterFixTelemetry: string;
}

export const SCENE6_TROUBLESHOOTING_CHALLENGES: TroubleshootingChallengeItem[] = [
  {
    id: 'ts-m01-01',
    code: 'TS-01',
    title: 'Excessive Access Permissions on Student Records',
    affectedPillar: 'confidentiality',
    category: 'Excessive Access Permissions',
    symptom: {
      en: 'An audit alert shows temporary campus interns are able to open and export the Registrar’s private scholarship records folder.',
      te: 'తాత్కాలిక ఇంటర్న్‌లు రిజిస్ట్రార్ యొక్క రహస్య స్కాలర్‌షిప్ ఫోల్డర్‌ను తెరిచి ఎక్స్‌పోర్ట్ చేయగలుగుతున్నట్లు ఆడిట్ అలర్ట్ వచ్చింది.',
    },
    configEvidence: [
      'Folder: /registrar/scholarships-2026',
      'Current ACL: Everyone_Authenticated = READ, EXPORT',
      'Data Classification: CONFIDENTIAL PII',
      'Role Requesting Access: Temp_Intern_Group',
    ],
    question: 'Select the corrective action that enforces Confidentiality without breaking Registrar operations:',
    options: [
      {
        id: 'a',
        label: 'Replace "Everyone_Authenticated" with Role-Based Least Privilege (Registrar_Officers only) and encrypt files at rest.',
        isCorrect: true,
        outcomeExplanation:
          'Resolved! Applying Least Privilege RBAC immediately blocks Temp_Intern_Group (HTTP 403) while keeping authorized Registrar officers working seamlessly.',
      },
      {
        id: 'b',
        label: 'Shut down the entire campus portal server permanently so nobody can log in.',
        isCorrect: false,
        outcomeExplanation:
          'Incorrect: Taking the whole portal offline destroys Availability for authorized users instead of fixing the permission misconfiguration.',
      },
      {
        id: 'c',
        label: 'Add a second web server behind a load balancer to handle more downloads.',
        isCorrect: false,
        outcomeExplanation:
          'Incorrect: Load balancing improves Availability, not Confidentiality. Interns would still download private records even faster!',
      },
    ],
    tier1Hint: 'Look at the Current ACL line in the evidence. Who currently has READ/EXPORT access, and who actually needs it?',
    tier2VisualChain: {
      brokenStep: 'ACL: Everyone_Authenticated = READ',
      consequence: 'Temp_Intern_Group reads Confidential PII (Confidentiality Failure)',
      fixedStep: 'ACL: Registrar_Officers = READ + AES-256 Encryption',
      fixedOutcome: 'Intern Blocked (403) | Registrar Authorized (200 OK)',
    },
    tier3InstructorNote: {
      en: 'Instructor Walkthrough: Whenever unauthorized roles can view private data, fix the access-control list using Least Privilege (RBAC) rather than shutting down availability or scaling servers.',
      te: 'బోధకుడి సూచన: అనధికార వ్యక్తులకు ప్రైవేట్ డేటా కనిపిస్తున్నప్పుడు, సిస్టమ్‌ను ఆపేయకుండా లీస్ట్ ప్రివిలేజ్ (RBAC) ద్వారా అర్హత గల పాత్రలకు మాత్రమే అనుమతి ఇవ్వండి.',
    },
    afterFixTelemetry: 'ACL Updated: Registrar_Officers=READ | Temp_Intern_Group -> 403 FORBIDDEN | Confidentiality Health: 100%',
  },
  {
    id: 'ts-m01-02',
    code: 'TS-02',
    title: 'Weak Access Restrictions on Admin Console',
    affectedPillar: 'confidentiality',
    category: 'Weak Access Restrictions',
    symptom: {
      en: 'Multiple staff share one generic "admin" account with a weak password and no Multi-Factor Authentication; suspicious logins occurred at 2:15 AM from an unknown location.',
      te: 'అనేక మంది సిబ్బంది MFA లేని ఒకే "admin" ఖాతాను ఉపయోగిస్తున్నారు; రాత్రి 2:15 కు తెలియని ప్రదేశం నుండి లాగిన్ జరిగింది.',
    },
    configEvidence: [
      'Account: shared_admin (used by 6 staff members)',
      'Password Policy: Minimum 6 chars, no lockout',
      'MFA Status: DISABLED',
      'Audit Log: Unable to identify which employee logged in at 02:15 UTC',
    ],
    question: 'Which corrective measure resolves both weak access restrictions and missing individual accountability?',
    options: [
      {
        id: 'a',
        label: 'Increase server RAM and bandwidth so the admin console loads faster.',
        isCorrect: false,
        outcomeExplanation: 'Incorrect: Hardware upgrades do not stop unauthorized credential abuse.',
      },
      {
        id: 'b',
        label: 'Disable shared logins, provision named individual admin accounts, enforce strong password policy + MFA, and enable login lockout.',
        isCorrect: true,
        outcomeExplanation:
          'Resolved! Named accounts restore accountability, and MFA + lockout block unauthorized remote credential reuse.',
      },
      {
        id: 'c',
        label: 'Hide the admin console link from the homepage menu without changing passwords.',
        isCorrect: false,
        outcomeExplanation:
          'Incorrect: "Security through obscurity" fails immediately if an attacker already knows the URL.',
      },
    ],
    tier1Hint: 'Notice two problems in the evidence: no MFA/lockout AND a shared account that prevents tracing who logged in.',
    tier2VisualChain: {
      brokenStep: 'Shared Admin Password + No MFA',
      consequence: 'Attacker logs in at 2:15 AM untraceably (Confidentiality & Accountability Failure)',
      fixedStep: 'Individual Accounts + Mandatory MFA + Lockout',
      fixedOutcome: 'Stolen password alone blocked by MFA; every action tied to one real person',
    },
    tier3InstructorNote: {
      en: 'Instructor Walkthrough: Shared administrative accounts violate least privilege and accountability. Always issue individual accounts protected by MFA.',
      te: 'బోధకుడి సూచన: అందరూ ఒకే అడ్మిన్ ఖాతా వాడకూడదు. ప్రతి ఒక్కరికీ వ్యక్తిగత ఖాతా మరియు తప్పనిసరి MFA అమలు చేయాలి.',
    },
    afterFixTelemetry: 'Shared Admin Disabled | Named Accounts + MFA Enforced | Unknown 02:15 Login Blocked',
  },
  {
    id: 'ts-m01-03',
    code: 'TS-03',
    title: 'Missing Integrity Checks on Grade Submissions',
    affectedPillar: 'integrity',
    category: 'Missing Integrity Checks',
    symptom: {
      en: 'After semester grades were uploaded, two students noticed their marks differed from their verified answer sheets, yet the database showed zero alerts or modification history.',
      te: 'సెమిస్టర్ మార్కులు అప్‌లోడ్ చేసిన తర్వాత ఇద్దరు విద్యార్థుల మార్కులు మారిపోయాయి, కానీ డేటాబేస్‌లో ఎటువంటి అలర్ట్ లేదా చరిత్ర లేదు.',
    },
    configEvidence: [
      'Table: exam_grades',
      'Row Checksum / SHA-256 Verification: OFF',
      'Immutable Change Audit Log: DISABLED',
      'Approval Workflow for Post-Submission Edits: NONE',
    ],
    question: 'What corrective control directly protects and verifies record Integrity?',
    options: [
      {
        id: 'a',
        label: 'Enable cryptographic hash/checksum verification, immutable edit audit logs, and dual-approval for post-submission grade changes.',
        isCorrect: true,
        outcomeExplanation:
          'Resolved! Any unauthorized alteration now triggers an immediate hash mismatch alert and is blocked without dual approval.',
      },
      {
        id: 'b',
        label: 'Turn on website gzip compression to shrink HTTP page sizes.',
        isCorrect: false,
        outcomeExplanation: 'Incorrect: Compression speeds up web transfer but does not detect or stop record tampering.',
      },
      {
        id: 'c',
        label: 'Allow students to download their grades only on campus Wi-Fi.',
        isCorrect: false,
        outcomeExplanation: 'Incorrect: Restricting read location does not protect database rows from unauthorized modification.',
      },
    ],
    tier1Hint: 'Look at why the change went completely unnoticed: Checksum Verification and Audit Logging are both OFF.',
    tier2VisualChain: {
      brokenStep: 'Checksum: OFF + Audit Log: DISABLED',
      consequence: 'Silent grade tampering goes undetected (Integrity Failure)',
      fixedStep: 'SHA-256 Checksum + Immutable Audit Trail + Approval Gate',
      fixedOutcome: 'Unauthorized edit blocked & logged immediately with exact actor timestamp',
    },
    tier3InstructorNote: {
      en: 'Instructor Walkthrough: Integrity requires both prevention (write approvals) and detection (cryptographic hashes and immutable audit logs).',
      te: 'బోధకుడి సూచన: సమగ్రతను కాపాడటానికి అనధికార మార్పులను నిరోధించడంతో పాటు, హాష్ తనిఖీలు మరియు ఆడిట్ లాగ్స్ తప్పనిసరి.',
    },
    afterFixTelemetry: 'SHA-256 Row Verification: ACTIVE | Immutable Audit Log: ON | Tamper Detection: Real-Time',
  },
  {
    id: 'ts-m01-04',
    code: 'TS-04',
    title: 'Inadequate Backup Strategy After Database Corruption',
    affectedPillar: 'availability',
    category: 'Inadequate Backup Strategy',
    symptom: {
      en: 'A storage drive failure corrupts the live attendance server. When IT tries to restore data, they discover the only backup was stored on the exact same failed drive and was never tested.',
      te: 'స్టోరేజ్ డ్రైవ్ విఫలమై సర్వర్ దెబ్బతింది. పునరుద్ధరించడానికి ప్రయత్నిస్తే బ్యాకప్ కూడా అదే డ్రైవ్‌లో ఉండి పాడైపోయింది.',
    },
    configEvidence: [
      'Primary DB Location: /dev/sda1 (Server-01)',
      'Backup Destination: /dev/sda1/backups (Same disk!)',
      'Offsite / Offline Copy: NONE',
      'Last Restore Verification Test: NEVER',
    ],
    question: 'Choose the corrective backup architecture to guarantee reliable Availability and recovery:',
    options: [
      {
        id: 'a',
        label: 'Keep backups on the same disk but compress them into a password-protected ZIP file.',
        isCorrect: false,
        outcomeExplanation:
          'Incorrect: A ZIP file on a dead disk is still lost! Physical/logical separation is required.',
      },
      {
        id: 'b',
        label: 'Implement the 3-2-1 backup strategy (separate media + offline/offsite immutable copy) with scheduled restore drills.',
        isCorrect: true,
        outcomeExplanation:
          'Resolved! Independent offsite/offline backups and periodic restore tests ensure rapid, trustworthy recovery from disk failure or ransomware.',
      },
      {
        id: 'c',
        label: 'Require students to change their passwords every 30 days.',
        isCorrect: false,
        outcomeExplanation: 'Incorrect: Password rotation does not recover a failed storage disk.',
      },
    ],
    tier1Hint: 'Why did the backup fail at the exact same moment as the live database?',
    tier2VisualChain: {
      brokenStep: 'Live DB + Backup on Same Disk (/dev/sda1) + Never Tested',
      consequence: 'Single disk crash destroys both production & backup (Availability Failure)',
      fixedStep: '3-2-1 Backup Strategy (Separate Offsite/Offline Copy + Restore Drills)',
      fixedOutcome: 'Clean recovery completed within Recovery Time Objective (RTO)',
    },
    tier3InstructorNote: {
      en: 'Instructor Walkthrough: A backup stored on the same machine—or never tested for restoration—is not a real backup. Use 3-2-1 backups with an offline copy.',
      te: 'బోధకుడి సూచన: అదే డిస్క్‌లో ఉన్న బ్యాకప్ లేదా ఎప్పుడూ పరీక్షించని బ్యాకప్ అసలు బ్యాకప్ కాదు. 3-2-1 పద్ధతిలో ఆఫ్‌లైన్ బ్యాకప్ ఉంచి పరీక్షించాలి.',
    },
    afterFixTelemetry: '3-2-1 Offsite Immutable Backups: ACTIVE | Last Restore Drill: PASS (12 min RTO)',
  },
  {
    id: 'ts-m01-05',
    code: 'TS-05',
    title: 'Insufficient Service Recovery & Redundancy Controls',
    affectedPillar: 'availability',
    category: 'Insufficient Service Recovery Controls',
    symptom: {
      en: 'During peak course enrollment, a surge of automated bot requests and student logins knocks the single unprotected web server offline for 2 hours.',
      te: 'కోర్సు రిజిస్ట్రేషన్ సమయంలో ఆటోమేటెడ్ బాట్ ట్రాఫిక్ వల్ల రక్షణ లేని ఒకే వెబ్ సర్వర్ 2 గంటల పాటు ఆగిపోయింది.',
    },
    configEvidence: [
      'Web Server Count: 1 (Single Point of Failure)',
      'Load Balancer / Auto-Failover: NONE',
      'Rate Limiting / Anti-DDoS Filtering: DISABLED',
      'Current Status: 503 Service Unavailable (CPU 100%)',
    ],
    question: 'Select the best corrective action to restore and protect service Availability:',
    options: [
      {
        id: 'a',
        label: 'Enable request rate limiting / anti-DDoS filtering and deploy redundant application nodes behind a load balancer with automated failover.',
        isCorrect: true,
        outcomeExplanation:
          'Resolved! Rate limiting absorbs abusive bot floods while redundant load-balanced servers keep authorized students online.',
      },
      {
        id: 'b',
        label: 'Encrypt the homepage logo image using AES-256.',
        isCorrect: false,
        outcomeExplanation: 'Incorrect: Encrypting images does not mitigate a traffic flood or single point of failure.',
      },
      {
        id: 'c',
        label: 'Email students asking them to wait until next week.',
        isCorrect: false,
        outcomeExplanation: 'Incorrect: That accepts downtime instead of resolving the technical availability flaw.',
      },
    ],
    tier1Hint: 'Notice two Availability weaknesses in the config: single server (no failover) AND no rate limiting against traffic floods.',
    tier2VisualChain: {
      brokenStep: 'Single Server + No Rate Limit',
      consequence: 'Traffic spike hits 100% CPU -> 503 Outage (Availability Failure)',
      fixedStep: 'Rate Limiting + Load Balancer + Redundant Nodes',
      fixedOutcome: 'Malicious flood throttled; healthy nodes serve all legitimate users smoothly',
    },
    tier3InstructorNote: {
      en: 'Instructor Walkthrough: Availability requires removing single points of failure (redundancy + failover) and protecting capacity against floods (rate limiting/DDoS filtering).',
      te: 'బోధకుడి సూచన: లభ్యత కోసం ఒకే సర్వర్‌పై ఆధారపడకుండా లోడ్ బ్యాలెన్సర్ + అదనపు సర్వర్లు మరియు ట్రాఫిక్ ఫిల్టరింగ్ (రేట్ లిమిటింగ్) తప్పనిసరి.',
    },
    afterFixTelemetry: 'Rate Limiting: ACTIVE | Load Balancer: 2/2 Healthy Nodes | Availability Uptime: 99.98%',
  },
];

export interface InterviewQuestionItem {
  id: string;
  level: 'Beginner' | 'Intermediate' | 'Scenario-based';
  question: string;
  expectedAnswer: BilingualText;
  explanation: string;
  industryRelevance: string;
  commonMistakes: string[];
  followUpQuestion: string;
  followUpTip: string;
}

export const SCENE7_INTERVIEW_QUESTIONS: InterviewQuestionItem[] = [
  // Beginner
  {
    id: 'int-b1',
    level: 'Beginner',
    question: 'What is information security?',
    expectedAnswer: {
      en: 'Information security is the practice of protecting information and information systems from unauthorized access, use, disclosure, disruption, modification, or destruction—ensuring Confidentiality, Integrity, and Availability.',
      te: 'సమాచార భద్రత అంటే అనధికార ప్రవేశం, లీక్, మార్పు, అంతరాయం లేదా నాశనం నుండి సమాచారాన్ని మరియు సిస్టమ్‌లను రక్షించి గోప్యత, సమగ్రత మరియు లభ్యతను కాపాడటం.',
    },
    explanation:
      'Keep the definition structured around what is protected (digital, paper, and spoken information + the systems handling it) and the three core goals (CIA).',
    industryRelevance:
      'Every entry-level SOC Analyst, GRC Analyst, and Junior Pentester interview opens by checking whether you understand the core mission of security beyond just tools.',
    commonMistakes: [
      'Saying information security is "just installing antivirus or firewalls" (tools are controls, not the definition).',
      'Forgetting that information security covers physical records and human processes too, not only computers.',
    ],
    followUpQuestion: 'How is Information Security slightly broader than Cybersecurity?',
    followUpTip: 'Mention that Information Security protects data in all forms (digital + physical paper files), while Cybersecurity focuses specifically on digital/networked environments.',
  },
  {
    id: 'int-b2',
    level: 'Beginner',
    question: 'Explain the CIA Triad.',
    expectedAnswer: {
      en: 'The CIA Triad is the foundational security model made of three pillars: Confidentiality (only authorized users can access data), Integrity (data stays accurate and unaltered), and Availability (data and systems remain accessible when authorized users need them).',
      te: 'CIA త్రయం అనేది సమాచార భద్రతకు మూల స్తంభం: గోప్యత (అర్హులు మాత్రమే చూడటం), సమగ్రత (డేటా ఖచ్చితంగా మారకుండా ఉండటం), మరియు లభ్యత (అవసరమైనప్పుడు సేవలు పనిచేయడం).',
    },
    explanation:
      'Give a crisp one-line definition for each letter and tie it to a 10-second real-world example like an online banking or university portal.',
    industryRelevance:
      'Incident response triage, risk assessments, and compliance frameworks (ISO 27001, NIST) categorize impact using the CIA Triad.',
    commonMistakes: [
      'Confusing Confidentiality with Integrity (reading vs modifying).',
      'Reciting the three words without explaining how they balance against each other in real organizations.',
    ],
    followUpQuestion: 'Can tightening Confidentiality sometimes reduce Availability? Give an example.',
    followUpTip: 'Yes—overly strict login lockouts or complex access gates can slow down emergency room doctors if poorly designed.',
  },
  {
    id: 'int-b3',
    level: 'Beginner',
    question: 'What is confidentiality?',
    expectedAnswer: {
      en: 'Confidentiality is the security property ensuring that sensitive information is disclosed only to authorized individuals, entities, or processes, and protected from unauthorized viewing or eavesdropping.',
      te: 'గోప్యత అంటే సున్నితమైన సమాచారం అధికారం ఉన్న వ్యక్తులకు మాత్రమే కనిపించి, అనధికార వ్యక్తులకు లీక్ కాకుండా రక్షించడం.',
    },
    explanation:
      'Emphasize authorization ("only those who have permission and need-to-know") and name 2–3 controls like encryption, RBAC, and MFA.',
    industryRelevance:
      'Central to privacy compliance (GDPR, HIPAA, DPDP) and preventing costly data breaches.',
    commonMistakes: [
      'Assuming encryption alone solves confidentiality—if an authorized user’s password is weak or permissions are overly broad, encrypted data still leaks once decrypted.',
    ],
    followUpQuestion: 'What is the difference between protecting confidentiality at rest vs in transit?',
    followUpTip: 'At rest protects stored disks/databases (e.g., AES-256); in transit protects network traffic moving across wires/Wi-Fi (e.g., TLS 1.3).',
  },
  // Intermediate
  {
    id: 'int-i1',
    level: 'Intermediate',
    question: 'Explain the difference between integrity and availability.',
    expectedAnswer: {
      en: 'Integrity ensures data is accurate, complete, and untampered with, whereas Availability ensures systems and data are reachable and operational whenever authorized users need them. A system can be online (Available) while serving corrupted data (Integrity failed), or accurate (Integrity intact) while offline (Availability failed).',
      te: 'సమగ్రత అంటే డేటా ఖచ్చితంగా మరియు మారకుండా ఉండటం; లభ్యత అంటే అవసరమైనప్పుడు సిస్టమ్ అందుబాటులో ఉండటం. ఒక సిస్టమ్ ఆన్‌లైన్‌లో ఉండి తప్పు డేటా చూపిస్తే సమగ్రత విఫలమైనట్లు; డేటా సరిగ్గా ఉండి సర్వర్ ఆగిపోతే లభ్యత విఫలమైనట్లు.',
    },
    explanation:
      'Contrasting the two failure states ("online but tampered" vs "accurate but unreachable") proves deep conceptual mastery.',
    industryRelevance:
      'SOC teams prioritize different containment playbooks depending on whether an incident corrupts data integrity (requires forensic rollback) or disrupts availability (requires failover/DDoS mitigation).',
    commonMistakes: [
      'Treating ransomware as only an Integrity issue—ransomware primarily breaks Availability by locking users out of systems (and often threatens Confidentiality via double extortion).',
    ],
    followUpQuestion: 'If a backup restores corrupted data quickly, which property succeeded and which failed?',
    followUpTip: 'Availability recovered, but Integrity failed because the backup itself contained tampered/corrupted data.',
  },
  {
    id: 'int-i2',
    level: 'Intermediate',
    question: 'Give an example of an integrity failure.',
    expectedAnswer: {
      en: 'An example of an integrity failure is an unauthorized person modifying a student’s exam grade from 41 to 94 in a university database, or an attacker altering the destination bank account number during an electronic transfer—destroying trust in the accuracy of the record.',
      te: 'విశ్వవిద్యాలయ డేటాబేస్‌లో పరీక్ష మార్కులను 41 నుండి 94 కు అనుమతి లేకుండా మార్చడం, లేదా బ్యాంక్ బదిలీలో ఖాతా సంఖ్యను మార్చడం సమగ్రత వైఫల్యానికి ఉదాహరణ.',
    },
    explanation:
      'Anchor your answer in a concrete before-and-after record change and explain how SHA-256 hashing, write permissions, and audit trails prevent or detect it.',
    industryRelevance:
      'Employers test whether you can spot subtle data-tampering risks in supply chains, financial ledgers, and CI/CD pipelines.',
    commonMistakes: [
      'Giving a data-leak example (which is Confidentiality) instead of a modification/corruption example.',
    ],
    followUpQuestion: 'How would a cryptographic hash like SHA-256 detect that tampering?',
    followUpTip: 'Even a single character change produces a completely different SHA-256 digest (avalanche effect), immediately flagging a mismatch.',
  },
  {
    id: 'int-i3',
    level: 'Intermediate',
    question: 'Which controls help protect confidentiality?',
    expectedAnswer: {
      en: 'Key confidentiality controls include Encryption (AES-256 at rest, TLS 1.3 in transit), Role-Based Access Control (RBAC) with Least Privilege, Multi-Factor Authentication (MFA), Network Segmentation, Data Classification, and Data Loss Prevention (DLP).',
      te: 'గోప్యతను రక్షించే ముఖ్య నియంత్రణలు: ఎన్‌క్రిప్షన్ (AES-256, TLS), లీస్ట్ ప్రివిలేజ్ RBAC, మల్టీ-ఫ్యాక్టర్ ఆథెంటికేషన్ (MFA), నెట్‌వర్క్ సెగ్మెంటేషన్ మరియు DLP.',
    },
    explanation:
      'Group controls into layers (Identity/Access + Cryptography + Monitoring) to demonstrate Defense-in-Depth thinking.',
    industryRelevance:
      'Security architects and pentesters evaluate whether organizations rely on a single control or layered safeguards.',
    commonMistakes: [
      'Naming only "passwords" or only "encryption" without mentioning access permissions (Least Privilege) and MFA.',
    ],
    followUpQuestion: 'Why is Principle of Least Privilege important even when strong encryption is enabled?',
    followUpTip: 'Because authorized applications automatically decrypt data for logged-in users; Least Privilege restricts which users can request that decryption.',
  },
  // Scenario-based
  {
    id: 'int-s1',
    level: 'Scenario-based',
    question: 'An employee accesses records without authorization. What security property is affected?',
    expectedAnswer: {
      en: 'Confidentiality is primarily affected because an unauthorized person viewed restricted records. I would also check audit logs to verify whether any records were modified (Integrity) or copied outside the organization, then revoke excessive permissions and investigate how access was gained.',
      te: 'అనధికార వ్యక్తి రహస్య రికార్డులను చూసినందున ప్రధానంగా గోప్యత (Confidentiality) ప్రభావితమైంది. అలాగే ఏవైనా మార్పులు జరిగాయా (సమగ్రత) అని ఆడిట్ లాగ్స్ తనిఖీ చేసి, అదనపు అనుమతులను వెంటనే తొలగించాలి.',
    },
    explanation:
      'Answer the primary pillar clearly first ("Confidentiality"), then show maturity by checking for secondary Integrity impact and fixing the root permission gap.',
    industryRelevance:
      'Insider threat and excessive-permission alerts are among the most common Tier-1 SOC triage tickets.',
    commonMistakes: [
      'Stopping after one word ("Confidentiality") without explaining containment or checking if records were also altered.',
    ],
    followUpQuestion: 'What preventative control stops this from happening again?',
    followUpTip: 'Enforce Role-Based Access Control (RBAC), periodic access reviews, and automated alerts on bulk record access.',
  },
  {
    id: 'int-s2',
    level: 'Scenario-based',
    question: 'A database record is modified without approval. How would you investigate?',
    expectedAnswer: {
      en: 'This is an Integrity incident. First, preserve evidence and check database audit logs, access logs, and application logs to identify who made the change, from where, and when. Second, compare checksums/backups to determine the exact original value and check if other rows were altered. Third, contain the compromised account or bug, restore verified data from a clean backup, and enforce integrity controls.',
      te: 'ఇది సమగ్రత సంఘటన. ముందుగా డేటాబేస్ మరియు యాక్సెస్ ఆడిట్ లాగ్స్ ద్వారా మార్పు ఎవరు, ఎప్పుడు చేశారో గుర్తించాలి. తర్వాత క్లీన్ బ్యాకప్/చెక్‌సమ్‌తో అసలు విలువను పోల్చి, లోపాన్ని సరిదిద్ది డేటాను పునరుద్ధరించాలి.',
    },
    explanation:
      'Follow a calm, structured incident response flow: Identify → Preserve Evidence → Scope Impact → Contain → Restore Verified Data → Harden.',
    industryRelevance:
      'Interviewers use this question to separate memorizers from candidates who can actually run an investigation without destroying forensic evidence.',
    commonMistakes: [
      'Immediately overwriting the database without saving logs or checking whether other rows were also tampered with.',
    ],
    followUpQuestion: 'What if the database had no audit logging enabled?',
    followUpTip: 'Correlate web server access logs, firewall/VPN logs, and compare live rows against the last verified offline backup to reconstruct the window of compromise.',
  },
  {
    id: 'int-s3',
    level: 'Scenario-based',
    question: 'A critical application is unavailable. What would you check first?',
    expectedAnswer: {
      en: 'This is an Availability incident. First, verify scope and health status (is it down for all users or one network?) and inspect monitoring dashboards for server CPU/memory exhaustion, network/DNS issues, recent deployments, or abnormal traffic floods (DoS/DDoS). Then initiate failover or traffic mitigation while keeping stakeholders updated.',
      te: 'ఇది లభ్యత సంఘటన. ముందుగా ఇది అందరికీ ఆగిందా లేక ఒక నెట్‌వర్క్‌కేనా అని నిర్ధారించుకోవాలి. సర్వర్ CPU/మెమరీ, ఇటీవలి అప్‌డేట్లు, DNS/నెట్‌వర్క్ మరియు అసాధారణ ట్రాఫిక్ (DDoS) ను తనిఖీ చేసి ఫెయిల్‌ఓవర్ ప్రారంభించాలి.',
    },
    explanation:
      'Show balanced troubleshooting: check operational causes (recent bad patch, server crash, DNS/power) alongside security causes (DDoS, ransomware).',
    industryRelevance:
      'Production outages require fast, methodical triage—jumping straight to "we are being hacked" without checking telemetry wastes precious recovery minutes.',
    commonMistakes: [
      'Assuming every outage is a DDoS attack without checking server health, recent config changes, or DNS/network connectivity.',
    ],
    followUpQuestion: 'Once service is restored, what post-incident step prevents a repeat outage?',
    followUpTip: 'Conduct a Root Cause Analysis (RCA) and add missing redundancy, rate limiting, or tested automated failover.',
  },
];

export const DEFAULT_ASSESSMENT_QUESTIONS: PilotQuizQuestion[] = [
  {
    id: 'q1',
    type: 'mcq',
    topic: 'Confidentiality',
    prompt: {
      en: 'Which element of the CIA Triad ensures that sensitive records can be accessed ONLY by authorized individuals?',
      te: 'సున్నితమైన రికార్డులను అధికారం ఉన్న వ్యక్తులు మాత్రమే చూడగలరని నిర్ధారించే CIA త్రయ భాగం ఏది?',
    },
    options: ['Availability', 'Confidentiality', 'Integrity', 'Redundancy'],
    correctIndex: 1,
    explanation: {
      en: 'Confidentiality restricts access to authorized individuals using controls such as RBAC, MFA, and encryption.',
      te: 'గోప్యత (Confidentiality) రహస్య సమాచారాన్ని అధికారం ఉన్న వ్యక్తులకు మాత్రమే పరిమితం చేస్తుంది.',
    },
    revisionSceneId: 'scene-3-cia-triad',
    revisionNote: 'Review Scene 3 — Confidentiality on the Interactive CIA Triad.',
  },
  {
    id: 'q2',
    type: 'mcq',
    topic: 'Integrity',
    prompt: {
      en: 'Which security control is specifically designed to detect whether a file or database record has been silently modified?',
      te: 'ఒక ఫైల్ లేదా డేటాబేస్ రికార్డు రహస్యంగా మార్చబడిందో లేదో గుర్తించడానికి ప్రత్యేకంగా ఉపయోగించే నియంత్రణ ఏది?',
    },
    options: [
      'Uninterruptible Power Supply (UPS)',
      'Cryptographic Hash / Checksum Verification (e.g., SHA-256)',
      'Load Balancing across two web servers',
      'Hiding a menu button in the browser',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Cryptographic hashes (like SHA-256) change completely if even one bit is modified, making them a primary Integrity verification control.',
      te: 'SHA-256 వంటి క్రిప్టోగ్రాఫిక్ హాష్ తనిఖీలు చిన్న మార్పు జరిగినా వెంటనే గుర్తిస్తాయి.',
    },
    revisionSceneId: 'scene-5-simulator',
    revisionNote: 'Experiment with Integrity Verification in Scene 5 — Simulator.',
  },
  {
    id: 'q3',
    type: 'classification',
    topic: 'Availability',
    prompt: {
      en: 'Classify this incident: During university final exams, a flood of fake requests overwhelms the unprotected exam server so 3,000 legitimate students see "503 Service Unavailable".',
      te: 'వర్గీకరించండి: ఫైనల్ పరీక్షల సమయంలో నకిలీ ట్రాఫిక్ దాడితో సర్వర్ ఆగిపోయి 3,000 మంది విద్యార్థులకు 503 ఎర్రర్ కనిపించింది.',
    },
    scenarioContext: 'No student records were stolen or modified during the outage.',
    options: [
      'Confidentiality failure',
      'Integrity failure',
      'Availability failure',
      'Not an information security incident',
    ],
    correctIndex: 2,
    explanation: {
      en: 'Because authorized users cannot access a critical service when required, this is an Availability failure.',
      te: 'అర్హత గల వినియోగదారులకు అవసరమైనప్పుడు సేవ అందుబాటులో లేదు, కాబట్టి ఇది లభ్యత (Availability) వైఫల్యం.',
    },
    revisionSceneId: 'scene-2-incidents',
    revisionNote: 'Replay Incident C in Scene 2 — Three Security Incidents.',
  },
  {
    id: 'q4',
    type: 'classification',
    topic: 'Integrity',
    prompt: {
      en: 'Classify this incident: An unauthorized user alters a patient’s medication dose from 5 mg to 50 mg inside a hospital pharmacy database.',
      te: 'వర్గీకరించండి: అనధికార వ్యక్తి ఆసుపత్రి డేటాబేస్‌లో రోగి మందు మోతాదును 5 mg నుండి 50 mg గా మార్చాడు.',
    },
    options: [
      'Confidentiality failure',
      'Integrity failure',
      'Availability failure',
      'Network latency failure',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Unauthorized modification destroys the accuracy and safety of the medical record—a critical Integrity failure.',
      te: 'అనధికార మార్పు వైద్య రికార్డు ఖచ్చితత్వాన్ని నాశనం చేసింది—ఇది సమగ్రత (Integrity) వైఫల్యం.',
    },
    revisionSceneId: 'scene-4-classify',
    revisionNote: 'Practice Incident Classification in Scene 4.',
  },
  {
    id: 'q5',
    type: 'classification',
    topic: 'Confidentiality',
    prompt: {
      en: 'Classify this incident: A misconfigured cloud folder allows any logged-in guest to download private student phone numbers and scholarship bank details.',
      te: 'వర్గీకరించండి: తప్పు అనుమతుల వల్ల గెస్ట్ ఖాతా ద్వారా విద్యార్థుల ఫోన్ నంబర్లు మరియు బ్యాంక్ వివరాలు డౌన్‌లోడ్ అయ్యాయి.',
    },
    options: [
      'Confidentiality failure',
      'Integrity failure',
      'Availability failure',
      'Backup strategy failure',
    ],
    correctIndex: 0,
    explanation: {
      en: 'Unauthorized disclosure of private records directly violates Confidentiality.',
      te: 'వ్యక్తిగత రికార్డులు అనధికార వ్యక్తులకు బహిర్గతం కావడం గోప్యత (Confidentiality) ఉల్లంఘన.',
    },
    revisionSceneId: 'scene-2-incidents',
    revisionNote: 'Replay Incident A in Scene 2 — Three Security Incidents.',
  },
  {
    id: 'q6',
    type: 'scenario',
    topic: 'Security Controls & Response',
    prompt: {
      en: 'In the simulator, you enabled Encryption at Rest, but left RBAC Least Privilege turned OFF. Why can a logged-in Guest account still view confidential records through the web portal?',
      te: 'సిమ్యులేటర్‌లో ఎన్‌క్రిప్షన్ ఆన్ చేసి, RBAC ఆఫ్‌లో ఉంచితే గెస్ట్ ఖాతా ఇంకా ప్రైవేట్ రికార్డులను ఎందుకు చూడగలుగుతుంది?',
    },
    scenarioContext: 'The web application automatically decrypts records for any authenticated session permitted by its access rules.',
    options: [
      'Encryption only works on weekends',
      'Because the application decrypts data for any role its permission rules allow—RBAC Least Privilege is still required',
      'Because Availability controls were turned off',
      'Because SHA-256 hashing deletes encryption keys',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Encryption protects stored disks from theft, but Role-Based Access Control (RBAC) controls which logged-in application roles are allowed to view decrypted records.',
      te: 'ఎన్‌క్రిప్షన్ డిస్క్ దొంగతనం నుండి రక్షిస్తుంది, కానీ పోర్టల్‌లో ఎవరు ఏ డేటా చూడవచ్చో RBAC నియంత్రిస్తుంది.',
    },
    revisionSceneId: 'scene-5-simulator',
    revisionNote: 'Test RBAC vs Encryption inside Scene 5 — Simulator.',
  },
  {
    id: 'q7',
    type: 'decision',
    topic: 'Security Controls & Response',
    prompt: {
      en: 'Decision Making: A hospital stores its only database backup inside a folder on the exact same hard drive as the live database. What is the strongest corrective decision?',
      te: 'నిర్ణయం: ఆసుపత్రి తన ఏకైక బ్యాకప్‌ను లైవ్ డేటాబేస్ ఉన్న అదే హార్డ్ డ్రైవ్‌లో నిల్వ చేస్తోంది. ఉత్తమ పరిష్కారం ఏది?',
    },
    options: [
      'Rename the backup folder to "hidden_backup"',
      'Implement separate offsite/offline immutable backups (3-2-1 strategy) and run regular restore tests',
      'Disable login passwords so staff recover faster',
      'Stop taking backups to save disk space',
    ],
    correctIndex: 1,
    explanation: {
      en: 'A backup on the same disk dies alongside the primary drive. Offsite/offline immutable backups plus restore drills guarantee real Availability recovery.',
      te: 'అదే డిస్క్‌లో ఉన్న బ్యాకప్ డ్రైవ్ క్రాష్ అయితే పోతుంది. ఆఫ్‌సైట్/ఆఫ్‌లైన్ 3-2-1 బ్యాకప్‌లు మరియు రిస్టోర్ పరీక్షలు అవసరం.',
    },
    revisionSceneId: 'scene-6-troubleshoot',
    revisionNote: 'Review Challenge TS-04 in Scene 6 — Troubleshooting.',
  },
  {
    id: 'q8',
    type: 'decision',
    topic: 'Integrity',
    prompt: {
      en: 'Decision Making: You discover an unauthorized edit to a financial record in production. What should be your FIRST investigative discipline?',
      te: 'నిర్ణయం: ప్రొడక్షన్ డేటాబేస్‌లో అనధికార మార్పును గుర్తించారు. మీ మొదటి దర్యాప్తు చర్య ఏమిటి?',
    },
    options: [
      'Immediately delete all audit logs to hide the mistake',
      'Preserve audit logs, identify who/how the change occurred, verify scope against clean checksums/backups, then contain and restore',
      'Turn off the internet router permanently without checking logs',
      'Ignore it if only one number changed',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Preserving evidence and scoping the unauthorized modification ensures you fix the root cause and restore trusted data cleanly.',
      te: 'ఆడిట్ లాగ్స్ భద్రపరిచి, మార్పు ఎలా జరిగిందో గుర్తించి, క్లీన్ బ్యాకప్ నుండి పునరుద్ధరించడం సరైన విధానం.',
    },
    revisionSceneId: 'scene-7-interview',
    revisionNote: 'Review Scenario Question 2 in Scene 7 — Interview Prep.',
  },
  {
    id: 'q9',
    type: 'scenario',
    topic: 'Availability',
    prompt: {
      en: 'A company’s payroll database is 100% accurate and fully encrypted, but the cloud server crashes for 8 hours on salary day because there is no failover node. Which CIA property failed?',
      te: 'పేరోల్ డేటాబేస్ 100% ఖచ్చితంగా మరియు ఎన్‌క్రిప్ట్ అయి ఉంది, కానీ ఫెయిల్‌ఓవర్ లేక జీతాల రోజున 8 గంటలు ఆగిపోయింది. ఏ CIA లక్షణం విఫలమైంది?',
    },
    options: [
      'Confidentiality only',
      'Integrity only',
      'Availability',
      'None of the CIA Triad properties',
    ],
    correctIndex: 2,
    explanation: {
      en: 'Even when Confidentiality and Integrity remain intact, an unreachable system during business-critical hours is an Availability failure.',
      te: 'గోప్యత మరియు సమగ్రత బాగున్నా, అవసరమైన సమయంలో సిస్టమ్ పనిచేయకపోవడం లభ్యత (Availability) వైఫల్యం.',
    },
    revisionSceneId: 'scene-3-cia-triad',
    revisionNote: 'Review Scene 3 — Availability & Scene 7 Intermediate Question 1.',
  },
  {
    id: 'q10',
    type: 'decision',
    topic: 'Security Controls & Response',
    prompt: {
      en: 'Decision Making: Six administrators currently share one "admin" username without MFA. Which improvement fixes both unauthorized access risk and missing accountability?',
      te: 'నిర్ణయం: ఆరుగురు అడ్మిన్లు MFA లేకుండా ఒకే "admin" ఖాతా వాడుతున్నారు. సరైన పరిష్కారం ఏది?',
    },
    options: [
      'Write the shared password on a sticky note inside the server room',
      'Issue individual named admin accounts with Least Privilege and enforce Multi-Factor Authentication (MFA)',
      'Increase network bandwidth to 10 Gbps',
      'Remove all database checksums',
    ],
    correctIndex: 1,
    explanation: {
      en: 'Individual named accounts tie every action to a specific person, while MFA blocks stolen-password attacks.',
      te: 'వ్యక్తిగత ఖాతాలు జవాబుదారీతనాన్ని ఇస్తాయి, MFA దొంగిలించిన పాస్‌వర్డ్ దాడులను అడ్డుకుంటుంది.',
    },
    revisionSceneId: 'scene-6-troubleshoot',
    revisionNote: 'Review Challenge TS-02 in Scene 6 — Troubleshooting.',
  },
];

export function createInitialStudioConfig(): PilotStudioConfig {
  return {
    selectedOrgPreset: 'university',
    customOrgName: 'Apex Smart City Portal',
    customOrgTaglineEn: 'Custom Instructor Scenario — Municipal Citizen Services',
    customOrgIntroEn:
      'Citizens log in to pay utility bills, request birth certificates, and access municipal services powered by central databases and cloud infrastructure.',
    sceneOrder: [...DEFAULT_SCENE_ORDER],
    scenes: JSON.parse(JSON.stringify(DEFAULT_SCENE_CONFIGS)),
    passMarkPct: 80,
    quizQuestions: JSON.parse(JSON.stringify(DEFAULT_ASSESSMENT_QUESTIONS)),
    authoringApproach: 'combined',
    liveTeachingNotes: '',
    currentVersion: 'v1.0',
    publishedVersions: [
      {
        version: 'v1.0',
        publishedAt: new Date().toISOString(),
        notes: 'Initial CyberBodha CEH v13 AI Module 01 Pilot — Elements of Information Security',
        authoringApproach: 'combined',
      },
    ],
    audioAssets: [],
  };
}

export function createInitialModule01PilotState(): Module01PilotState {
  return {
    activeSceneId: 'scene-1-scenario',
    learningMode: 'guided',
    language: 'en',
    visitedScenes: ['scene-1-scenario'],
    scene1InspectedNodes: [],
    scene2InspectedIncidents: [],
    scene3InspectedPillars: [],
    scene4Classification: {},
    simulator: createInitialSimulatorState(),
    troubleshooting: {},
    interviewPracticedIds: [],
    assessmentAnswers: {},
    assessmentSubmitted: false,
    assessmentAttempts: [],
    bestAssessmentScorePct: 0,
    studio: createInitialStudioConfig(),
    lastUpdatedAt: new Date().toISOString(),
  };
}

export function resolveOrgScenario(studio: PilotStudioConfig): OrgScenarioConfig {
  if (studio.selectedOrgPreset !== 'custom') {
    return ORG_SCENARIO_PRESETS[studio.selectedOrgPreset];
  }
  const base = ORG_SCENARIO_PRESETS.university;
  return {
    ...base,
    id: 'custom',
    name: studio.customOrgName.trim() || 'Custom Organization',
    tagline: {
      en: studio.customOrgTaglineEn.trim() || 'Instructor-Customized Organization Scenario',
      te: 'బోధకుడు రూపొందించిన ప్రత్యేక సంస్థ ఉదాహరణ',
    },
    introStory: {
      en: studio.customOrgIntroEn.trim() || base.introStory.en,
      te: base.introStory.te,
    },
  };
}

export interface PilotCompletionSummary {
  visitedAllScenes: boolean;
  visitedScenesCount: number;
  classificationComplete: boolean;
  classificationCorrectCount: number;
  simulatorComplete: boolean;
  simulatorExperimentsCount: number;
  troubleshootingComplete: boolean;
  troubleshootingSolvedCount: number;
  interviewPracticedCount: number;
  assessmentPassed: boolean;
  bestAssessmentScorePct: number;
  passMarkPct: number;
  overallProgressPct: number;
  lessonCompleted: boolean;
  criteria: {
    id: string;
    label: string;
    met: boolean;
    detail: string;
  }[];
}

export function computePilotCompletion(pilot: Module01PilotState): PilotCompletionSummary {
  const visitedScenesCount = pilot.visitedScenes.length;
  const visitedAllScenes = visitedScenesCount >= 8;

  const classificationAnswers = Object.values(pilot.scene4Classification);
  const classificationCorrectCount = classificationAnswers.filter((a) => a.correct).length;
  const classificationComplete =
    classificationAnswers.length >= SCENE4_CLASSIFICATION_ITEMS.length;

  const simulatorExperimentsCount = pilot.simulator.completedExperiments.length;
  const simulatorComplete = simulatorExperimentsCount >= 3;

  const troubleshootingSolvedCount = Object.values(pilot.troubleshooting).filter(
    (t) => t.solved
  ).length;
  const troubleshootingComplete = troubleshootingSolvedCount >= 3;

  const interviewPracticedCount = pilot.interviewPracticedIds.length;
  const passMarkPct = pilot.studio.passMarkPct || 80;
  const assessmentPassed = pilot.bestAssessmentScorePct >= passMarkPct;

  const criteria = [
    {
      id: 'scenes',
      label: 'Explore all 8 lesson scenes',
      met: visitedAllScenes,
      detail: `${visitedScenesCount}/8 scenes visited`,
    },
    {
      id: 'classify',
      label: 'Complete Incident Classification (Scene 4)',
      met: classificationComplete,
      detail: `${classificationAnswers.length}/${SCENE4_CLASSIFICATION_ITEMS.length} classified (${classificationCorrectCount} correct)`,
    },
    {
      id: 'sim',
      label: 'Run at least 3 Simulator Experiments (Scene 5)',
      met: simulatorComplete,
      detail: `${simulatorExperimentsCount}/5 experiments completed`,
    },
    {
      id: 'ts',
      label: 'Resolve at least 3 Troubleshooting Challenges (Scene 6)',
      met: troubleshootingComplete,
      detail: `${troubleshootingSolvedCount}/5 challenges resolved`,
    },
    {
      id: 'assess',
      label: `Pass Knowledge Assessment (≥ ${passMarkPct}%)`,
      met: assessmentPassed,
      detail:
        pilot.assessmentAttempts.length > 0
          ? `Best: ${pilot.bestAssessmentScorePct}% (${pilot.assessmentAttempts.length} attempt${
              pilot.assessmentAttempts.length > 1 ? 's' : ''
            })`
          : 'Not attempted yet',
    },
  ];

  // Weighted progress calculation (strictly derived from real student actions, 0% on open beyond scene 1 visit)
  const scenePts = Math.round((Math.max(0, visitedScenesCount - 1) / 7) * 15);
  const classifyPts = Math.round(
    (Math.min(classificationAnswers.length, SCENE4_CLASSIFICATION_ITEMS.length) /
      SCENE4_CLASSIFICATION_ITEMS.length) *
      15
  );
  const simPts = Math.round((Math.min(simulatorExperimentsCount, 3) / 3) * 20);
  const tsPts = Math.round((Math.min(troubleshootingSolvedCount, 3) / 3) * 20);
  const interviewPts = Math.round((Math.min(interviewPracticedCount, 3) / 3) * 5);
  const assessPts = Math.round((Math.min(pilot.bestAssessmentScorePct, passMarkPct) / passMarkPct) * 25);

  const overallProgressPct = Math.min(
    100,
    scenePts + classifyPts + simPts + tsPts + interviewPts + assessPts
  );

  const lessonCompleted = criteria.every((c) => c.met);

  return {
    visitedAllScenes,
    visitedScenesCount,
    classificationComplete,
    classificationCorrectCount,
    simulatorComplete,
    simulatorExperimentsCount,
    troubleshootingComplete,
    troubleshootingSolvedCount,
    interviewPracticedCount,
    assessmentPassed,
    bestAssessmentScorePct: pilot.bestAssessmentScorePct,
    passMarkPct,
    overallProgressPct,
    lessonCompleted,
    criteria,
  };
}

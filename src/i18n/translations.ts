export type Lang = 'en' | 'ml';

export const TRANSLATIONS: Record<Lang, Record<string, string>> = {
  en: {
    govStripLeft: 'Government of Kerala • District Collectorate, Kollam',
    govStripRight: 'Ramsar Site No. 1204 • Control Room: 0474-2794900',
    portalTitle: 'Ashtamudi Lake Portal',
    portalSubtitle: 'Ashtamudi Wetland Management Unit (AWMU), Kollam',
    employeeLogin: 'Employee Login',
    officialPortal: 'Official Portal',
    logout: 'Sign Out',

    // Nav items (exact 10 items from reference mockup)
    navHome: 'Home',
    navAbout: 'About AWMU',
    navMembers: 'Members & Nodal Officers',
    navMaps: 'Wetland Maps',
    navImpAop: 'IMP & AOP',
    navNotifications: 'Notifications',
    navMeetings: 'Meeting Proceedings',
    navConservation: 'Conservation Activities',
    navReports: 'Reports',
    navCitizenInfo: 'Citizen Information',

    // Hero
    heroTitle: 'Ashtamudi Lake',
    heroSubtitle:
      'A unique Ramsar wetland in Kollam, Kerala, known for its rich biodiversity and livelihoods.',
    cardRegisterTitle: 'Register Complaint',
    cardRegisterDesc: 'Report lake pollution or other issues',
    cardTrackTitle: 'Track Complaint',
    cardTrackDesc: 'Check the status using your tracking number',
    cardMapTitle: 'View on Map',
    cardMapDesc: 'See reported locations around the lake',

    // About & Updates
    aboutTitle: 'About Ashtamudi Lake',
    aboutBody:
      'Ashtamudi Lake is the second largest and deepest wetland ecosystem in Kerala, covering about 61 sq. km across Kollam district. Designated as a Ramsar Site of international importance, it supports rich mangrove biodiversity, clam fisheries, and local livelihoods.',
    readMore: 'Read More',
    latestUpdates: 'Latest Updates',
    viewAll: 'View All',

    // Categories
    cat_WATER_POLLUTION: 'Water Pollution',
    cat_WASTE_DUMPING: 'Waste Dumping',
    cat_INDUSTRIAL_DISCHARGE: 'Industrial Discharge',
    cat_ENCROACHMENT: 'Encroachment / Mangrove Clearing',
    cat_OTHER: 'Other Environmental Concerns',

    // Priorities
    pri_NORMAL: 'Normal',
    pri_HIGH: 'High',
    pri_EMERGENCY: 'Emergency',

    // Statuses
    st_SUBMITTED: 'Submitted',
    st_UNDER_VERIFICATION: 'Under Verification',
    st_ASSIGNED: 'Assigned to Department',
    st_UNDER_INSPECTION: 'Under Inspection',
    st_ACTION_IN_PROGRESS: 'Action in Progress',
    st_ATR_SUBMITTED: 'ATR Submitted',
    st_RESOLVED: 'Resolved',
    st_CLOSED: 'Closed',
    st_REJECTED: 'Rejected',

    // Forms
    submitComplaintBtn: 'Submit Grievance',
    trackNowBtn: 'Track Status',
    resetDemo: 'Reset Demo Data',
  },
  ml: {
    govStripLeft: 'കേരള സർക്കാർ • ജില്ലാ കളക്ടറേറ്റ്, കൊല്ലം',
    govStripRight: 'റാംസാർ സൈറ്റ് നം. 1204 • കൺട്രോൾ റൂം: 0474-2794900',
    portalTitle: 'അഷ്ടമുടി കായൽ പോർട്ടൽ',
    portalSubtitle: 'അഷ്ടമുടി തണ്ണീർത്തട പരിപാലന യൂണിറ്റ് (AWMU), കൊല്ലം',
    employeeLogin: 'ഉദ്യോഗസ്ഥ ലോഗിൻ',
    officialPortal: 'ഓഫീസ് പോർട്ടൽ',
    logout: 'ലോഗൗട്ട്',

    navHome: 'ഹോം',
    navAbout: 'AWMU-നെ കുറിച്ച്',
    navMembers: 'അംഗങ്ങളും നോഡൽ ഓഫീസർമാരും',
    navMaps: 'തണ്ണീർത്തട മാപ്പ്',
    navImpAop: 'IMP & AOP',
    navNotifications: 'അറിയിപ്പുകൾ',
    navMeetings: 'യോഗ നടപടിക്രമങ്ങൾ',
    navConservation: 'സംരക്ഷണ പ്രവർത്തനങ്ങൾ',
    navReports: 'റിപ്പോർട്ടുകൾ',
    navCitizenInfo: 'പൗര വിവരങ്ങൾ',

    heroTitle: 'അഷ്ടമുടി കായൽ',
    heroSubtitle:
      'സമ്പന്നമായ ജൈവവൈവിധ്യത്തിനും ഉപജീവനമാർഗ്ഗങ്ങൾക്കും പേരുകേട്ട കൊല്ലത്തെ പ്രമുഖ റാംസാർ തണ്ണീർത്തടം.',
    cardRegisterTitle: 'പരാതി രജിസ്റ്റർ ചെയ്യുക',
    cardRegisterDesc: 'കായൽ മലിനീകരണമോ മറ്റ് പ്രശ്നങ്ങളോ അറിയിക്കുക',
    cardTrackTitle: 'പരാതി ട്രാക്ക് ചെയ്യുക',
    cardTrackDesc: 'ട്രാക്കിംഗ് നമ്പർ ഉപയോഗിച്ച് തൽസ്ഥിതി അറിയുക',
    cardMapTitle: 'മാപ്പിൽ കാണുക',
    cardMapDesc: 'കായലിന് ചുറ്റും റിപ്പോർട്ട് ചെയ്ത സ്ഥലങ്ങൾ കാണുക',

    aboutTitle: 'അഷ്ടമുടി കായലിനെ കുറിച്ച്',
    aboutBody:
      'ഏകദേശം 61 ചതുരശ്ര കിലോമീറ്റർ വിസ്തൃതിയുള്ള അഷ്ടമുടി കായൽ കേരളത്തിലെ രണ്ടാമത്തെ വലിയതും ഏറ്റവും ആഴമേറിയതുമായ തണ്ണീർത്തട ആവാസവ്യവസ്ഥയാണ്. അന്താരാഷ്ട്ര പ്രാധാന്യമുള്ള റാംസാർ സൈറ്റായ ഇത് കണ്ടൽക്കാടുകൾക്കും മത്സ്യബന്ധനത്തിനും ജീവനാഡിയാണ്.',
    readMore: 'കൂടുതൽ വായിക്കുക',
    latestUpdates: 'പുതിയ അറിയിപ്പുകൾ',
    viewAll: 'എല്ലാം കാണുക',

    cat_WATER_POLLUTION: 'ജല മലിനീകരണം',
    cat_WASTE_DUMPING: 'മാലിന്യം തള്ളൽ',
    cat_INDUSTRIAL_DISCHARGE: 'വ്യാവസായിക മലിനജലം',
    cat_ENCROACHMENT: 'കൈയേറ്റം / കണ്ടൽ നശീകരണം',
    cat_OTHER: 'മറ്റ് പരിസ്ഥിതി പ്രശ്നങ്ങൾ',

    pri_NORMAL: 'സാധാരണ',
    pri_HIGH: 'ഉയർന്നത്',
    pri_EMERGENCY: 'അടിയന്തരം',

    st_SUBMITTED: 'സമർപ്പിച്ചു',
    st_UNDER_VERIFICATION: 'പരിശോധനയിൽ',
    st_ASSIGNED: 'വകുപ്പിന് കൈമാറി',
    st_UNDER_INSPECTION: 'സ്ഥലപരിശോധനയിൽ',
    st_ACTION_IN_PROGRESS: 'നടപടി പുരോഗമിക്കുന്നു',
    st_ATR_SUBMITTED: 'ATR സമർപ്പിച്ചു',
    st_RESOLVED: 'പരിഹരിച്ചു',
    st_CLOSED: 'അവസാനിപ്പിച്ചു',
    st_REJECTED: 'നിരസിച്ചു',

    submitComplaintBtn: 'പരാതി സമർപ്പിക്കുക',
    trackNowBtn: 'സ്ഥിതി പരിശോധിക്കുക',
    resetDemo: 'ഡെമോ ഡാറ്റ റീസെറ്റ്',
  },
};

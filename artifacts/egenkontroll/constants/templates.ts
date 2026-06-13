export interface Comment {
  id: string;
  text: string;
  author: string;
  createdAt: string;
}

export interface ControlPoint {
  id: string;
  kod: string;
  kontrollpunkt: string;
  krav: string;
  godkand: boolean;
  ej_godkand: boolean;
  rad_datum: string;
}

export interface Deviation {
  id: string;
  avv_kod: string;
  atgard: string;
  atgardat_datum: string;
  avv_sign: string;
  isAuto: boolean;
}

export interface Project {
  id: string;
  createdAt: string;
  updatedAt: string;
  foretagsnamn: string;
  adress: string;
  blankettyp: "VS3" | "VENT" | "EL";
  fastighet: string;
  kund: string;
  entreprenor: string;
  ansvarig: string;
  datum: string;
  not_text: string;
  kontrollpunkter: ControlPoint[];
  avvikelser: Deviation[];
  kommentarer: Comment[];
  signatur?: string;
  shareCode?: string;
  lastSynced?: string;
}

function makeId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

function makeCP(kod: string, kontrollpunkt: string, krav: string): ControlPoint {
  return { id: makeId(), kod, kontrollpunkt, krav, godkand: false, ej_godkand: false, rad_datum: "" };
}

export function getVS3Template(): ControlPoint[] {
  return [
    makeCP("VS3.1", "Radiatorer", "Provtryckning, bifogat/överlämnat provtryckningsprotokoll"),
    makeCP("VS3.2", "Golvbrunn", "Golvbrunnar är typgodkända och monterade enligt lev.anvisning. Monterad min 200 mm från väg."),
    makeCP("VS3.3", "Rördragning", "Kontroll av fastsättning av rör inne i väggar. Rördragningar enligt föreskrivna anvisningar"),
    makeCP("VS3.4", "Rörgenomföring", "Genomföringar i våtutrymmen korrekt tätade. Radontätning av rör i betongplatta. Diffusionsspärr tätad vid genomföring i yttervägg."),
    makeCP("VS3.5", "Infästningar", "Fastsättning utförd i kortling för tvättställ, radiatorer och annat där s/l är nödvändigt."),
    makeCP("VS3.6", "Blandare – Utkastare", "Funktionstestade"),
    makeCP("VS3.7", "Tappvatten", "Provtryckning av tappvattensystem, bifogat/överlämnat provtryckningsprotokoll. Injustering utförd av varmvattentemperatur vid tappstället min. 50°, max 60°"),
    makeCP("VS3.8", "Injustering radiatorer", "Injustering utförd enligt föreskrivna värden"),
    makeCP("VS3.9", "Relationshandlingar", "Relationshandlingar upprättade vid avvikelse från ritning."),
    makeCP("VS3.10", "Intyg", "Intyg \"Säkervattensinstallation\" bifogat/överlämnat"),
    makeCP("VS3.11", "Driftinstruktioner", "Driftsinstruktioner, bifogad/överlämnat"),
    makeCP("VS3.12", "Isolering av VArör", "Dimension för VArör enligt regler"),
    makeCP("VS3.13", "Isolering av VÄrör", "Dimension för VÄrör enligt regler. RMW - RÖRSKÅLAR - THERMO-TEK PS PRO ALU"),
  ];
}

export function getVENTTemplate(): ControlPoint[] {
  return [
    makeCP("V.1",  "Sylltätning",        "Utrymmet under golvet skall bilda en separat rumsenhet enligt krav. (Tät låda)"),
    makeCP("V.2",  "Golvreglarna",       "Montaget av golvreglarna har utförts – Montage golvregelsystem enligt krav."),
    makeCP("V.3",  "Ventilationsritning","Planera montaget enligt ventilationsritning."),
    makeCP("V.4",  "Frånluft",           "Kontrollera att frånluften inte kommer för nära öppningsbara fönster eller vid uteplats där lukt/ljud kan vara störande enligt krav."),
    makeCP("V.5",  "Fläkt och kanaler",  "Fläkt och kanaler skall värmeisoleras, mot kondens, i kalla utrymmen enligt krav."),
    makeCP("V.6",  "Reglerutrustning",   "Reglerutrustning skall om möjligt installeras på barnsäker höjd. Injusteringsspjäll monteras minst 800 mm över färdigt golv för att injustering ska kunna göras enligt krav."),
    makeCP("V.7",  "Rörsträcka",         "Rörsträckan mellan fläkt och ytterväggsgaller/takhuv skall vara inspektionsbar enligt krav."),
    makeCP("V.8",  "Rörläge",            "Kontrollera att rören ligger med hålen parallellt med bottenplattan och att hålen har fritt utrymme från eventuell isolering enligt krav."),
    makeCP("V.9",  "Rörsystem skarvar",  "Kontrollera att rörsystemet är riktigt sammansatt i alla skarvar och att täcklocket sitter i alla avslut enligt krav."),
    makeCP("V.10", "Fastsättning rör",   "Fäst rörsystemet mot bottenplattan med galvaniserat hålband eller liknande enligt krav."),
    makeCP("V.11", "Golvspånskiva",      "Efter montering av golvspånskivan så skall utrymmet mellan golvspån och vägg fogas väl, så att det blir helt tätt."),
    makeCP("V.12", "Kontrollkör fläkt",  "Kontrollkör fläkten med alla spjäll öppna och låt fläkten gå så till injustering görs."),
  ];
}

export function getELTemplate(): ControlPoint[] {
  return [
    makeCP("EL.1",  "Ledningsförläggning",        "Kablar förlagda i korrekt kanalisation/rör. Inga mekaniska skador på isolering. Korrekt böjningsradier. Förläggning enligt SS 436 40 00."),
    makeCP("EL.2",  "Kabeldimensionering",         "Kablar dimensionerade för aktuell last. Spänningsfall inom tillåtna gränsvärden (max 3%). Rätt märkström på säkring."),
    makeCP("EL.3",  "Skyddsjordning",              "Alla utsatta ledande delar skyddsjordade. Kontinuitetsmätning utförd. Uppmätt resistans < 0,1 Ω."),
    makeCP("EL.4",  "Jordfelsbrytare (RCD)",       "RCD med utlösningsström ≤ 30 mA installerad i alla relevanta grupper. Funktionstest med testknapp utfört. Utlösningstid godkänd."),
    makeCP("EL.5",  "Elcentral och automatsäkringar","Central tydligt märkt med gruppförteckning. Automatsäkringar rätt dimensionerade. Lediga uttag i central skyddade med blindlock."),
    makeCP("EL.6",  "Uttag och strömbrytare",      "Korrekt placering och montagehöjd. Barnsäkra uttag (sockeldeklar) i barnrum och lekutrymmen. Funktionstest utfört på samtliga."),
    makeCP("EL.7",  "Märkning av ledare",          "Fasledare = brun/svart/grå. Nolledare = blå. Skyddsjordledare = grön-gul. Märkning utförd i alla kopplingsboxar och central."),
    makeCP("EL.8",  "Kopplingsboxar och skarvar",  "Alla skarvar utförda i godkänd kopplingsbox med lock. Inga öppna skarvar i väggar eller tak. Boxar åtkomliga för besiktning."),
    makeCP("EL.9",  "Isolationsmätning",           "Isolationsmotstånd uppmätt ≥ 1 MΩ vid 500 V DC. Mätprotokoll upprättat och bifogas dokumentation."),
    makeCP("EL.10", "Överspänningsskydd (SPD)",    "Överspänningsskydd installerat och anpassat till nätsystem (TN-C-S/TN-S). Klass I+II eller klass II. Indikator grön."),
    makeCP("EL.11", "Belysning och armaturer",     "Armaturer monterade och skyddsjordade. Rätt IP-klass i våtutrymmen: badrum IP44 zon 1/2. Korrekt kabelgenomföring."),
    makeCP("EL.12", "Funktionstest och driftprovning", "Samtliga grupper/kretsar testade. Inga jordfel eller kortslutningar registrerade. Ljud- och ljuskontroll utförd."),
    makeCP("EL.13", "Dokumentation och relationshandlingar", "Elschema/relationsritning upprättad och stämmer med utförandet. Mätprotokoll bifogat. Gruppförteckning överlämnad till kund/beställare."),
  ];
}

export function createNewProject(overrides?: Partial<Project>): Project {
  const id = makeId();
  const today = new Date().toISOString().split("T")[0];
  return {
    id,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    foretagsnamn: "TOHUS AB",
    adress: "Stenhagsvägen 12, 752 60 Uppsala",
    blankettyp: "VS3",
    fastighet: "",
    kund: "",
    entreprenor: "TOHUS AB",
    ansvarig: "",
    datum: today,
    not_text: "Ej tillämpliga punkter markeras E/T i rutan sign.",
    kontrollpunkter: getVS3Template(),
    avvikelser: [],
    kommentarer: [],
    ...overrides,
  };
}

export function makeDeviation(overrides?: Partial<Deviation>): Deviation {
  return {
    id: makeId(),
    avv_kod: "",
    atgard: "",
    atgardat_datum: "",
    avv_sign: "",
    isAuto: false,
    ...overrides,
  };
}

export function makeComment(text: string, author: string): Comment {
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    text,
    author,
    createdAt: new Date().toISOString(),
  };
}

type L3 = [string, string, string] // [English, Français, العربية]

export const CATS = [
  { id: 'id', n: ['Identity & travel', 'Identité et voyage', 'الهوية والسفر'] as L3 },
  { id: 'civil', n: ['Civil status & legal', 'État civil et légalisation', 'الحالة المدنية والتصحيح'] as L3 },
  { id: 'home', n: ['Residence', 'Résidence', 'السكنى'] as L3 },
  { id: 'social', n: ['Social support', 'Aide sociale', 'الدعم الاجتماعي'] as L3 },
  { id: 'edu', n: ['Education', 'Éducation', 'التعليم'] as L3 },
  { id: 'vehicle', n: ['Vehicles & driving', 'Véhicules et permis', 'المركبات والسياقة'] as L3 },
  { id: 'biz', n: ['Business & tax', 'Activité et impôts', 'النشاط والضرائب'] as L3 },
  { id: 'health', n: ['Health & social protection', 'Santé et protection sociale', 'الصحة والحماية الاجتماعية'] as L3 },
  { id: 'work', n: ['Work & employment', 'Travail et emploi', 'الشغل والتشغيل'] as L3 },
  { id: 'justice', n: ['Justice & legal services', 'Justice et services juridiques', 'العدل والخدمات القضائية'] as L3 },
  { id: 'land', n: ['Land & property', 'Foncier et propriété', 'العقار والأرض'] as L3 },
  { id: 'urban', n: ['Urban planning & permits', 'Urbanisme et autorisations', 'التعمير والرخص'] as L3 },
  { id: 'public', n: ['Citizen services', 'Services aux citoyens', 'خدمات المواطنين'] as L3 },
  { id: 'mobility', n: ['Transport & mobility', 'Transport et mobilité', 'النقل والتنقل'] as L3 }
]

// Where a service is issued. 'online' and 'consulate' have no office in the app.
export type At = 'commune' | 'caidat' | 'police' | 'court' | 'narsa' | 'tax' | 'online' | 'consulate' | 'health' | 'social' | 'education' | 'employment' | 'land' | 'urban' | 'business' | 'transport' | 'justice' | 'customs' | 'public'

export const AT: Record<At, L3> = {
  commune: ['Commune or district hall', 'Commune ou arrondissement', 'الجماعة أو المقاطعة'],
  caidat: ['Local authority (caidat / pashalik)', 'Autorité locale (caïdat / pachalik)', 'السلطة المحلية (القيادة / الباشوية)'],
  police: ['National Security (police)', 'Sûreté nationale (police)', 'الأمن الوطني'],
  court: ['Court', 'Tribunal', 'المحكمة'],
  narsa: ['NARSA agency', 'Agence NARSA', 'وكالة NARSA'],
  tax: ['Tax office', 'Direction des impôts', 'مديرية الضرائب'],
  online: ['Online platform', 'Plateforme en ligne', 'منصة إلكترونية'],
  consulate: ['Consulate or visa centre of the destination country', 'Consulat ou centre de visa du pays de destination', 'قنصلية أو مركز التأشيرة للبلد المقصود'],
  health: ['Health centre / CNSS / health authority', 'Centre de santé / CNSS / organisme de santé', 'المركز الصحي أو CNSS أو إدارة الصحة'],
  social: ['Social protection administration', 'Administration de la protection sociale', 'إدارة الحماية الاجتماعية'],
  education: ['Education authority / school / university', 'Académie / établissement scolaire ou universitaire', 'الأكاديمية أو المؤسسة التعليمية أو الجامعية'],
  employment: ['Employment agency / labour authority', 'Agence pour l’emploi / inspection du travail', 'وكالة التشغيل أو مفتشية الشغل'],
  land: ['Land registry / cadastral service', 'Conservation foncière / cadastre', 'المحافظة العقارية أو مصلحة المسح العقاري'],
  urban: ['Commune / urban agency / local authority', 'Commune / agence urbaine / autorité locale', 'الجماعة أو الوكالة الحضرية أو السلطة المحلية'],
  business: ['Business creation and registration authority', 'Organisme de création et d’immatriculation des entreprises', 'إدارة إنشاء وتسجيل المقاولات'],
  transport: ['Transport administration / NARSA', 'Administration des transports / NARSA', 'إدارة النقل أو نارسا'],
  justice: ['Court / Ministry of Justice', 'Tribunal / ministère de la Justice', 'المحكمة أو وزارة العدل'],
  customs: ['Customs administration (ADII)', 'Administration des douanes (ADII)', 'إدارة الجمارك والضرائب غير المباشرة'],
  public: ['Relevant public administration', 'Administration publique compétente', 'الإدارة العمومية المختصة']
}

export const AT_MSG = {
  elsewhere: ['This service is not issued by the commune. You must go to:', 'Ce service n’est pas délivré par la commune. Vous devez vous rendre à :', 'هذه الخدمة لا تُسلَّم في الجماعة. عليك التوجه إلى:'] as L3,
  onlyHere: ['Offices that issue this service:', 'Bureaux qui délivrent ce service :', 'المكاتب التي تقدم هذه الخدمة:'] as L3,
  online: ['This service is done online, no visit needed:', 'Ce service se fait en ligne, sans déplacement :', 'هذه الخدمة تتم عبر الإنترنت دون الحاجة إلى التنقل:'] as L3,
  consulate: ['Apply with the consulate or visa centre of the country you are travelling to. Check its official website for the file and appointment.', 'Déposez votre dossier au consulat ou centre de visa du pays de destination. Consultez son site officiel pour le dossier et le rendez-vous.', 'قدّم ملفك لدى قنصلية أو مركز التأشيرة للبلد الذي ستسافر إليه، وراجع موقعه الرسمي لمعرفة الملف والموعد.'] as L3,
  nearest: ['Find the nearest one on the map', 'Trouver le plus proche sur la carte', 'ابحث عن الأقرب على الخريطة'] as L3,
  open: ['Open the official website', 'Ouvrir le site officiel', 'افتح الموقع الرسمي'] as L3,
  noOffice: ['No office of this type is listed yet in your area.', 'Aucun bureau de ce type n’est encore listé dans votre zone.', 'لا يوجد بعد مكتب من هذا النوع في لائحتنا لمنطقتك.'] as L3
}

// Google Maps search text for places without a queue in the app (Maps uses the visitor's position).
export const AT_MAP: Record<At, string> = {
  commune: 'Commune or arrondissement administrative desk', online: '', consulate: 'Consulate',
  health: 'Centre de santé public', social: 'CNSS agency / social protection office', education: 'Public school or education academy',
  employment: 'ANAPEC agency / labour inspectorate', land: 'Conservation foncière / ANCFCC', urban: 'Agence urbaine / service urbanisme',
  business: 'CRI / OMPIC business creation office', transport: 'NARSA agency / transport office', justice: 'Court / tribunal',
  customs: 'Customs office ADII', public: 'Public administration office',
  caidat: 'Annexe administrative',
  police: 'Centre d’enregistrement des données identitaires',
  court: 'Tribunal de première instance',
  narsa: 'Agence NARSA',
  tax: 'Direction des impôts'
}
export const mapsNear = (at: At, place = '') => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([AT_MAP[at], place, 'Maroc'].filter(Boolean).join(' '))}`

export const DOCS: Record<string, L3> = {
  cnie: ['National ID card (CNIE)', 'CNIE', 'البطاقة الوطنية'],
  cnieOld: ['Previous CNIE', 'Ancienne CNIE', 'البطاقة الوطنية السابقة'],
  photos: ['Two ID photos', 'Deux photos d’identité', 'صورتان شخصيتان'],
  birthExt: ['Birth certificate extract', 'Extrait d’acte de naissance', 'موجز عقد الازدياد'],
  bill: ['Utility bill under 3 months old', 'Facture d’eau ou d’électricité de moins de 3 mois', 'فاتورة ماء أو كهرباء أقل من 3 أشهر'],
  rent: ['Rental contract or property deed', 'Contrat de bail ou titre de propriété', 'عقد الكراء أو سند الملكية'],
  request: ['Signed request form', 'Formulaire de demande signé', 'طلب موقّع'],
  family: ['Family record book', 'Livret de famille', 'دفتر الحالة المدنية'],
  resCert: ['Residence certificate', 'Certificat de résidence', 'شهادة السكنى'],
  passOld: ['Previous passport (if any)', 'Ancien passeport (le cas échéant)', 'جواز السفر السابق (إن وجد)'],
  passport: ['Valid passport', 'Passeport valide', 'جواز سفر ساري المفعول'],
  photos4: ['Four ID photos (3.5 x 4.5 cm)', 'Quatre photos d’identité (3,5 x 4,5 cm)', '4 صور شخصية (3.5 × 4.5 سم)'],
  photo1: ['One recent ID photo (3.5 x 4.5 cm)', 'Une photo d’identité récente (3,5 x 4,5 cm)', 'صورة شخصية حديثة (3.5 × 4.5 سم)'],
  stamp: ['Tax stamp', 'Timbre fiscal', 'طابع جبائي'],
  bank: ['Bank statements (last 3 months)', 'Relevés bancaires (3 derniers mois)', 'كشوف الحساب البنكي (آخر 3 أشهر)'],
  work: ['Work certificate or business proof', 'Attestation de travail ou justificatif d’activité', 'شهادة العمل أو ما يثبت النشاط'],
  travelIns: ['Travel insurance', 'Assurance voyage', 'تأمين السفر'],
  booking: ['Flight and hotel reservations', 'Réservations de vol et d’hôtel', 'حجز الطائرة والفندق'],
  marriage: ['Marriage contract (adoul)', 'Acte de mariage (adoul)', 'عقد الزواج (العدول)'],
  spouseId: ['CNIE of both spouses', 'CNIE des deux époux', 'البطاقة الوطنية للزوجين'],
  deathDecl: ['Medical death declaration', 'Déclaration médicale de décès', 'شهادة الوفاة الطبية'],
  deceased: ['Deceased’s CNIE and family book', 'CNIE et livret de famille du défunt', 'بطاقة المتوفى ودفتر الحالة المدنية'],
  phone: ['Phone number registered in your name', 'Numéro de téléphone à votre nom', 'رقم هاتف مسجل باسمك'],
  members: ['ID or birth certificate of each household member', 'CNIE ou acte de naissance de chaque membre du foyer', 'بطاقة أو عقد ازدياد لكل فرد من الأسرة'],
  rsuProof: ['RSU registration confirmation', 'Confirmation d’inscription au RSU', 'وصل التسجيل في السجل الاجتماعي الموحد'],
  bac: ['Baccalaureate certificate', 'Attestation du baccalauréat', 'شهادة الباكالوريا'],
  enroll: ['University enrollment certificate', 'Attestation d’inscription', 'شهادة التسجيل بالمؤسسة الجامعية'],
  income: ['Parents’ income or non-income certificate', 'Attestation de revenu ou de non-revenu des parents', 'شهادة الدخل أو عدم الدخل للوالدين'],
  toLegalize: ['Document to legalize (not yet signed)', 'Document à légaliser (non signé)', 'الوثيقة المراد تصحيح إمضائها (غير موقعة)'],
  original: ['Original document', 'Document original', 'الوثيقة الأصلية'],
  photocopy: ['Photocopy to certify', 'Photocopie à certifier', 'النسخة المراد المصادقة عليها'],
  medCert: ['Medical certificate', 'Certificat médical', 'شهادة طبية'],
  driving: ['Driving school completion certificate', 'Attestation de fin de formation (auto-école)', 'شهادة إتمام التكوين بمدرسة السياقة'],
  carGrise: ['Current vehicle registration (carte grise)', 'Carte grise actuelle', 'البطاقة الرمادية الحالية'],
  sale: ['Sale or purchase contract', 'Contrat de vente', 'عقد البيع'],
  carIns: ['Valid vehicle insurance', 'Assurance du véhicule en cours de validité', 'تأمين السيارة ساري المفعول'],
  taxId: ['Tax ID (IF) or CNIE', 'Identifiant fiscal ou CNIE', 'التعريف الجبائي أو البطاقة الوطنية']
}

// at   = where the service is issued
// link = official website (only for online services)
export interface Service { id: string; avg: number; cat: string; at: At; link?: string; docs: string[]; n: L3 }
export const SERVICES: Service[] = [
  { id: 'cnie', avg: 9, cat: 'id', at: 'police', docs: ['cnieOld', 'birthExt', 'photos4', 'resCert', 'stamp'], n: ['National ID (CNIE), new or renewal', 'Carte nationale (CNIE), nouvelle ou renouvellement', 'البطاقة الوطنية (جديدة أو تجديد)'] },
  { id: 'passport', avg: 12, cat: 'id', at: 'caidat', docs: ['cnie', 'photo1', 'stamp', 'passOld'], n: ['Passport', 'Passeport', 'جواز السفر'] },
  { id: 'visa', avg: 15, cat: 'id', at: 'consulate', docs: ['passport', 'photos', 'bank', 'work', 'travelIns', 'booking'], n: ['Visa application file', 'Dossier de visa', 'ملف طلب التأشيرة'] },
  { id: 'birth', avg: 4, cat: 'civil', at: 'commune', docs: ['cnie', 'family', 'request'], n: ['Birth certificate copy', 'Copie d’acte de naissance', 'نسخة من عقد الازدياد'] },
  { id: 'marriage', avg: 8, cat: 'civil', at: 'commune', docs: ['marriage', 'spouseId'], n: ['Marriage certificate', 'Acte de mariage', 'عقد الزواج (نسخة)'] },
  { id: 'death', avg: 6, cat: 'civil', at: 'commune', docs: ['deathDecl', 'deceased', 'cnie'], n: ['Death certificate', 'Acte de décès', 'شهادة الوفاة'] },
  { id: 'legal', avg: 3, cat: 'civil', at: 'commune', docs: ['cnie', 'toLegalize'], n: ['Signature legalization', 'Légalisation de signature', 'تصحيح الإمضاء'] },
  { id: 'copy', avg: 3, cat: 'civil', at: 'commune', docs: ['cnie', 'original', 'photocopy'], n: ['Certified copy', 'Copie certifiée conforme', 'المصادقة على نسخة مطابقة للأصل'] },
  { id: 'criminal', avg: 5, cat: 'civil', at: 'court', docs: ['cnie', 'birthExt'], n: ['Criminal record (bulletin no. 3)', 'Casier judiciaire (bulletin n°3)', 'السجل العدلي'] },
  { id: 'electoral', avg: 6, cat: 'civil', at: 'caidat', docs: ['cnie', 'bill', 'request'], n: ['Electoral registration', 'Inscription sur les listes électorales', 'التسجيل في اللوائح الانتخابية'] },
  { id: 'residence', avg: 6, cat: 'home', at: 'caidat', docs: ['cnie', 'bill', 'rent', 'request'], n: ['Residence certificate', 'Certificat de résidence', 'شهادة السكنى'] },
  { id: 'rsu', avg: 10, cat: 'social', at: 'online', link: 'https://www.rsu.ma', docs: ['cnie', 'family', 'members', 'phone'], n: ['Unified Social Registry (RSU)', 'Registre Social Unifié (RSU)', 'السجل الاجتماعي الموحد'] },
  { id: 'aid', avg: 8, cat: 'social', at: 'online', link: 'https://www.asd.ma', docs: ['rsuProof', 'cnie', 'phone'], n: ['Direct social aid', 'Aide sociale directe', 'الدعم الاجتماعي المباشر'] },
  { id: 'amo', avg: 7, cat: 'social', at: 'online', link: 'https://amo.tadamon.ma', docs: ['rsuProof', 'cnie', 'family'], n: ['AMO Tadamon health coverage', 'Couverture santé AMO Tadamon', 'التغطية الصحية AMO تضامن'] },
  { id: 'scholarship', avg: 8, cat: 'edu', at: 'online', link: 'https://www.minhaty.ma', docs: ['cnie', 'bac', 'enroll', 'income'], n: ['Student grant (Minhaty)', 'Bourse étudiante (Minhaty)', 'المنحة الدراسية (منحتي)'] },
  { id: 'license', avg: 10, cat: 'vehicle', at: 'narsa', docs: ['cnie', 'medCert', 'photos', 'driving'], n: ['Driving licence', 'Permis de conduire', 'رخصة السياقة'] },
  { id: 'carGrise', avg: 9, cat: 'vehicle', at: 'narsa', docs: ['cnie', 'carGrise', 'sale', 'carIns'], n: ['Vehicle registration transfer', 'Changement de carte grise', 'تحويل البطاقة الرمادية'] },
  { id: 'autoent', avg: 8, cat: 'biz', at: 'online', link: 'https://www.ae.gov.ma', docs: ['cnie', 'bill', 'photos'], n: ['Auto-entrepreneur card', 'Carte d’auto-entrepreneur', 'بطاقة المقاول الذاتي'] },
  { id: 'tax', avg: 6, cat: 'biz', at: 'tax', docs: ['taxId', 'request'], n: ['Tax certificate', 'Attestation fiscale', 'الشهادة الجبائية'] },
  { id: 'family-record', avg: 8, cat: 'civil', at: 'public', docs: ['cnie', 'family'], n: ['Family record book / family status documents', 'Livret de famille / documents familiaux', 'دفتر الحالة المدنية والوثائق العائلية'], link: 'https://www.watiqa.ma' },
  { id: 'life-certificate', avg: 5, cat: 'civil', at: 'caidat', docs: ['cnie', 'family'], n: ['Certificate of life', 'Certificat de vie', 'شهادة الحياة'], link: 'https://www.idarati.ma' },
  { id: 'nationality', avg: 8, cat: 'justice', at: 'justice', docs: ['cnie', 'birthExt'], n: ['Certificate of Moroccan nationality', 'Certificat de nationalité marocaine', 'شهادة الجنسية المغربية'], link: 'https://www.mahakim.ma' },
  { id: 'court-case', avg: 5, cat: 'justice', at: 'justice', docs: ['caseNumber', 'cnie'], n: ['Court case tracking', 'Suivi des dossiers judiciaires', 'تتبع الملفات القضائية'], link: 'https://www.mahakim.ma' },
  { id: 'commercial-record', avg: 8, cat: 'justice', at: 'justice', docs: ['companyRef', 'taxId'], n: ['Commercial register services', 'Services du registre de commerce', 'خدمات السجل التجاري'], link: 'https://www.mahakim.ma' },
  { id: 'land-title', avg: 8, cat: 'land', at: 'land', docs: ['cnie', 'landRef'], n: ['Land title certificate / property information', 'Certificat de propriété / renseignements fonciers', 'شهادة الملكية والمعلومات العقارية'], link: 'https://www.ancfcc.gov.ma' },
  { id: 'cadastral-plan', avg: 8, cat: 'land', at: 'land', docs: ['cnie', 'landRef'], n: ['Cadastral plan and land survey services', 'Plan cadastral et services du cadastre', 'التصميم العقاري وخدمات المسح العقاري'], link: 'https://www.ancfcc.gov.ma' },
  { id: 'building-permit', avg: 12, cat: 'urban', at: 'urban', docs: ['cnie', 'landRef', 'request'], n: ['Building permit', 'Permis de construire', 'رخصة البناء'], link: 'https://www.rokhas.ma' },
  { id: 'occupancy-permit', avg: 10, cat: 'urban', at: 'urban', docs: ['cnie', 'landRef'], n: ['Building occupancy / conformity permit', 'Permis d’habiter / conformité', 'رخصة السكن أو المطابقة'], link: 'https://www.rokhas.ma' },
  { id: 'business-permit', avg: 10, cat: 'urban', at: 'urban', docs: ['cnie', 'companyRef'], n: ['Business premises and activity permits', 'Autorisations de locaux et d’activité', 'رخص المحلات والأنشطة التجارية'], link: 'https://www.rokhas.ma' },
  { id: 'company-creation', avg: 15, cat: 'biz', at: 'business', docs: ['cnie', 'taxId', 'request'], n: ['Company creation and registration', 'Création et immatriculation d’entreprise', 'إنشاء وتسجيل المقاولة'], link: 'https://www.ompic.ma' },
  { id: 'negative-certificate', avg: 7, cat: 'biz', at: 'business', docs: ['cnie', 'request'], n: ['Company name negative certificate', 'Certificat négatif de dénomination', 'الشهادة السلبية للاسم التجاري'], link: 'https://www.ompic.ma' },
  { id: 'tax-registration', avg: 10, cat: 'biz', at: 'tax', docs: ['cnie', 'companyRef'], n: ['Tax registration and identifiers', 'Immatriculation et identifiants fiscaux', 'التسجيل والتعريفات الجبائية'], link: 'https://www.tax.gov.ma' },
  { id: 'cnss-registration', avg: 10, cat: 'health', at: 'social', docs: ['cnie', 'companyRef'], n: ['CNSS registration and affiliation', 'Immatriculation et affiliation CNSS', 'التسجيل والانخراط في CNSS'], link: 'https://www.cnss.ma' },
  { id: 'family-allowance', avg: 10, cat: 'social', at: 'social', docs: ['cnie', 'family', 'schoolProof'], n: ['Family allowance and social benefits', 'Allocations familiales et prestations sociales', 'التعويضات العائلية والاجتماعية'], link: 'https://www.cnss.ma' },
  { id: 'jobseeker', avg: 8, cat: 'work', at: 'employment', docs: ['cnie', 'bac'], n: ['Jobseeker registration and support', 'Inscription et accompagnement des chercheurs d’emploi', 'التسجيل ومواكبة الباحثين عن عمل'], link: 'https://www.anapec.org' },
  { id: 'vocational-training', avg: 10, cat: 'work', at: 'education', docs: ['cnie', 'bac'], n: ['Vocational training registration', 'Inscription à la formation professionnelle', 'التسجيل في التكوين المهني'], link: 'https://www.ofppt.ma' },
  { id: 'school-certificate', avg: 5, cat: 'edu', at: 'education', docs: ['cnie', 'schoolProof'], n: ['School attendance and enrollment certificates', 'Certificats de scolarité et d’inscription', 'شهادات التمدرس والتسجيل'], link: 'https://www.men.gov.ma' },
  { id: 'degree-equivalence', avg: 12, cat: 'edu', at: 'education', docs: ['cnie', 'bac', 'schoolProof'], n: ['Diploma recognition / equivalence', 'Reconnaissance / équivalence de diplôme', 'معادلة الشهادات'], link: 'https://www.enssup.gov.ma' },
  { id: 'health-coverage', avg: 8, cat: 'health', at: 'health', docs: ['cnie', 'family'], n: ['Health coverage and AMO information', 'Couverture médicale et informations AMO', 'التغطية الصحية ومعلومات AMO'], link: 'https://www.cnss.ma' },
  { id: 'vehicle-fines', avg: 5, cat: 'mobility', at: 'transport', docs: ['cnie', 'carGrise'], n: ['Traffic fines and payment information', 'Infractions routières et informations de paiement', 'مخالفات السير ومعلومات الأداء'], link: 'https://www.narsa.ma' },
  { id: 'vehicle-inspection', avg: 7, cat: 'mobility', at: 'transport', docs: ['carGrise', 'carIns'], n: ['Vehicle technical inspection', 'Visite technique du véhicule', 'الفحص التقني للمركبات'], link: 'https://www.narsa.ma' },
  { id: 'customs-clearance', avg: 12, cat: 'public', at: 'customs', docs: ['cnie', 'companyRef'], n: ['Customs procedures and clearance', 'Formalités et dédouanement', 'إجراءات الجمارك والتخليص'], link: 'https://www.douane.gov.ma' },
  { id: 'complaint', avg: 6, cat: 'public', at: 'online', docs: ['cnie', 'request'], n: ['Public administration complaint / suggestion', 'Réclamation ou suggestion à l’administration', 'شكاية أو اقتراح للإدارة'], link: 'https://www.chikaya.ma' },
  { id: 'local-authorizations', avg: 10, cat: 'urban', at: 'urban', docs: ['cnie', 'request'], n: ['Local administrative authorizations', 'Autorisations administratives locales', 'الرخص الإدارية المحلية'], link: 'https://www.rokhas.ma' },
  { id: 'public-procurement', avg: 10, cat: 'public', at: 'online', docs: ['companyRef', 'taxId'], n: ['Public procurement and tender services', 'Marchés publics et appels d’offres', 'الصفقات العمومية وطلبات العروض'], link: 'https://www.marchespublics.gov.ma' },
  { id: 'social-registry-update', avg: 8, cat: 'social', at: 'online', docs: ['cnie', 'phone', 'members'], n: ['Update household information in the RSU', 'Mise à jour des informations du ménage au RSU', 'تحيين معلومات الأسرة في السجل الاجتماعي الموحد'], link: 'https://www.rsu.ma' }
]

// Search aliases (Darija / Arabic / French) so people find services in their own words
export const KW: Record<string, string> = {
  cnie: 'cin carte nationale بطاقة تعريف بطاقة وطنية كارت id تجديد renouvellement',
  passport: 'passeport باسبور جواز سفر',
  visa: 'visa فيزا تأشيرة schengen شنغن voyage سفر',
  birth: 'naissance ازدياد عقد ازدياد copie acte',
  marriage: 'mariage زواج عقد زواج',
  death: 'décès deces وفاة موت mort',
  legal: 'légalisation legalisation تصحيح الإمضاء امضاء signature',
  copy: 'copie conforme مطابقة نسخة مطابقة للأصل légalisation',
  criminal: 'casier judiciaire سجل عدلي bulletin',
  electoral: 'élection vote انتخابات تسجيل لوائح انتخابية',
  residence: 'résidence سكنى شهادة السكنى domicile adresse',
  rsu: 'registre social سجل اجتماعي سجل السكان rsu',
  aid: 'aide sociale دعم اجتماعي دعم مباشر منحة allocation',
  amo: 'amo tadamon تضامن تغطية صحية راميد ramed assurance maladie',
  scholarship: 'bourse منحة منحتي minhaty étudiant طالب',
  license: 'permis conduire رخصة سياقة بيرمي',
  carGrise: 'carte grise بطاقة رمادية سيارة voiture véhicule كارط كريز',
  autoent: 'auto-entrepreneur مقاول ذاتي',
  tax: 'impôt impot fiscal ضريبة جبائية attestation fiscale'
}

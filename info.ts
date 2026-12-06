// Fees and "where to go" notes. [English, Français, العربية]. Check official sources before publishing.
type L3 = [string, string, string]

export const LABEL: Record<'fee' | 'ask' | 'go' | 'all' | 'live', L3> = {
  fee: ['Fee', 'Frais', 'الرسوم'],
  ask: ['Not listed yet. Ask at the office.', 'Non renseigné. Demandez au bureau.', 'مازال ما تأكدناش منها. سول فالإدارة.'],
  go: ['Your office', 'Votre bureau', 'غادي تمشي لـ'],
  all: ['All areas', 'Toutes les zones', 'جميع المناطق'],
  live: ['Choose the district or commune where you live.', 'Choisissez l’arrondissement ou la commune où vous habitez.', 'ختار المقاطعة أو الجماعة اللي ساكن فيها.']
}

export const FEES: Record<string, L3> = {
  cnie: ['75 DH (50 DH under 12)', '75 DH (50 DH moins de 12 ans)', '75 درهم (50 درهم لأقل من 12 سنة)'],
  passport: ['500 DH e-stamp', 'E-timbre de 500 DH', 'تمبر إلكتروني 500 درهم']
}

export const NOTES: Record<string, L3> = {
  cnie: ['Made at a police ID centre, not at the commune. Pre-apply on cnie.ma.', 'Se fait dans un centre d’identité de la police, pas à la commune. Pré-demande sur cnie.ma.', 'كتدار فمركز البطاقة الوطنية عند الأمن، ماشي فالجماعة. دير الطلب المسبق فـ cnie.ma.'],
  passport: ['Start on passeport.ma, then file at the local administrative office of your address.', 'Commencez sur passeport.ma, puis déposez à l’annexe administrative de votre domicile.', 'بدا فـ passeport.ma ومن بعد دفع الملف فالملحقة الإدارية ديال سكناك.'],
  birth: ['Issued where the birth was registered, or order on watiqa.ma.', 'Délivré là où la naissance est enregistrée, ou sur watiqa.ma.', 'كيتعطى من البلاصة فين تسجلات الولادة، أو طلبو من watiqa.ma.'],
  license: ['Handled through NARSA, not the commune.', 'Géré par la NARSA, pas par la commune.', 'كتدار عن طريق NARSA، ماشي الجماعة.'],
  carGrise: ['Handled through NARSA, not the commune.', 'Géré par la NARSA, pas par la commune.', 'كتدار عن طريق NARSA، ماشي الجماعة.']
}

export const MORE: Record<'missing' | 'share' | 'listen' | 'noVoice' | 'priority' | 'proof', L3> = {
  missing: ['Still missing', 'Il vous manque', 'شنو ناقصك'],
  share: ['Send the list by email', 'Envoyer la liste par e-mail', 'صيفط اللائحة فالإيميل'],
  listen: ['Listen', 'Écouter', 'سمع'],
  noVoice: ['No voice for this language on this device.', 'Aucune voix pour cette langue sur cet appareil.', 'هاد الجهاز ما فيهش صوت بالعربية.'],
  priority: ['I am elderly, pregnant or have a disability', 'Personne âgée, enceinte ou en situation de handicap', 'أنا شخص مسن، أو حامل، أو في وضعية إعاقة'],
  proof: ['Priority may be checked at the counter.', 'La priorité peut être vérifiée au guichet.', 'يمكن التأكد من الأولوية فالشباك.']
}

// Where to get a document (only the ones listed here show a hint)
export const WHERE: Record<string, L3> = {
  birthExt: ['Civil status office of your birthplace, or watiqa.ma', 'Bureau d’état civil du lieu de naissance, ou watiqa.ma', 'مكتب الحالة المدنية فين تسجلتي، أو watiqa.ma'],
  resCert: ['Police, gendarmerie or local authority of your address', 'Police, gendarmerie ou autorité locale de votre domicile', 'الأمن أو الدرك أو السلطة المحلية ديال سكناك'],
  photos: ['Any photo studio', 'Un studio photo', 'عند المصور'],
  photos4: ['Any photo studio', 'Un studio photo', 'عند المصور'],
  photo1: ['Any photo studio', 'Un studio photo', 'عند المصور'],
  medCert: ['A doctor', 'Un médecin', 'عند الطبيب']
}

// Documents you can get online: shown as a tappable link next to the document.
// To add one, add a line here (key = document id from services.ts).
export const DOC_LINK: Record<string, string> = {
  birthExt: 'https://www.watiqa.ma'
}

// Services where you can pre-apply online before going to the office.
export const PRE: Record<string, string> = {
  cnie: 'https://www.cnie.ma',
  passport: 'https://www.passeport.ma'
}

export const LINKS: Record<'getOnline' | 'preApply', L3> = {
  getOnline: ['Get it online', 'À obtenir en ligne', 'تجيبها من الأنترنت'],
  preApply: ['Pre-apply online first', 'Faire la pré-demande en ligne', 'دير الطلب المسبق فالأنترنت']
}

export const CROWD: Record<'busy' | 'medium' | 'empty' | 'none', L3> = {
  busy: ['Crowded', 'Très fréquenté', 'مزدحم'],
  medium: ['Moderately busy', 'Affluence moyenne', 'ازدحام متوسط'],
  empty: ['Empty', 'Vide', 'فارغ'],
  none: ['No status', 'Pas d’information', 'بدون حالة']
}
export const FILE: Record<'received' | 'processing' | 'ready' | 'none', L3> = {
  received: ['File received', 'Dossier reçu', 'توصلنا بالملف'],
  processing: ['File being processed', 'Dossier en traitement', 'الملف كيتعالج'],
  ready: ['File ready', 'Dossier prêt', 'الملف واجد'],
  none: ['No status', 'Pas d’information', 'بدون حالة']
}
export const HEAD: Record<'crowd' | 'file' | 'office', L3> = {
  crowd: ['Office crowding', 'Affluence du bureau', 'حالة الزحام'],
  file: ['File status', 'État du dossier', 'حالة الملف'],
  office: ['Office', 'Bureau', 'المكتب']
}
export const CROWD_STYLE = { busy: 'border-red-400 bg-red-400/10 text-red-300', medium: 'border-gold bg-gold-tint text-gold', empty: 'border-green-dark bg-green-tint text-green', none: 'border-line text-muted' }

export const PRIO: Record<'elderly' | 'pregnant' | 'disabled' | 'none' | 'label' | 'col' | 'waiting', L3> = {
  elderly: ['Elderly', 'Personne âgée', 'مسن'],
  pregnant: ['Pregnant', 'Enceinte', 'حامل'],
  disabled: ['Disability', 'Handicap', 'ذو إعاقة'],
  none: ['No priority', 'Sans priorité', 'بدون أولوية'],
  label: ['Priority case', 'Cas prioritaire', 'حالة الأولوية'],
  col: ['Priority', 'Priorité', 'الأولوية'],
  waiting: ['Priority people waiting', 'Prioritaires en attente', 'أشخاص عندهم الأولوية كيتسناو']
}
export const LATE: L3 = ['You were skipped because you were late. Ask the clerk to recall you.', 'Vous avez été passé à cause de votre retard. Demandez à l’agent de vous rappeler.', 'تم تجاوزك بسبب التأخر. طلب من الموظف يعاود ينادي عليك.']

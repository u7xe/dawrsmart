import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

export type Lang = 'en' | 'fr' | 'ar' | 'zgh'
const IDX: Record<Lang, number> = { en: 0, fr: 1, ar: 2, zgh: 1 }
import { SERVICES, DOCS, CATS } from './services'
import { OFFICES, CITIES } from './offices'
import { Z } from './zgh'
export { SERVICES }

// [English, Français, العربية]
const T: Record<string, [string, string, string]> = {
  'nav.citizen': ['Citizen', 'Citoyen', 'المواطن'], 'nav.clerk': ['Clerk desk', 'Guichet', 'الموظف'], 'nav.verify': ['Document check', 'Vérification', 'فحص الوثائق'], 'nav.analytics': ['Analytics', 'Statistiques', 'الإحصائيات'],
  'hero.title': ['Your turn, on your time.', 'Votre tour, à votre heure.', 'دورك، في وقتك.'],
  'hero.sub': ['Book a slot, bring the right documents, and follow your place in line from your phone — at any public administration office in Morocco.', 'Réservez un créneau, apportez les bons documents et suivez votre place dans la file depuis votre téléphone, dans toute administration publique au Maroc.', 'احجز موعداً، أحضر الوثائق الصحيحة، وتابع مكانك في الطابور من هاتفك، في أي إدارة عمومية بالمغرب.'],
  'cta.book': ['Book an appointment', 'Prendre rendez-vous', 'احجز موعداً'], 'cta.clerk': ['Open clerk desk', 'Ouvrir le guichet', 'افتح مكتب الموظف'],
  'f1.t': ['Smart booking', 'Réservation intelligente', 'حجز ذكي'], 'f1.d': ['Pick a service and a time. No more arriving at dawn to get a number.', 'Choisissez un service et une heure. Plus besoin d’arriver à l’aube pour un numéro.', 'اختر الخدمة والوقت. لا حاجة للحضور فجراً للحصول على رقم.'],
  'f2.t': ['Document check', 'Vérification des pièces', 'فحص الوثائق'], 'f2.d': ['See exactly what each service requires and check your scans are readable before you go.', 'Consultez les pièces exigées et vérifiez la lisibilité de vos scans avant de vous déplacer.', 'اعرف الوثائق المطلوبة لكل خدمة وتأكد من وضوح نسخك قبل الذهاب.'],
  'f3.t': ['Live queue', 'File en direct', 'طابور مباشر'], 'f3.d': ['Your position updates the moment the clerk calls the next citizen.', 'Votre position se met à jour dès que l’agent appelle le citoyen suivant.', 'يتحدّث ترتيبك لحظة نداء الموظف على المواطن التالي.'],
  'live.now': ['Now serving', 'En cours', 'الرقم الحالي'], 'live.waiting': ['Waiting', 'En attente', 'في الانتظار'], 'live.tag': ['Live from the demo office', 'En direct du bureau de démonstration', 'مباشر من مكتب العرض'],
  'c.s1': ['Choose a service', 'Choisir un service', 'اختر الخدمة'], 'c.s2': ['Check your documents', 'Vérifier vos pièces', 'تحقق من وثائقك'], 'c.s3': ['Your details', 'Vos informations', 'معلوماتك'], 'c.avg': ['about {n} min per visit', 'environ {n} min par visite', 'حوالي {n} دقائق للزيارة'],
  'c.hint': ['Tick each document you have ready.', 'Cochez chaque pièce que vous avez.', 'ضع علامة على كل وثيقة جاهزة لديك.'], 'c.allDocs': ['Tick every document to continue.', 'Cochez toutes les pièces pour continuer.', 'حدّد كل الوثائق للمتابعة.'],
  'c.continue': ['Continue', 'Continuer', 'متابعة'], 'c.back': ['Back', 'Retour', 'رجوع'], 'c.name': ['Full name', 'Nom complet', 'الاسم الكامل'], 'c.phone': ['Phone number', 'Numéro de téléphone', 'رقم الهاتف'], 'c.slot': ['Time slot today', 'Créneau aujourd’hui', 'موعد اليوم'],
  'c.confirm': ['Confirm booking', 'Confirmer la réservation', 'تأكيد الحجز'], 'c.eName': ['Enter your full name (2+ words).', 'Saisissez votre nom complet.', 'أدخل اسمك الكامل.'], 'c.ePhone': ['Use a Moroccan number, e.g. 0612345678.', 'Numéro marocain requis, ex. 0612345678.', 'أدخل رقماً مغربياً مثل 0612345678.'], 'c.eSlot': ['Choose a time slot.', 'Choisissez un créneau.', 'اختر موعداً.'],
  't.yours': ['Your ticket', 'Votre ticket', 'تذكرتك'], 't.ahead': ['Ahead of you', 'Avant vous', 'قبلك'], 't.wait': ['Estimated wait', 'Attente estimée', 'الانتظار المتوقع'], 't.min': ['min', 'min', 'د'], 't.now': ['Now serving', 'En cours', 'الرقم الحالي'],
  't.waiting': ['Waiting for your turn', 'En attente de votre tour', 'في انتظار دورك'], 't.serving': ['It’s your turn — go to the counter', 'C’est votre tour — rendez-vous au guichet', 'حان دورك — توجه إلى الشباك'], 't.done': ['Visit completed', 'Visite terminée', 'انتهت الزيارة'], 't.skipped': ['You were skipped — ask the clerk to recall you', 'Vous avez été passé — demandez à l’agent de vous rappeler', 'تم تجاوزك — اطلب من الموظف إعادة النداء'],
  't.recalled': ['The clerk is calling you again', 'L’agent vous rappelle', 'الموظف ينادي عليك مجدداً'], 't.new': ['New booking', 'Nouvelle réservation', 'حجز جديد'], 't.scan': ['Scan to follow on your phone', 'Scannez pour suivre sur votre téléphone', 'امسح الرمز للمتابعة من هاتفك'],
  'k.title': ['Clerk desk', 'Guichet', 'مكتب الموظف'], 'k.current': ['At the counter', 'Au guichet', 'عند الشباك'], 'k.none': ['No one at the counter', 'Personne au guichet', 'لا أحد عند الشباك'], 'k.next': ['NEXT CITIZEN', 'CITOYEN SUIVANT', 'المواطن التالي'], 'k.skip': ['Skip', 'Passer', 'تجاوز'], 'k.recall': ['Recall', 'Rappeler', 'إعادة النداء'],
  'k.waiting': ['Waiting', 'En attente', 'في الانتظار'], 'k.served': ['Served', 'Servis', 'تمت خدمتهم'], 'k.skipped': ['Skipped', 'Passés', 'متجاوَزون'], 'k.today': ['Today’s appointments', 'Rendez-vous du jour', 'مواعيد اليوم'], 'k.empty': ['No one is waiting.', 'Personne en attente.', 'لا أحد في الانتظار.'], 'k.reset': ['Reset demo data', 'Réinitialiser la démo', 'إعادة ضبط العرض'],
  'k.num': ['Ticket', 'Ticket', 'التذكرة'], 'k.name': ['Citizen', 'Citoyen', 'المواطن'], 'k.service': ['Service', 'Service', 'الخدمة'], 'k.slot': ['Slot', 'Créneau', 'الموعد'], 'k.status': ['Status', 'Statut', 'الحالة'], 'k.requeue': ['Back in line', 'Remettre en file', 'إرجاع للطابور'],
  'st.waiting': ['Waiting', 'En attente', 'ينتظر'], 'st.serving': ['Serving', 'En cours', 'قيد الخدمة'], 'st.done': ['Done', 'Terminé', 'منتهٍ'], 'st.skipped': ['Skipped', 'Passé', 'متجاوَز'],
  'v.title': ['Document check', 'Vérification de document', 'فحص الوثيقة'], 'v.sub': ['Upload a photo or scan. We read it on your device and tell you whether it is legible.', 'Importez une photo ou un scan. Il est lu sur votre appareil pour vérifier sa lisibilité.', 'ارفع صورة أو مسحاً ضوئياً. تتم قراءته على جهازك لمعرفة مدى وضوحه.'],
  'v.choose': ['Choose an image', 'Choisir une image', 'اختر صورة'], 'v.run': ['Analyze document', 'Analyser le document', 'حلّل الوثيقة'], 'v.reading': ['Reading text…', 'Lecture du texte…', 'جارٍ قراءة النص…'], 'v.conf': ['Readability', 'Lisibilité', 'الوضوح'], 'v.words': ['Words found', 'Mots détectés', 'كلمات مكتشفة'],
  'v.good': ['Clear', 'Nette', 'واضحة'], 'v.fair': ['Fair — a sharper photo would help', 'Moyenne — une photo plus nette aiderait', 'متوسطة — صورة أوضح ستفيد'], 'v.poor': ['Hard to read — retake in better light', 'Difficile à lire — reprenez la photo avec plus de lumière', 'صعبة القراءة — أعد التصوير بإضاءة أفضل'],
  'v.c.text': ['Enough text detected', 'Texte suffisant détecté', 'تم اكتشاف نص كافٍ'], 'v.c.date': ['A date was found', 'Une date a été trouvée', 'تم العثور على تاريخ'], 'v.c.id': ['An ID-like number was found', 'Un numéro d’identité a été trouvé', 'تم العثور على رقم هوية'], 'v.c.name': ['A name-like line was found', 'Une ligne de nom a été trouvée', 'تم العثور على سطر اسم'],
  'v.text': ['Extracted text', 'Texte extrait', 'النص المستخرج'], 'v.err': ['Could not read this image. Try another file.', 'Lecture impossible. Essayez un autre fichier.', 'تعذرت قراءة الصورة. جرّب ملفاً آخر.'], 'v.first': ['OCR language data downloads on first use and needs an internet connection.', 'Les données de langue OCR se téléchargent à la première utilisation (connexion requise).', 'تُحمَّل بيانات اللغة عند أول استخدام وتتطلب اتصالاً بالإنترنت.'],
  'v.disc': ['This is a basic legibility check only. DawrSmart does not authenticate or validate official documents.', 'Il s’agit d’un simple contrôle de lisibilité. DawrSmart n’authentifie ni ne valide les documents officiels.', 'هذا فحص أساسي للوضوح فقط. لا تقوم دورك ذكي بالتحقق من صحة الوثائق الرسمية أو اعتمادها.'],
  'a.title': ['Analytics', 'Statistiques', 'الإحصائيات'], 'a.demo': ['Demo data — not real figures', 'Données de démonstration — chiffres fictifs', 'بيانات تجريبية — أرقام غير حقيقية'], 'a.vol': ['Bookings by appointment hour', 'Réservations par heure de rendez-vous', 'الحجوزات حسب ساعة الموعد'], 'a.wait': ['Average wait by service (min)', 'Attente moyenne par service (min)', 'متوسط الانتظار حسب الخدمة (د)'],
  'a.today': ['Today, live', 'Aujourd’hui, en direct', 'اليوم، مباشر'], 'a.booked': ['Booked', 'Réservés', 'محجوزة'], 'a.noshow': ['No-show rate', 'Taux d’absence', 'نسبة الغياب'], 'a.saved': ['Hours saved this week', 'Heures économisées cette semaine', 'ساعات موفَّرة هذا الأسبوع'],
  'foot': ['Demo mode — data stays in this browser.', 'Mode démo — les données restent dans ce navigateur.', 'وضع العرض — تبقى البيانات في هذا المتصفح.'],
}

for (const c of CATS) T['cat.' + c.id] = c.n
for (const s of SERVICES) T['s.' + s.id] = s.n
for (const k in DOCS) T['doc.' + k] = DOCS[k]
T['c.note'] = ['Preparation checklist only — it may be incomplete or vary by office. Confirm the exact required documents on the linked official portal or with the local administration before travelling.', 'Liste indicative — elle peut être incomplète ou varier selon le bureau. Confirmez les pièces exactes sur le portail officiel lié ou auprès de l’administration locale avant de vous déplacer.', 'هذه لائحة استرشادية وقد تكون غير مكتملة أو تختلف حسب المكتب. تأكد من الوثائق الدقيقة عبر البوابة الرسمية المرتبطة أو لدى الإدارة المحلية قبل التنقل.']
T['c.best'] = ['Pick the quietest slot ({n})', 'Choisir le créneau le plus calme ({n})', 'اختر أهدأ موعد ({n})']
T['c.legend'] = ['Green is quiet, gold is busy, red is very busy.', 'Vert : calme, doré : chargé, rouge : très chargé.', 'الأخضر هادئ، الذهبي مزدحم، الأحمر مزدحم جداً.']
T['t.notify'] = ['Notify me when it’s close', 'Me prévenir quand c’est bientôt', 'نبّهني عندما يقترب دوري']
T['t.cal'] = ['Add to calendar', 'Ajouter au calendrier', 'أضف إلى التقويم']
for (const c of CITIES) T['city.' + c.id] = c.n
for (const o of OFFICES) T['o.' + o.id] = o.n
T['c.s4'] = ['Choose your office', 'Choisir votre bureau', 'اختر مكتبك']
T['c.useLoc'] = ['Find the nearest office', 'Trouver le bureau le plus proche', 'ابحث عن أقرب مكتب']
T['c.locNote'] = ['Your location is used only on your device to sort offices. DawrSmart never sends or stores it.', 'Votre position sert uniquement sur votre appareil à trier les bureaux. DawrSmart ne l’envoie ni ne l’enregistre.', 'يُستعمل موقعك على جهازك فقط لترتيب المكاتب. لا تقوم دورك ذكي بإرساله ولا بتخزينه.']
T['c.locDenied'] = ['Location unavailable. Choose your office below.', 'Position indisponible. Choisissez votre bureau ci-dessous.', 'الموقع غير متاح. اختر مكتبك من اللائحة.']
T['c.km'] = ['km', 'km', 'كم']
T['c.directions'] = ['Directions', 'Itinéraire', 'الاتجاهات']
T['u.required'] = ['Please sign in to continue.', 'Connectez-vous pour continuer.', 'سجّل الدخول للمتابعة.']
T['u.contact'] = ['Contact (email or phone)', 'Contact (e-mail ou téléphone)', 'وسيلة التواصل (بريد أو هاتف)']
T['u.eCnie'] = ['Enter a valid CNIE number, e.g. AB123456.', 'Saisissez un numéro de CNIE valide, ex. AB123456.', 'أدخل رقم بطاقة وطنية صحيحاً، مثل AB123456.']
T['u.signin'] = ['Sign in', 'Se connecter', 'تسجيل الدخول']
T['u.register'] = ['Create account', 'Créer un compte', 'إنشاء حساب']
T['u.method'] = ['Sign-in method', 'Méthode de connexion', 'طريقة الدخول']
T['u.email'] = ['Email', 'E-mail', 'البريد الإلكتروني']
T['u.cnie'] = ['National ID', 'CNIE', 'البطاقة الوطنية']
T['u.phone'] = ['Phone', 'Téléphone', 'الهاتف']
T['u.id.email'] = ['Email address', 'Adresse e-mail', 'عنوان البريد الإلكتروني']
T['u.id.cnie'] = ['National ID number (CNIE)', 'Numéro de CNIE', 'رقم البطاقة الوطنية']
T['u.id.phone'] = ['Phone number', 'Numéro de téléphone', 'رقم الهاتف']
T['u.pass'] = ['Password', 'Mot de passe', 'كلمة السر']
T['u.pass8'] = ['At least 8 characters.', '8 caractères minimum.', '8 أحرف على الأقل.']
T['u.eId'] = ['This identifier is not valid.', 'Cet identifiant n’est pas valide.', 'هذا المعرّف غير صالح.']
T['u.eExists'] = ['An account already exists. Sign in instead.', 'Un compte existe déjà. Connectez-vous.', 'الحساب موجود مسبقاً. سجّل الدخول.']
T['u.eInvalid'] = ['Wrong identifier or password.', 'Identifiant ou mot de passe incorrect.', 'المعرّف أو كلمة السر غير صحيحة.']
T['u.hello'] = ['Hello', 'Bonjour', 'مرحباً']
T['u.out'] = ['Sign out', 'Se déconnecter', 'تسجيل الخروج']
T['u.hint'] = ['Your identifier is kept only as a one-way hash and your password is salted, both on this device.', 'Votre identifiant n’est conservé que sous forme de hash et votre mot de passe est salé, sur cet appareil.', 'يُحفظ معرّفك كبصمة لا رجعة فيها وكلمة السر مملّحة، على هذا الجهاز فقط.']
T['c.searchOffice'] = ['Search your district', 'Rechercher votre arrondissement', 'قلب على المقاطعة ديالك']
T['h.badge'] = ['Morocco-wide service directory · local offices expanding', 'Annuaire national des services · bureaux locaux en cours d’ajout', 'دليل خدمات وطني · إضافة المكاتب المحلية مستمرة']
T['h.services'] = ['Services', 'Services', 'الخدمات']
T['h.offices'] = ['Listed local offices', 'Bureaux locaux répertoriés', 'المكاتب المحلية المدرجة']
T['h.langs'] = ['Languages', 'Langues', 'اللغات']
T['h.how'] = ['How it works', 'Comment ça marche', 'كيفاش كيخدم']
T['h.end'] = ['Ready to skip the long wait?', 'Prêt à éviter la longue attente ?', 'واجد باش تهنى من الانتظار الطويل؟']
T['h.all'] = ['All services', 'Tous les services', 'جميع الخدمات']
T['h.quick'] = ['Quick access', 'Accès rapide', 'وصول سريع']
T['c.search'] = ['Search a service', 'Rechercher un service', 'ابحث عن خدمة']

interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: (k: string, v?: Record<string, string | number>) => string; dir: 'rtl' | 'ltr' }
const C = createContext<Ctx>(null as unknown as Ctx)
export const useI18n = () => useContext(C)

export function I18n({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('dawrsmart:lang') as Lang) || 'fr')
  const dir = lang === 'ar' ? 'rtl' : 'ltr'
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = dir; localStorage.setItem('dawrsmart:lang', lang) }, [lang, dir])
  const t: Ctx['t'] = (k, v) => { let s = (lang === 'zgh' ? Z[k] : undefined) ?? T[k]?.[IDX[lang]] ?? k; if (v) for (const x in v) s = s.replace(`{${x}}`, String(v[x])); return s }
  return <C.Provider value={{ lang, setLang, t, dir }}>{children}</C.Provider>
}

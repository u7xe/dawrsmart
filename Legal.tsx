import { useI18n } from './i18n'
import { Card } from './ui'

type L3 = [string, string, string] // [English, Français, العربية]
type Sec = [L3, L3] // [heading, text]

// Contact address for data requests. Leave empty until a real address exists: the line is hidden when empty.
const CONTACT = (import.meta.env.VITE_DATA_CONTACT_EMAIL as string | undefined)?.trim() ?? ''

export const LEGAL_NAV: Record<'privacy' | 'terms' | 'note', L3> = {
  privacy: ['Privacy policy', 'Politique de confidentialité', 'سياسة الخصوصية'],
  terms: ['Terms of use', 'Conditions d’utilisation', 'شروط الاستخدام'],
  note: ['DawrSmart is an independent pilot project, not an official government system.', 'DawrSmart est un projet pilote indépendant, pas un système officiel du gouvernement.', 'دورك ذكي مشروع تجريبي مستقل، وليس نظاماً رسمياً تابعاً للحكومة.']
}

const NOTICE: L3 = [
  'DawrSmart is an independent pilot project. It is not an official system and is not affiliated with the Moroccan government or any administration. Information about documents, fees and offices is for guidance only: always check the official source.',
  'DawrSmart est un projet pilote indépendant. Ce n’est pas un système officiel et il n’est affilié ni au gouvernement marocain ni à aucune administration. Les informations sur les pièces, les frais et les bureaux sont données à titre indicatif : vérifiez toujours la source officielle.',
  'دورك ذكي مشروع تجريبي مستقل. ليس نظاماً رسمياً ولا يتبع للحكومة المغربية أو لأي إدارة. المعلومات المتعلقة بالوثائق والرسوم والمكاتب للإرشاد فقط، وتحقق دائماً من المصدر الرسمي.'
]

const PRIVACY: Sec[] = [
  [['What we collect', 'Ce que nous collectons', 'ما الذي نجمعه'], [
    'When you create an account: your name, your CNIE number, and an email address or phone number. For each booking: your name, phone number, the service, the office, the day and the time.',
    'À la création du compte : votre nom, votre numéro de CNIE et une adresse e-mail ou un numéro de téléphone. Pour chaque réservation : votre nom, votre téléphone, le service, le bureau, le jour et l’heure.',
    'عند إنشاء الحساب: اسمك ورقم بطاقتك الوطنية وبريد إلكتروني أو رقم هاتف. ولكل حجز: اسمك ورقم هاتفك والخدمة والمكتب واليوم والوقت.'
  ]],
  [['Why', 'Pourquoi', 'لماذا'], [
    'To create your account, to let you book and follow your tickets, and so that the staff of the office can call you.',
    'Pour créer votre compte, vous permettre de réserver et de suivre vos tickets, et pour que le personnel du bureau puisse vous appeler.',
    'لإنشاء حسابك، ولتمكينك من الحجز ومتابعة تذاكرك، ولكي يتمكن موظفو المكتب من مناداتك.'
  ]],
  [['Who can see it', 'Qui peut le voir', 'من يمكنه رؤيتها'], [
    'You, and the staff of the office you booked with (they see the name and phone of the tickets of their office). The public queue shows only the ticket number, service, time, status and office, never names or phone numbers.',
    'Vous, et le personnel du bureau où vous avez réservé (ils voient le nom et le téléphone des tickets de leur bureau). La file publique n’affiche que le numéro, le service, l’heure, le statut et le bureau, jamais les noms ni les téléphones.',
    'أنت، وموظفو المكتب الذي حجزت فيه (يرون اسم وهاتف تذاكر مكتبهم). أما الطابور العام فلا يعرض إلا رقم التذكرة والخدمة والوقت والحالة والمكتب، ولا يعرض الأسماء أو الهواتف أبداً.'
  ]],
  [['Where it is stored', 'Où c’est stocké', 'أين تُحفظ'], [
    'In a Supabase database (Europe, Ireland). The site is served by Vercel. They process data only to run the site. We do not sell your data and do not share it with other parties.',
    'Dans une base Supabase (Europe, Irlande). Le site est servi par Vercel. Ils traitent les données uniquement pour faire fonctionner le site. Nous ne vendons pas vos données et ne les partageons avec aucun autre tiers.',
    'في قاعدة بيانات Supabase (أوروبا، إيرلندا)، ويُقدَّم الموقع عبر Vercel. يعالجان البيانات فقط لتشغيل الموقع. لا نبيع بياناتك ولا نشاركها مع أطراف أخرى.'
  ]],
  [['Documents and location', 'Documents et position', 'الوثائق والموقع'], [
    'The document check runs on your device: the image is not uploaded or stored. Your location is used on your device only to sort offices; it is not sent or stored.',
    'La vérification de document s’exécute sur votre appareil : l’image n’est ni envoyée ni stockée. Votre position sert uniquement sur votre appareil à trier les bureaux ; elle n’est ni envoyée ni stockée.',
    'فحص الوثيقة يتم على جهازك: لا تُرفع الصورة ولا تُحفظ. ويُستعمل موقعك على جهازك فقط لترتيب المكاتب، ولا يُرسل ولا يُحفظ.'
  ]],
  [['Keeping and deleting', 'Conservation et suppression', 'الاحتفاظ والحذف'], [
    'Your tickets stay in “My tickets” until you remove them. Your account data is kept until you delete your account yourself (“Delete my account” on the account page), which removes your name, CNIE and phone and cancels your waiting tickets. No fixed retention period has been set yet for this pilot.',
    'Vos tickets restent dans « Mes tickets » jusqu’à ce que vous les supprimiez. Les données du compte sont conservées jusqu’à ce que vous supprimiez vous-même votre compte (« Supprimer mon compte » sur la page du compte), ce qui efface votre nom, votre CNIE et votre téléphone et annule vos tickets en attente. Aucune durée de conservation fixe n’a encore été définie pour ce pilote.',
    'تبقى تذاكرك في «تذاكري» إلى أن تحذفها. وتُحفظ بيانات الحساب إلى أن تحذف حسابك بنفسك («حذف حسابي» في صفحة الحساب)، فيُمحى اسمك ورقم بطاقتك وهاتفك وتُلغى تذاكرك التي في الانتظار. لم تُحدَّد بعد مدة احتفاظ ثابتة لهذا المشروع التجريبي.'
  ]],
  [['Your rights', 'Vos droits', 'حقوقك'], [
    'You can ask to see, correct or delete your data. This pilot has not been reviewed by a legal specialist: we aim to respect the Moroccan law on personal data (Law 09-08) but we do not claim full compliance.',
    'Vous pouvez demander à consulter, corriger ou supprimer vos données. Ce pilote n’a pas été revu par un juriste : nous visons le respect de la loi marocaine sur les données personnelles (loi 09-08) sans prétendre à une conformité totale.',
    'يمكنك أن تطلب الاطلاع على بياناتك أو تصحيحها أو حذفها. لم يراجع هذا المشروع التجريبي مختص قانوني: نسعى إلى احترام القانون المغربي لحماية المعطيات الشخصية (القانون 09-08) دون ادعاء الامتثال الكامل.'
  ]]
]

const TERMS: Sec[] = [
  [['The service', 'Le service', 'الخدمة'], [
    'DawrSmart helps you find out which documents to bring, which office to go to, and to book a time and follow your place in the queue. A booking does not replace the rules of the administration: the office decides.',
    'DawrSmart vous aide à savoir quelles pièces apporter et à quel bureau aller, à réserver un horaire et à suivre votre place. Une réservation ne remplace pas les règles de l’administration : c’est le bureau qui décide.',
    'يساعدك دورك ذكي على معرفة الوثائق المطلوبة والمكتب المناسب، وعلى حجز موعد ومتابعة دورك. الحجز لا يغني عن قواعد الإدارة، والقرار يرجع إلى المكتب.'
  ]],
  [['No guarantee', 'Aucune garantie', 'بدون ضمان'], [
    'This is a pilot. Waiting times are estimates, information may be incomplete or out of date, and the service may be interrupted. Always check the official source.',
    'Ceci est un pilote. Les temps d’attente sont des estimations, les informations peuvent être incomplètes ou dépassées et le service peut être interrompu. Vérifiez toujours la source officielle.',
    'هذا مشروع تجريبي. أوقات الانتظار تقديرية، وقد تكون المعلومات ناقصة أو قديمة، وقد تتوقف الخدمة. تحقق دائماً من المصدر الرسمي.'
  ]],
  [['Your account', 'Votre compte', 'حسابك'], [
    'Your account is personal. Give true information. You can have at most 4 active tickets, and not two at the same time.',
    'Votre compte est personnel. Donnez des informations exactes. Vous pouvez avoir au maximum 4 tickets actifs, et pas deux au même horaire.',
    'حسابك شخصي. قدّم معلومات صحيحة. يمكنك أن تملك 4 تذاكر نشطة كحد أقصى، وليس تذكرتان في نفس الوقت.'
  ]],
  [['Fair use', 'Usage loyal', 'الاستعمال العادل'], [
    'Do not book to block slots, do not try to access other people’s data or to disturb the service. Accounts that do so may be removed.',
    'Ne réservez pas pour bloquer des créneaux, n’essayez pas d’accéder aux données d’autrui ni de perturber le service. Les comptes concernés peuvent être supprimés.',
    'لا تحجز بقصد حجب المواعيد، ولا تحاول الوصول إلى بيانات الآخرين أو تعطيل الخدمة. قد تُحذف الحسابات المخالفة.'
  ]]
]

const TITLE: Record<'privacy' | 'terms', L3> = { privacy: LEGAL_NAV.privacy, terms: LEGAL_NAV.terms }
const CONTACT_L: L3 = ['Contact for data requests:', 'Contact pour les demandes sur vos données :', 'للتواصل بخصوص طلبات البيانات:']

export default function Legal({ kind }: { kind: 'privacy' | 'terms' }) {
  const { lang } = useI18n()
  const li = lang === 'ar' ? 2 : lang === 'en' ? 0 : 1
  const secs = kind === 'privacy' ? PRIVACY : TERMS
  return (
    <div className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-2xl font-semibold">{TITLE[kind][li]}</h1>
      <p className="mt-6 rounded-xl border border-gold/30 bg-gold-tint p-4 text-sm leading-relaxed text-gold" role="note">{NOTICE[li]}</p>
      <div className="mt-6 space-y-4">
        {secs.map(([h, p], i) => (
          <Card key={i} className="!p-6">
            <h2 className="font-medium">{h[li]}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{p[li]}</p>
          </Card>
        ))}
      </div>
      {kind === 'privacy' && CONTACT && <p className="mt-6 text-sm text-muted">{CONTACT_L[li]} <a href={'mailto:' + CONTACT} className="text-green hover:underline" dir="ltr">{CONTACT}</a></p>}
    </div>
  )
}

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

'use client'

// Moved from the app (igira-provisoire src/pages/Donate.tsx + src/lib/donation.ts) on 4 Dec 2026; wording unchanged.
import { useMemo, useState } from 'react'
import { BookOpen, Copy, Heart, Languages, Lock, Phone, Server, ShieldCheck } from 'lucide-react'
import SiteShell from '@/components/site-shell'

const MOMO_MERCHANT = '2112686';
const EQUITY_ACCOUNT = '4008100677932';
const RECIPIENT = 'INEZA Didier';

/** Returns a positive whole number, or null if invalid. */
const parseAmount = (raw: string): number | null => {
  if (!/^\d+$/.test(raw.trim())) return null;
  const n = Number(raw.trim());
  return Number.isSafeInteger(n) && n > 0 ? n : null;
};

const momoUssd = (amount: number) => `*182*8*1*${MOMO_MERCHANT}*${amount}#`;
/** eKash code: the amount is entered during the USSD flow, never appended. */
const ekashUssd = () => `*182*1*2*${EQUITY_ACCOUNT}#`;
const toTelHref = (ussd: string) => `tel:${ussd.replace(/#/g, '%23')}`;

type Lang = 'rw' | 'en' | 'fr'
type Method = 'momo' | 'equity'
const AMOUNTS = [500, 1000, 2000, 5000, 10000]
const LANGS: { code: Lang; name: string }[] = [{ code: 'rw', name: 'Kinyarwanda' }, { code: 'en', name: 'English' }, { code: 'fr', name: 'Français' }]

const T = {
  en: {
    back: 'Back', title: 'Support Igira Provisoire', hero: 'Help More Learners Succeed',
    heroDesc: 'Igira Provisoire helps learners across Rwanda prepare for their provisional driving test. Your voluntary contribution helps us maintain and improve the platform for everyone.',
    optional: 'Contributions are optional. Igira Provisoire stays free for everyone.',
    helpsTitle: 'How your support helps',
    b1: 'Reliable Platform', b1d: 'Hosting and infrastructure',
    b2: 'Better Learning Materials', b2d: 'Questions and explanations',
    b3: 'Security & Maintenance', b3d: 'Platform reliability and protection',
    b4: 'Language Accessibility', b4d: 'Kinyarwanda, English and French',
    chooseAmount: 'Choose an amount', other: 'Other', customPh: 'Enter amount in RWF',
    invalid: 'Enter a whole number greater than 0.', selected: 'Selected amount',
    method: 'Payment method', merchant: 'Merchant code', recipient: 'Recipient', account: 'Account number', holder: 'Account holder',
    ussd: 'USSD code', copyUssd: 'Copy USSD code', copyMerchant: 'Copy merchant code', copyAccount: 'Copy account number', dial: 'Dial to contribute',
    momoHelp: 'Dial the code on your MTN phone. Your phone will ask you to confirm the recipient and enter your PIN securely.',
    equityHelp: 'After dialing, follow the prompts to complete your contribution securely. You will enter the amount during the process.',
    bankTransfer: 'You can also send an ordinary bank transfer to this Equity Bank account.',
    unverified: 'Payment instruction provided by the project owner.',
    copied: 'Copied', transTitle: 'Transparency & security',
    disclosure: 'Contributions are voluntary and are received through the personal payment accounts of the project founder, INEZA Didier, to support the development and operation of Igira Provisoire. The platform is operated by Igira Creatives Ltd; these accounts are not company accounts.',
    s1: 'Verify the recipient name before confirming payment.', s2: 'Never enter a PIN on any website.',
    s3: 'Payment is completed through your mobile network or bank.', s4: 'This website does not automatically verify transfers.',
    s5: 'Contributions do not unlock special access or affect test results.',
    thanks: 'Thank you for supporting Igira Provisoire.', thanksDesc: 'Your contribution helps us continue improving learning opportunities for aspiring drivers across Rwanda.',
  },
  rw: {
    back: 'Subira inyuma', title: 'Shyigikira Igira Provisoire', hero: 'Fasha Abiga Benshi Gutsinda',
    heroDesc: "Igira Provisoire ifasha abiga mu Rwanda hose kwitegura ikizamini cy'uruhushya rw'agateganyo rwo gutwara. Inkunga yawe utanze ku bushake idufasha gukomeza no kunoza urubuga kuri buri wese.",
    optional: "Gutanga inkunga si itegeko. Igira Provisoire ikomeza kuba ubuntu kuri bose.",
    helpsTitle: 'Uko inkunga yawe ifasha',
    b1: 'Urubuga Rwizewe', b1d: "Seriveri n'ibikorwa remezo",
    b2: 'Ibikoresho Byiza byo Kwiga', b2d: "Ibibazo n'ibisobanuro",
    b3: "Umutekano no Kubungabunga", b3d: "Kwizerwa no kurinda urubuga",
    b4: 'Kugerwaho mu Ndimi', b4d: "Ikinyarwanda, Icyongereza n'Igifaransa",
    chooseAmount: 'Hitamo amafaranga', other: 'Ayandi', customPh: 'Andika amafaranga (RWF)',
    invalid: 'Andika umubare wuzuye uruta 0.', selected: 'Amafaranga wahisemo',
    method: 'Uburyo bwo kwishyura', merchant: "Kode y'umucuruzi", recipient: 'Uwakira', account: 'Nimero ya konti', holder: "Nyir'konti",
    ussd: 'Kode ya USSD', copyUssd: 'Koporora kode ya USSD', copyMerchant: "Koporora kode y'umucuruzi", copyAccount: 'Koporora nimero ya konti', dial: 'Kanda ukore umusanzu',
    momoHelp: "Kanda iyi kode kuri telefone yawe ya MTN. Telefone izakwereka izina ry'uwakira, hanyuma winjize PIN yawe mu mutekano.",
    equityHelp: "Nyuma yo gukanda kode, kurikiza amabwiriza kugira ngo urangize umusanzu wawe mu mutekano. Uzinjiza amafaranga muri icyo gikorwa.",
    bankTransfer: "Ushobora no kohereza amafaranga kuri iyi konti ya Equity Bank ukoresheje banki isanzwe.",
    unverified: "Amabwiriza yatanzwe na nyir'umushinga.",
    copied: 'Byakoporowe', transTitle: "Ubunyangamugayo n'umutekano",
    disclosure: "Inkunga itangwa ku bushake kandi yakirwa kuri konti bwite z'uwashinze umushinga, INEZA Didier, hagamijwe guteza imbere no gukoresha Igira Provisoire. Urubuga rucungwa na Igira Creatives Ltd; izi konti si iz'ikigo.",
    s1: "Genzura izina ry'uwakira mbere yo kwemeza.", s2: 'Ntuzigere winjiza PIN yawe ku rubuga urwo ari rwo rwose.',
    s3: "Kwishyura birangirira kuri telefone yawe cyangwa banki yawe.", s4: "Uru rubuga ntirugenzura ubwarwo amafaranga yoherejwe.",
    s5: "Inkunga ntiguha uburenganzira bwihariye kandi ntigira ingaruka ku manota.",
    thanks: 'Murakoze gushyigikira Igira Provisoire.', thanksDesc: "Inkunga yawe idufasha gukomeza kunoza amahirwe yo kwiga ku bifuza gutwara ibinyabiziga mu Rwanda hose.",
  },
  fr: {
    back: 'Retour', title: 'Soutenir Igira Provisoire', hero: "Aidez plus d'apprenants à réussir",
    heroDesc: "Igira Provisoire aide les apprenants de tout le Rwanda à préparer leur examen du permis provisoire. Votre contribution volontaire nous aide à maintenir et améliorer la plateforme pour tous.",
    optional: 'Les contributions sont facultatives. Igira Provisoire reste gratuit pour tous.',
    helpsTitle: 'À quoi sert votre soutien',
    b1: 'Plateforme fiable', b1d: 'Hébergement et infrastructure',
    b2: 'Meilleurs supports', b2d: 'Questions et explications',
    b3: 'Sécurité et maintenance', b3d: 'Fiabilité et protection',
    b4: 'Accessibilité linguistique', b4d: 'Kinyarwanda, anglais et français',
    chooseAmount: 'Choisissez un montant', other: 'Autre', customPh: 'Montant en RWF',
    invalid: 'Saisissez un nombre entier supérieur à 0.', selected: 'Montant choisi',
    method: 'Moyen de paiement', merchant: 'Code marchand', recipient: 'Bénéficiaire', account: 'Numéro de compte', holder: 'Titulaire',
    ussd: 'Code USSD', copyUssd: 'Copier le code USSD', copyMerchant: 'Copier le code marchand', copyAccount: 'Copier le numéro de compte', dial: 'Composer pour contribuer',
    momoHelp: 'Composez le code sur votre téléphone MTN. Votre téléphone affichera le bénéficiaire et vous demandera votre PIN en toute sécurité.',
    equityHelp: 'Après avoir composé, suivez les instructions pour finaliser votre contribution en toute sécurité. Le montant est saisi pendant le processus.',
    bankTransfer: 'Vous pouvez aussi effectuer un virement bancaire ordinaire vers ce compte Equity Bank.',
    unverified: 'Instruction de paiement fournie par le responsable du projet.',
    copied: 'Copié', transTitle: 'Transparence et sécurité',
    disclosure: "Les contributions sont volontaires et sont reçues sur les comptes personnels du fondateur du projet, INEZA Didier, pour soutenir le développement et le fonctionnement d'Igira Provisoire. La plateforme est exploitée par Igira Creatives Ltd ; ces comptes ne sont pas ceux de l'entreprise.",
    s1: 'Vérifiez le nom du bénéficiaire avant de confirmer.', s2: "Ne saisissez jamais de PIN sur un site web.",
    s3: 'Le paiement se fait via votre opérateur mobile ou votre banque.', s4: 'Ce site ne vérifie pas automatiquement les transferts.',
    s5: "Les contributions ne donnent aucun accès spécial et n'influencent pas les résultats.",
    thanks: "Merci de soutenir Igira Provisoire.", thanksDesc: "Votre contribution nous aide à améliorer les opportunités d'apprentissage pour les futurs conducteurs au Rwanda.",
  },
} as const;

const X = {
    en: { popular: 'Popular', step1: '1. Choose an amount', step2: '2. Choose how to pay', step3: '3. Dial & confirm on your phone', free: '100% free community project', st1: '3', st1d: 'languages', st2: '0', st2d: 'paywalls', st3: '24/7', st3d: 'access', founder: 'Built by INEZA Didier so every Rwandan can prepare for the provisional test without paying.', verified: 'Verified recipient', safe: 'Never share your PIN. You confirm on your own phone.' },
    rw: { popular: 'Bikunzwe', step1: '1. Hitamo amafaranga', step2: '2. Hitamo uko wishyura', step3: '3. Kanda kode wemeze kuri telefone', free: 'Umushinga w\u2019ubuntu 100%', st1: '3', st1d: 'indimi', st2: '0', st2d: 'kwishyura', st3: '24/7', st3d: 'bigerwaho', founder: 'Wubatswe na INEZA Didier kugira ngo buri Munyarwanda yitegure ikizamini cy\u2019agateganyo nta kiguzi.', verified: 'Uwakira wemejwe', safe: 'Ntuzigere utanga PIN yawe. Wemeza kuri telefone yawe.' },
    fr: { popular: 'Populaire', step1: '1. Choisissez un montant', step2: '2. Choisissez le paiement', step3: '3. Composez et confirmez', free: 'Projet communautaire 100% gratuit', st1: '3', st1d: 'langues', st2: '0', st2d: 'paiement requis', st3: '24/7', st3d: 'accès', founder: 'Créé par INEZA Didier pour que chaque Rwandais prépare le permis provisoire gratuitement.', verified: 'Bénéficiaire vérifié', safe: 'Ne partagez jamais votre PIN. Vous confirmez sur votre téléphone.' },
  } as const;

const fmt = (n: number) => `${n.toLocaleString('en-US')} RWF`

export default function DonatePage() {
  const [language, setLanguage] = useState<Lang>('rw')
  const t = T[language]
  const x = X[language]
  const [preset, setPreset] = useState<number | 'other'>(1000)
  const [custom, setCustom] = useState('')
  const [method, setMethod] = useState<Method>('momo')
  const [copied, setCopied] = useState('')
  const amount = useMemo(() => (preset === 'other' ? parseAmount(custom) : preset), [preset, custom])
  const activeCode = method === 'momo' ? (amount ? momoUssd(amount) : null) : ekashUssd()
  const copy = async (text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(text) } catch { setCopied('') }
    window.setTimeout(() => setCopied(''), 2500)
  }
  const benefits = [
    { icon: Server, title: t.b1, desc: t.b1d }, { icon: BookOpen, title: t.b2, desc: t.b2d },
    { icon: ShieldCheck, title: t.b3, desc: t.b3d }, { icon: Languages, title: t.b4, desc: t.b4d },
  ]

  return <SiteShell className="donate-page">
    <section className="donate-hero"><div className="site-container donate-grid">
      <div className="donate-mission" lang={language}>
        <div className="donate-langs" role="group" aria-label="Language">
          {LANGS.map(l => <button type="button" key={l.code} aria-pressed={language === l.code} onClick={() => setLanguage(l.code)}>{l.name}</button>)}
        </div>
        <span className="donate-free"><Heart size={14} aria-hidden="true" />{x.free}</span>
        <h1>{t.hero}</h1>
        <p>{t.heroDesc}</p>
        <p className="donate-optional">{t.optional}</p>
        <div className="donate-stats">{[[x.st1, x.st1d], [x.st2, x.st2d], [x.st3, x.st3d]].map(([n, d]) => <div key={d}><strong>{n}</strong><span>{d}</span></div>)}</div>
        <h2>{t.helpsTitle}</h2>
        <div className="donate-benefits">{benefits.map(({ icon: Icon, title, desc }) => <div key={title}><Icon size={20} aria-hidden="true" /><div><strong>{title}</strong><span>{desc}</span></div></div>)}</div>
        <blockquote>{x.founder}</blockquote>
      </div>

      <div className="donate-card" lang={language}>
        <h2>{x.step1}</h2>
        <div className="donate-amounts">
          {AMOUNTS.map(a => <button type="button" key={a} aria-pressed={preset === a} onClick={() => setPreset(a)}>{a === 1000 && <em>{x.popular}</em>}{a.toLocaleString('en-US')}<small>RWF</small></button>)}
          <button type="button" aria-pressed={preset === 'other'} onClick={() => setPreset('other')}>{t.other}</button>
        </div>
        {preset === 'other' && <div className="donate-custom">
          <input autoFocus inputMode="numeric" placeholder={t.customPh} aria-label={t.customPh} value={custom} maxLength={9} onChange={e => setCustom(e.target.value.replace(/[^\d]/g, ''))} />
          {custom !== '' && !amount && <p role="alert">{t.invalid}</p>}
        </div>}

        <h2>{x.step2}</h2>
        <div className="donate-methods" role="group" aria-label={t.method}>
          {([['momo', 'MTN MoMoPay', '/payments/momo.png'], ['equity', 'Equity Bank', '/payments/equity.png']] as const).map(([m, label, src]) => <button type="button" key={m} aria-pressed={method === m} onClick={() => setMethod(m)}><img src={src} alt="" width={80} height={36} />{label}</button>)}
        </div>

        <div className="donate-steps">
          <h2>{x.step3}</h2>
          <div className="donate-row"><span>{method === 'momo' ? t.merchant : t.account}</span><b>{method === 'momo' ? MOMO_MERCHANT : EQUITY_ACCOUNT}</b></div>
          <div className="donate-row"><span>{method === 'momo' ? t.recipient : t.holder}</span><b><ShieldCheck size={16} aria-label={x.verified} />{RECIPIENT}</b></div>
          <div className="donate-ussd"><span>{t.ussd}</span><b>{activeCode ?? '—'}</b></div>
          <p>{method === 'momo' ? t.momoHelp : `${t.equityHelp} ${t.bankTransfer}`}</p>
        </div>

        {activeCode
          ? <a className="brand-button brand-button-yellow donate-dial" href={toTelHref(activeCode)}><Phone size={19} />{t.dial}{method === 'momo' && amount ? ` · ${fmt(amount)}` : ''}</a>
          : <span className="brand-button brand-button-yellow donate-dial" aria-disabled="true"><Phone size={19} />{t.dial}</span>}
        <div className="donate-copy">
          <button type="button" disabled={!activeCode} onClick={() => activeCode && copy(activeCode)}><Copy size={16} />{t.copyUssd}</button>
          <button type="button" onClick={() => copy(method === 'momo' ? MOMO_MERCHANT : EQUITY_ACCOUNT)}><Copy size={16} />{method === 'momo' ? t.copyMerchant : t.copyAccount}</button>
        </div>
        <p className="donate-status" role="status">{copied ? `${t.copied}: ${copied}` : ''}</p>
        <p className="donate-safe"><Lock size={14} aria-hidden="true" />{x.safe}</p>
      </div>
    </div></section>

    <section className="site-container donate-trust" lang={language}>
      <h2><Lock size={20} aria-hidden="true" />{t.transTitle}</h2>
      <p>{t.disclosure}</p>
      <ul>{[t.s1, t.s2, t.s3, t.s4, t.s5].map(s => <li key={s}>{s}</li>)}</ul>
      <p className="donate-thanks"><strong>{t.thanks}</strong> {t.thanksDesc}</p>
    </section>
  </SiteShell>
}

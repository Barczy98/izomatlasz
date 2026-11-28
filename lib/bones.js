/* Izomatlasz – csontadatbázis, magyarul és románul.
   BONES: csontok / csontcsoportok. A magyar szöveg a felső szinten van, a román a "ro" alatt.
   kind: csonttípus (long, short, flat, irr, ses, cart, tooth). full: bekerül a kvízbe.
   boneMatch(): a 3D modellek angol csontnevét (bal/jobb nélkül) csonthoz és részhez rendeli. */
window.BONE_REGIONS = [
  ['bkop', 'Koponya', 'Craniul'],
  ['bger', 'Gerinc', 'Coloana vertebrală'],
  ['bmell', 'Mellkas', 'Cutia toracică'],
  ['bfelso', 'Vállöv és felső végtag', 'Centura scapulară și membrul superior'],
  ['balso', 'Medenceöv és alsó végtag', 'Centura pelviană și membrul inferior']
];

window.BONE_KINDS = {
  long: ['hosszú csont', 'os lung'],
  short: ['rövid csont', 'os scurt'],
  flat: ['lapos csont', 'os lat'],
  irr: ['szabálytalan csont', 'os neregulat'],
  ses: ['szezámcsont', 'os sesamoid'],
  cart: ['porc', 'cartilaj'],
  tooth: ['fog', 'dinte']
};

window.BONES = {
  /* ---------------- Koponya ---------------- */
  frontal: {hu:'Homlokcsont', la:'os frontale', reg:'bkop', kind:'flat', full:1,
    fn:'A homlokot és a szemüreg felső falát alkotja, elölről védi az agyat.',
    art:'falcsontok, ékcsont, rostacsont, orrcsontok, járomcsontok, felső állcsontok',
    fact:'Újszülöttben még két félből áll, amelyek az első életévekben összenőnek. Belsejében a homloküreg levegőt tartalmaz.',
    ro:{n:'Osul frontal',
      fn:'Formează fruntea și peretele superior al orbitelor; protejează creierul din față.',
      art:'oasele parietale, sfenoidul, etmoidul, oasele nazale, oasele zigomatice, maxilele',
      fact:'La nou-născut este format din două jumătăți, care se sudează în primii ani de viață. În interior are sinusul frontal, plin cu aer.'}},
  parietal: {hu:'Falcsont', la:'os parietale', reg:'bkop', kind:'flat', full:1,
    fn:'Páros csont: a két falcsont alkotja a koponyatető és a koponya oldalfalának nagy részét.',
    art:'a másik falcsont, homlokcsont, nyakszirtcsont, halántékcsont, ékcsont',
    fact:'A koponyacsontokat fogazott varratok kötik össze. Újszülöttben közöttük még puha kutacsok vannak, ezért a fej szülés közben kissé alakítható.',
    ro:{n:'Osul parietal',
      fn:'Os pereche: cele două oase parietale formează cea mai mare parte a bolții și a pereților laterali ai craniului.',
      art:'celălalt os parietal, osul frontal, occipitalul, temporalul, sfenoidul',
      fact:'Oasele craniului sunt unite prin suturi zimțate. La nou-născut, între ele există încă fontanele moi, de aceea capul se poate modela puțin în timpul nașterii.'}},
  temporal: {hu:'Halántékcsont', la:'os temporale', reg:'bkop', kind:'irr', full:1,
    fn:'A koponya oldalán, a fül körül fekszik. Benne van a külső hallójárat, a középfül és a belső fül.',
    art:'állkapocs (állkapocsízület), falcsont, nyakszirtcsont, ékcsont, járomcsont',
    fact:'Belsejében, a középfülben van a test legkisebb csontja, a kengyel. A fül mögött kitapintható csecsnyúlványán tapad a fejbiccentő izom.',
    ro:{n:'Osul temporal',
      fn:'Se află pe partea laterală a craniului, în jurul urechii. Conține conductul auditiv extern, urechea medie și urechea internă.',
      art:'mandibula (articulația temporo-mandibulară), parietalul, occipitalul, sfenoidul, osul zigomatic',
      fact:'În interiorul lui, în urechea medie, se află cel mai mic os din corp, scărița. Pe procesul mastoid, care se simte în spatele urechii, se prinde mușchiul sternocleidomastoidian.'}},
  occipital: {hu:'Nyakszirtcsont', la:'os occipitale', reg:'bkop', kind:'flat', full:1,
    fn:'A koponya hátsó-alsó részét alkotja. Nagy nyílásán, a nagy nyakszirti lyukon át folytatódik az agy a gerincvelőben.',
    art:'1. nyakcsigolya (atlasz), falcsontok, halántékcsontok, ékcsont',
    fact:'Két ízületi bütyke az atlaszon ül: ebben az ízületben bólintunk igent. Tarkócsontnak is hívják.',
    ro:{n:'Osul occipital',
      fn:'Formează partea posterioară și inferioară a craniului. Prin orificiul mare (gaura occipitală) creierul se continuă cu măduva spinării.',
      art:'prima vertebră cervicală (atlasul), oasele parietale, temporalele, sfenoidul',
      fact:'Cei doi condili ai lui se sprijină pe atlas: în această articulație facem mișcarea de „da” din cap.'}},
  sphenoid: {hu:'Ékcsont', la:'os sphenoidale', reg:'bkop', kind:'irr', full:1,
    fn:'A koponyaalap közepén fekszik, ékként a többi koponyacsont között; szinte mindegyikkel érintkezik.',
    art:'homlokcsont, falcsontok, halántékcsontok, nyakszirtcsont, rostacsont, járomcsontok, ekecsont, szájpadcsontok',
    fact:'Alakja egy kiterjesztett szárnyú lepkére hasonlít. Felső mélyedésében, a török nyeregben ül az agyalapi mirigy.',
    ro:{n:'Osul sfenoid',
      fn:'Se află în mijlocul bazei craniului, ca o pană între celelalte oase; vine în contact cu aproape toate oasele craniului.',
      art:'osul frontal, parietalele, temporalele, occipitalul, etmoidul, oasele zigomatice, vomerul, oasele palatine',
      fact:'Are forma unui fluture cu aripile desfăcute. În scobitura de sus, numită șaua turcească, se află glanda hipofiză.'}},
  ethmoid: {hu:'Rostacsont', la:'os ethmoidale', reg:'bkop', kind:'irr',
    fn:'A két szemüreg között, az orrüreg tetején fekszik. Lyukacsos lemezén át jutnak a szaglóidegek az agyba.',
    art:'homlokcsont, ékcsont, orrcsontok, felső állcsontok, könnycsontok, ekecsont',
    fact:'Nevét szitaszerű, apró lyukakkal teli lemezéről kapta. Kívülről alig látszik, a többi csont mögött rejtőzik.',
    ro:{n:'Osul etmoid',
      fn:'Se află între cele două orbite, în plafonul cavității nazale. Prin lama lui ciuruită trec nervii olfactivi spre creier.',
      art:'osul frontal, sfenoidul, oasele nazale, maxilele, oasele lacrimale, vomerul',
      fact:'Numele vine din grecescul „ethmos” (sită), după lama plină de orificii mici. Din afară abia se vede, fiind ascuns în spatele celorlalte oase.'}},
  zygomatic: {hu:'Járomcsont', la:'os zygomaticum', reg:'bkop', kind:'irr', full:1,
    fn:'Ez adja az arccsontot (pofacsontot), és a szemüreg oldalsó-alsó falát alkotja.',
    art:'homlokcsont, halántékcsont (járomív), felső állcsont, ékcsont',
    fact:'A halántékcsont nyúlványával együtt alkotja a járomívet, amelyről a rágóizom ered.',
    ro:{n:'Osul zigomatic',
      fn:'Formează pometele obrazului și peretele lateral și inferior al orbitei.',
      art:'osul frontal, temporalul (arcada zigomatică), maxila, sfenoidul',
      fact:'Împreună cu un proces al osului temporal formează arcada zigomatică, de unde pornește mușchiul maseter.'}},
  maxilla: {hu:'Felső állcsont', la:'maxilla', reg:'bkop', kind:'irr', full:1,
    fn:'Páros csont: a felső fogsor hordozója, ez alkotja az orrüreg oldalfalát és a kemény szájpad elülső részét.',
    art:'a másik felső állcsont, homlokcsont, járomcsont, orrcsont, könnycsont, rostacsont, szájpadcsont, ekecsont',
    fact:'Belsejében van az arc legnagyobb melléküregje, az arcüreg.',
    ro:{n:'Maxila',
      fn:'Os pereche: poartă dinții de sus și formează peretele lateral al cavității nazale și partea din față a palatului dur.',
      art:'cealaltă maxilă, osul frontal, osul zigomatic, osul nazal, osul lacrimal, etmoidul, osul palatin, vomerul',
      fact:'În interiorul ei se află cel mai mare sinus al feței, sinusul maxilar.'}},
  mandible: {hu:'Állkapocs', la:'mandibula', reg:'bkop', kind:'irr', full:1,
    fn:'Az alsó fogsort hordozza. A koponya egyetlen mozgatható csontja: rágáskor és beszédkor mozog.',
    art:'halántékcsontok (állkapocsízület)',
    fact:'Az arckoponya legnagyobb és legerősebb csontja. A rágóizom, a halántékizom és a szárnyas izmok mozgatják.',
    ro:{n:'Mandibula',
      fn:'Poartă dinții de jos. Este singurul os mobil al craniului: se mișcă atunci când mestecăm și vorbim.',
      art:'oasele temporale (articulația temporo-mandibulară)',
      fact:'Este cel mai mare și cel mai puternic os al feței. O mișcă mușchii maseter, temporal și pterigoidieni.'}},
  nasal: {hu:'Orrcsont', la:'os nasale', reg:'bkop', kind:'flat', full:1,
    fn:'Két kis csont, amelyek az orrhát felső, csontos részét alkotják.',
    art:'a másik orrcsont, homlokcsont, felső állcsont, rostacsont',
    fact:'Az orr alsó, hajlékony része már porcból áll, ezért mozgatható.',
    ro:{n:'Osul nazal',
      fn:'Două oase mici care formează partea de sus, osoasă, a podului nasului.',
      art:'celălalt os nazal, osul frontal, maxila, etmoidul',
      fact:'Partea de jos, flexibilă, a nasului este formată din cartilaj, de aceea se poate mișca.'}},
  facesmall: {hu:'Arckoponya kis csontjai', la:'os lacrimale, os palatinum, vomer, concha nasalis inferior', reg:'bkop', kind:'irr',
    fn:'A könnycsont a szemüreg belső falában, a szájpadcsont a kemény szájpad hátsó részében, az ekecsont az orrsövényben, az alsó orrkagyló az orrüreg oldalfalán van.',
    fact:'Az orrkagylók megnövelik az orrnyálkahártya felületét, amely a belélegzett levegőt melegíti és párásítja.',
    ro:{n:'Oasele mici ale feței',
      fn:'Osul lacrimal se află în peretele intern al orbitei, osul palatin în partea din spate a palatului dur, vomerul în septul nazal, iar cornetul nazal inferior pe peretele lateral al cavității nazale.',
      fact:'Cornetele nazale măresc suprafața mucoasei nazale, care încălzește și umezește aerul inspirat.'}},
  hyoid: {hu:'Nyelvcsont', la:'os hyoideum', reg:'bkop', kind:'irr', full:1,
    fn:'Patkó alakú csont a nyak elején, az állkapocs alatt. Itt tapadnak a nyelv és a nyelés izmai.',
    art:'egyetlen más csonttal sem ízesül, izmok és szalagok tartják',
    fact:'Az egyetlen csont a testben, amely nem kapcsolódik ízülettel másik csonthoz.',
    ro:{n:'Osul hioid',
      fn:'Os în formă de potcoavă, în partea din față a gâtului, sub mandibulă. Pe el se prind mușchii limbii și ai înghițirii.',
      art:'nu se articulează cu niciun alt os; este susținut de mușchi și ligamente',
      fact:'Este singurul os din corp care nu formează nicio articulație cu un alt os.'}},
  teeth: {hu:'Fogak', la:'dentes', reg:'bkop', kind:'tooth',
    fn:'Az állcsontok fogmedreiben ülnek. A metszőfogak harapnak, a szemfogak tépnek, a kis és nagy őrlőfogak őrölnek.',
    fact:'A fogzománc a test legkeményebb anyaga. A maradó fogazatban 32 fog van; a modellben a bölcsességfogak nélkül 28 látszik.',
    ro:{n:'Dinții',
      fn:'Stau în alveolele maxilarelor. Incisivii taie, caninii sfâșie, premolarii și molarii macină hrana.',
      fact:'Smalțul dinților este cea mai dură substanță din corp. Dentiția permanentă are 32 de dinți; în model se văd 28, fără măselele de minte.'}},

  /* ---------------- Gerinc ---------------- */
  cervical: {hu:'Nyakcsigolyák', la:'vertebrae cervicales', reg:'bger', kind:'irr', full:1,
    fn:'A gerinc legfelső és legmozgékonyabb szakasza: hét csigolya, amelyek a fejet tartják és forgatják.',
    art:'nyakszirtcsont (az atlasz), egymással, 1. háti csigolya',
    fact:'Szinte minden emlősnek hét nyakcsigolyája van, a zsiráfnak és az egérnek is. Az 1. nyakcsigolya (atlasz) a 2. nyakcsigolya (axis) foga körül fordul el: ebben az ízületben rázzuk a fejünket nemet.',
    ro:{n:'Vertebrele cervicale',
      fn:'Partea cea mai de sus și cea mai mobilă a coloanei: șapte vertebre care susțin și rotesc capul.',
      art:'occipitalul (prin atlas), între ele, prima vertebră toracică',
      fact:'Aproape toate mamiferele au șapte vertebre cervicale, chiar și girafa și șoarecele. Atlasul (prima vertebră) se rotește în jurul dintelui axisului (a doua vertebră): în această articulație facem mișcarea de „nu” din cap.'}},
  thoracic: {hu:'Háti csigolyák', la:'vertebrae thoracicae', reg:'bger', kind:'irr', full:1,
    fn:'Tizenkét csigolya a mellkas magasságában. Mindegyikhez egy-egy bordapár kapcsolódik.',
    art:'bordák, egymással, 7. nyakcsigolya, 1. ágyéki csigolya',
    fact:'A bordák miatt ez a gerinc legkevésbé mozgékony szakasza, viszont jól védi a szívet és a tüdőt.',
    ro:{n:'Vertebrele toracice',
      fn:'Douăsprezece vertebre la nivelul toracelui. De fiecare se leagă câte o pereche de coaste.',
      art:'coastele, între ele, a șaptea vertebră cervicală, prima vertebră lombară',
      fact:'Din cauza coastelor, aceasta este partea cea mai puțin mobilă a coloanei, dar protejează bine inima și plămânii.'}},
  lumbar: {hu:'Ágyéki csigolyák', la:'vertebrae lumbales', reg:'bger', kind:'irr', full:1,
    fn:'Öt nagy, erős csigolya a derékban. Ezek viselik a felsőtest súlyának nagy részét.',
    art:'egymással, 12. háti csigolya, keresztcsont',
    fact:'A gerinc legnagyobb csigolyái. Nehéz tárgy emelésekor itt a legnagyobb a terhelés, ezért emelj guggolva, egyenes háttal.',
    ro:{n:'Vertebrele lombare',
      fn:'Cinci vertebre mari și puternice, în zona șalelor. Ele duc cea mai mare parte a greutății trunchiului.',
      art:'între ele, a douăsprezecea vertebră toracică, sacrul',
      fact:'Sunt cele mai mari vertebre ale coloanei. La ridicarea obiectelor grele aici apare cea mai mare încărcare, de aceea ridică din genunchi, cu spatele drept.'}},
  sacrum: {hu:'Keresztcsont', la:'os sacrum', reg:'bger', kind:'irr', full:1,
    fn:'Öt összenőtt csigolyából álló, háromszög alakú csont. A medence hátsó falát alkotja, rajta nyugszik a gerinc.',
    art:'5. ágyéki csigolya, medencecsontok (keresztcsonti-csípőízület), farokcsont',
    fact:'A csigolyái kamaszkorban kezdenek összecsontosodni, és kb. 25 éves korra nőnek össze teljesen. Alatta a farokcsont van, ez a modellben nem szerepel.',
    ro:{n:'Sacrul',
      fn:'Os triunghiular format din cinci vertebre sudate. Formează peretele posterior al bazinului; pe el se sprijină coloana.',
      art:'a cincea vertebră lombară, oasele coxale (articulația sacroiliacă), coccisul',
      fact:'Vertebrele lui încep să se sudeze în adolescență și se unesc complet pe la 25 de ani. Sub el se află coccisul, care nu apare în model.'}},
  disc: {hu:'Csigolyaközti porckorongok', la:'disci intervertebrales', reg:'bger', kind:'cart', conn:1,
    fn:'Rugalmas porckorongok a csigolyatestek között. Tompítják az ütéseket, és lehetővé teszik a gerinc hajlítását.',
    fact:'Napközben kissé összenyomódnak, ezért este kb. 1 cm-rel alacsonyabbak vagyunk, mint reggel.',
    ro:{n:'Discurile intervertebrale',
      fn:'Discuri elastice de cartilaj între corpurile vertebrelor. Amortizează șocurile și permit îndoirea coloanei.',
      fact:'În timpul zilei se comprimă puțin, de aceea seara suntem cu aproximativ 1 cm mai scunzi decât dimineața.'}},

  /* ---------------- Mellkas ---------------- */
  sternum: {hu:'Szegycsont', la:'sternum', reg:'bmell', kind:'flat', full:1,
    fn:'Lapos csont a mellkas elején, középen. A bordák a bordaporcokkal kapcsolódnak hozzá; elölről védi a szívet.',
    art:'kulcscsontok, 1–7. bordaporc',
    fact:'Három része van: markolat, test és kardnyúlvány, együtt egy kardra hasonlítanak. Vörös csontvelője egész életen át vért képez.',
    ro:{n:'Sternul',
      fn:'Os lat în mijlocul părții din față a toracelui. Coastele se prind de el prin cartilajele costale; protejează inima din față.',
      art:'claviculele, cartilajele costale 1–7',
      fact:'Are trei părți: manubriul, corpul și apendicele xifoid; împreună seamănă cu o sabie. Măduva roșie din el produce sânge toată viața.'}},
  ribs: {hu:'Bordák', la:'costae', reg:'bmell', kind:'flat', full:1,
    fn:'Tizenkét pár ív alakú csont, amelyek a mellkas vázát adják. Belégzéskor megemelkednek, így tágul a mellkas.',
    art:'háti csigolyák (hátul), szegycsont a bordaporcokon át (elöl)',
    fact:'Az 1–7. borda valódi borda (közvetlenül a szegycsonthoz kapcsolódik), a 8–10. álborda, a 11–12. lebegő borda, mert elöl szabad a vége.',
    ro:{n:'Coastele',
      fn:'Douăsprezece perechi de oase arcuite care formează scheletul toracelui. La inspirație se ridică, astfel toracele se lărgește.',
      art:'vertebrele toracice (în spate), sternul prin cartilajele costale (în față)',
      fact:'Coastele 1–7 sunt coaste adevărate (se prind direct de stern), 8–10 sunt coaste false, iar 11–12 sunt coaste flotante, pentru că au capătul din față liber.'}},
  costcart: {hu:'Bordaporcok', la:'cartilagines costales', reg:'bmell', kind:'cart', conn:1,
    fn:'Üvegporcból álló szakaszok a bordák elülső végén. Rugalmasságuk miatt tud a mellkas légzéskor tágulni.',
    fact:'Időskorban egyre több mész rakódik le bennük, ezért a mellkas merevebbé válik.',
    ro:{n:'Cartilajele costale',
      fn:'Porțiuni de cartilaj hialin la capătul din față al coastelor. Datorită elasticității lor, toracele se poate lărgi la respirație.',
      fact:'La bătrânețe în ele se depune tot mai mult calciu, de aceea toracele devine mai rigid.'}},

  /* ---------------- Vállöv és felső végtag ---------------- */
  clavicle: {hu:'Kulcscsont', la:'clavicula', reg:'bfelso', kind:'long', full:1,
    fn:'S alakú csont a váll elején, a szegycsont és a lapocka között. Kitámasztja a vállat a mellkastól.',
    art:'szegycsont, lapocka (vállcsúcs)',
    fact:'Az egyik leggyakrabban törő csont, főleg kinyújtott karra eséskor. Teljes hosszában kitapintható a bőr alatt.',
    ro:{n:'Clavicula',
      fn:'Os în formă de S în partea din față a umărului, între stern și scapulă. Ține umărul la distanță de torace.',
      art:'sternul, scapula (acromionul)',
      fact:'Este unul dintre oasele care se rup cel mai des, mai ales la căderea pe brațul întins. Se poate simți sub piele pe toată lungimea.'}},
  scapula: {hu:'Lapocka', la:'scapula', reg:'bfelso', kind:'flat', full:1,
    fn:'Háromszög alakú lapos csont a hát felső részén. Itt van a vállízület árka, és sok vállizom innen ered.',
    art:'felkarcsont (vállízület), kulcscsont',
    fact:'Csak izmok rögzítik a mellkashoz, ezért nagyon mozgékony: a kar emelésekor elfordul.',
    ro:{n:'Scapula (omoplatul)',
      fn:'Os lat triunghiular în partea de sus a spatelui. Aici se află cavitatea articulației umărului și de aici pornesc mulți mușchi ai umărului.',
      art:'humerusul (articulația umărului), clavicula',
      fact:'Este prinsă de torace doar prin mușchi, de aceea este foarte mobilă: se rotește când ridicăm brațul.'}},
  humerus: {hu:'Felkarcsont', la:'humerus', reg:'bfelso', kind:'long', full:1,
    fn:'A felkar egyetlen csontja, a vállat köti össze a könyökkel.',
    art:'lapocka (vállízület), orsócsont és singcsont (könyökízület)',
    fact:'A könyök belső oldalán, a felkarcsont mögött fut a singideg: ha ott beütöd a könyököd, az ujjaidig bizsereg.',
    ro:{n:'Humerusul',
      fn:'Singurul os al brațului; leagă umărul de cot.',
      art:'scapula (articulația umărului), radiusul și ulna (articulația cotului)',
      fact:'Pe partea internă a cotului, în spatele humerusului, trece nervul ulnar: dacă te lovești acolo, simți furnicături până în degete.'}},
  radius: {hu:'Orsócsont', la:'radius', reg:'bfelso', kind:'long', full:1,
    fn:'Az alkar hüvelykujj felőli csontja. Hanyintáskor és borintáskor a singcsont körül fordul el.',
    art:'felkarcsont, singcsont, kéztőcsontok (csuklóízület)',
    fact:'Alsó végének törése az egyik leggyakoribb törés, főleg kinyújtott kézzel, tenyérre eséskor.',
    ro:{n:'Radiusul',
      fn:'Osul antebrațului dinspre degetul mare. La supinație și pronație se rotește în jurul ulnei.',
      art:'humerusul, ulna, oasele carpiene (articulația pumnului)',
      fact:'Fractura capătului său de jos este una dintre cele mai frecvente fracturi, mai ales la căderea pe palmă, cu mâna întinsă.'}},
  ulna: {hu:'Singcsont', la:'ulna', reg:'bfelso', kind:'long', full:1,
    fn:'Az alkar kisujj felőli csontja. Felső végén a könyöknyúlvány adja a könyök hegyét.',
    art:'felkarcsont (könyökízület), orsócsont',
    fact:'Amikor a könyöködre támaszkodsz, a singcsont könyöknyúlványán támaszkodsz.',
    ro:{n:'Ulna (cubitusul)',
      fn:'Osul antebrațului dinspre degetul mic. Capătul de sus, olecranul, formează vârful cotului.',
      art:'humerusul (articulația cotului), radiusul',
      fact:'Când te sprijini în cot, te sprijini pe olecranul ulnei.'}},
  carpal: {hu:'Kéztőcsontok', la:'ossa carpi', reg:'bfelso', kind:'short', full:1,
    fn:'Nyolc kis csont két sorban a csuklóban. Rugalmasan kapcsolódnak egymáshoz, így a csukló sok irányba mozoghat.',
    art:'orsócsont, egymással, kézközépcsontok',
    fact:'A modellből a háromszögletű csont hiányzik, ezért itt csak hét látszik. A kéztőcsontok és egy szalag között fut a kéztőalagút, benne az ujjhajlító inakkal.',
    ro:{n:'Oasele carpiene',
      fn:'Opt oase mici, așezate pe două rânduri, în încheietura mâinii. Sunt legate elastic între ele, astfel pumnul se poate mișca în multe direcții.',
      art:'radiusul, între ele, oasele metacarpiene',
      fact:'În model lipsește osul piramidal, de aceea aici se văd doar șapte. Între oasele carpiene și un ligament se află tunelul carpian, prin care trec tendoanele flexorilor degetelor.'}},
  metacarpal: {hu:'Kézközépcsontok', la:'ossa metacarpi', reg:'bfelso', kind:'long', full:1,
    fn:'Öt csont a tenyér vázában, a kéztő és az ujjak között.',
    art:'kéztőcsontok, az ujjak alappercei',
    fact:'Ökölbe szorított kézen a fejük adja a bütyköket.',
    ro:{n:'Oasele metacarpiene',
      fn:'Cinci oase în scheletul palmei, între carp și degete.',
      art:'oasele carpiene, falangele proximale',
      fact:'Când strângi pumnul, capetele lor formează „nodurile” degetelor.'}},
  handphal: {hu:'Ujjpercek (kéz)', la:'phalanges manus', reg:'bfelso', kind:'long', full:1,
    fn:'Az ujjak csontjai: a hüvelykujjban kettő, a többi ujjban három-három van (alap-, közép- és végperc).',
    art:'kézközépcsontok, egymással',
    fact:'Egy kézben 14 ujjperc van, a két kézben összesen 28.',
    ro:{n:'Falangele mâinii',
      fn:'Oasele degetelor: policele are două, celelalte degete câte trei (falanga proximală, mijlocie și distală).',
      art:'oasele metacarpiene, între ele',
      fact:'O mână are 14 falange, cele două mâini împreună 28.'}},

  /* ---------------- Medenceöv és alsó végtag ---------------- */
  hip: {hu:'Medencecsont', la:'os coxae', reg:'balso', kind:'flat', full:1,
    fn:'Páros csont: a két medencecsont és a keresztcsont alkotja a medencét. Hordozza a törzs súlyát, és védi a medencei szerveket.',
    art:'keresztcsont, a másik medencecsont (szeméremcsonti összenövés), combcsont (csípőízület)',
    fact:'Három csont nő össze benne kamaszkorban: a csípőcsont, az ülőcsont és a szeméremcsont. A csípőízület vápájában találkoznak.',
    ro:{n:'Osul coxal',
      fn:'Os pereche: cele două oase coxale și sacrul formează bazinul. Poartă greutatea trunchiului și protejează organele din bazin.',
      art:'sacrul, celălalt os coxal (simfiza pubiană), femurul (articulația șoldului)',
      fact:'În el se sudează în adolescență trei oase: ilionul, ischionul și pubisul. Ele se întâlnesc în cavitatea articulației șoldului (acetabul).'}},
  femur: {hu:'Combcsont', la:'femur', reg:'balso', kind:'long', full:1,
    fn:'A comb egyetlen csontja, a csípőt köti össze a térddel.',
    art:'medencecsont (csípőízület), sípcsont és térdkalács (térdízület)',
    fact:'Az emberi test leghosszabb és legerősebb csontja, hossza a testmagasság kb. negyede.',
    ro:{n:'Femurul',
      fn:'Singurul os al coapsei; leagă șoldul de genunchi.',
      art:'osul coxal (articulația șoldului), tibia și rotula (articulația genunchiului)',
      fact:'Este cel mai lung și cel mai puternic os din corp; lungimea lui este aproximativ un sfert din înălțime.'}},
  patella: {hu:'Térdkalács', la:'patella', reg:'balso', kind:'ses', full:1,
    fn:'Lapos, háromszögletű csont a térd elején. Védi a térdízületet, és emelőként segíti a négyfejű combizom munkáját.',
    art:'combcsont',
    fact:'A test legnagyobb szezámcsontja: a négyfejű combizom inában fejlődik ki. Kisgyerekben még porcos.',
    ro:{n:'Rotula (patela)',
      fn:'Os plat, triunghiular, în partea din față a genunchiului. Protejează articulația și ajută, ca o pârghie, munca mușchiului cvadriceps.',
      art:'femurul',
      fact:'Este cel mai mare os sesamoid din corp: se formează în tendonul mușchiului cvadriceps. La copiii mici este încă din cartilaj.'}},
  tibia: {hu:'Sípcsont', la:'tibia', reg:'balso', kind:'long', full:1,
    fn:'A lábszár vastagabb, belső csontja. Ez viszi tovább a testsúlyt a combcsontról a lábfejre.',
    art:'combcsont (térdízület), szárkapocscsont, ugrócsont (bokaízület)',
    fact:'Elülső éle közvetlenül a bőr alatt van, ezért fáj annyira, ha beütöd. Alsó vége a belső boka.',
    ro:{n:'Tibia',
      fn:'Osul mai gros, din partea internă a gambei. Transmite greutatea corpului de la femur la laba piciorului.',
      art:'femurul (articulația genunchiului), fibula, talusul (articulația gleznei)',
      fact:'Marginea ei din față este chiar sub piele, de aceea doare atât de tare când te lovești acolo. Capătul de jos formează maleola internă.'}},
  fibula: {hu:'Szárkapocscsont', la:'fibula', reg:'balso', kind:'long', full:1,
    fn:'A lábszár vékony, külső csontja. Alig visel terhet, de izmok tapadnak rá, és stabilizálja a bokát.',
    art:'sípcsont, ugrócsont (bokaízület)',
    fact:'Alsó vége a külső boka, amely lejjebb ér, mint a belső.',
    ro:{n:'Fibula (peroneul)',
      fn:'Osul subțire, din partea externă a gambei. Duce puțină greutate, dar pe el se prind mușchi și stabilizează glezna.',
      art:'tibia, talusul (articulația gleznei)',
      fact:'Capătul de jos formează maleola externă, care coboară mai jos decât cea internă.'}},
  tarsal: {hu:'Lábtőcsontok', la:'ossa tarsi', reg:'balso', kind:'short', full:1,
    fn:'Hét csont a lábfej hátsó részében. Az ugrócsont a lábszárral ízesül, a sarokcsont a sarkat adja.',
    art:'sípcsont és szárkapocscsont (bokaízület), egymással, lábközépcsontok',
    fact:'A sarokcsont a legnagyobb lábtőcsont; rajta tapad az Achilles-ín.',
    ro:{n:'Oasele tarsiene',
      fn:'Șapte oase în partea din spate a labei piciorului. Talusul se articulează cu gamba, iar calcaneul formează călcâiul.',
      art:'tibia și fibula (articulația gleznei), între ele, oasele metatarsiene',
      fact:'Calcaneul este cel mai mare os tarsian; pe el se prinde tendonul lui Ahile.'}},
  metatarsal: {hu:'Lábközépcsontok', la:'ossa metatarsi', reg:'balso', kind:'long', full:1,
    fn:'Öt csont a lábfej középső részén. A lábtőcsontokkal együtt alkotják a lábboltozatot.',
    art:'lábtőcsontok, a lábujjak alappercei',
    fact:'Sok futás vagy ugrálás után ezekben fáradásos törés alakulhat ki.',
    ro:{n:'Oasele metatarsiene',
      fn:'Cinci oase în partea din mijloc a labei piciorului. Împreună cu oasele tarsiene formează bolta plantară.',
      art:'oasele tarsiene, falangele proximale ale degetelor',
      fact:'După multe alergări sau sărituri, în ele poate apărea o fractură de oboseală.'}},
  footphal: {hu:'Lábujjpercek', la:'phalanges pedis', reg:'balso', kind:'long', full:1,
    fn:'A lábujjak csontjai: a nagyujjban kettő, a többi lábujjban három-három van.',
    art:'lábközépcsontok, egymással',
    fact:'Egy lábfejben 14 ujjperc van. Elrugaszkodáskor a nagyujj viseli a testsúly nagy részét.',
    ro:{n:'Falangele piciorului',
      fn:'Oasele degetelor de la picior: halucele are două, celelalte degete câte trei.',
      art:'oasele metatarsiene, între ele',
      fact:'O labă a piciorului are 14 falange. La desprinderea de sol, halucele duce o mare parte din greutatea corpului.'}},
  sesamoid: {hu:'Szezámcsontok (láb)', la:'ossa sesamoidea pedis', reg:'balso', kind:'ses',
    fn:'Két apró csont a nagyujj alatt, egy ínba ágyazódva. Csökkentik a súrlódást és védik az inat.',
    ro:{n:'Oasele sesamoide (picior)',
      fn:'Două oase mici sub haluce, încastrate într-un tendon. Reduc frecarea și protejează tendonul.'}}
};

/* A modell angol csontnevéből (kisbetűs, bal/jobb nélkül) → [csont id, rész magyarul, rész románul, sorszám a listához]. */
(function(){
  const ORD = {first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12};
  const ORDRX = Object.keys(ORD).join('|');
  const SIMPLE = {
    'frontal bone':'frontal', 'parietal bone':'parietal', 'temporal bone':'temporal', 'occipital bone':'occipital',
    'sphenoid bone':'sphenoid', 'ethmoid':'ethmoid', 'zygomatic bone':'zygomatic', 'maxilla':'maxilla',
    'mandible':'mandible', 'nasal bone':'nasal', 'hyoid bone':'hyoid', 'sacrum':'sacrum',
    'clavicle':'clavicle', 'scapula':'scapula', 'humerus':'humerus', 'radius':'radius', 'ulna':'ulna',
    'hip bone':'hip', 'femur':'femur', 'patella':'patella', 'tibia':'tibia', 'fibula':'fibula',
    'sesamoid bone of foot':'sesamoid'
  };
  const PARTS = {
    'lacrimal bone':['facesmall','könnycsont','osul lacrimal',1],
    'palatine bone':['facesmall','szájpadcsont','osul palatin',2],
    'vomer':['facesmall','ekecsont','vomerul',3],
    'inferior nasal concha':['facesmall','alsó orrkagyló','cornetul nazal inferior',4],
    'manubrium':['sternum','markolat','manubriul',1],
    'body of sternum':['sternum','test','corpul sternului',2],
    'xiphoid process':['sternum','kardnyúlvány','apendicele xifoid',3],
    'atlas':['cervical','1. nyakcsigolya (atlasz, fejgyám)','prima vertebră cervicală (atlasul)',1],
    'axis':['cervical','2. nyakcsigolya (axis, forgó)','a doua vertebră cervicală (axisul)',2],
    'scaphoid':['carpal','sajkacsont','osul scafoid',1],
    'lunate':['carpal','holdascsont','osul semilunar',2],
    'pisiform':['carpal','borsócsont','osul pisiform',4],
    'trapezium':['carpal','nagy sokszögletű csont','osul trapez',5],
    'trapezoid':['carpal','kis sokszögletű csont','osul trapezoid',6],
    'capitate':['carpal','fejescsont','osul capitat',7],
    'hamate':['carpal','horgascsont','osul cu cârlig',8],
    'talus':['tarsal','ugrócsont','talusul (astragalul)',1],
    'calcaneus':['tarsal','sarokcsont','calcaneul',2],
    'navicular bone of foot':['tarsal','sajkacsont','osul navicular',3],
    'cuboid bone':['tarsal','kockacsont','osul cuboid',4],
    'medial cuneiform bone':['tarsal','belső ékcsont','osul cuneiform medial',5],
    'intermediate cuneiform bone':['tarsal','középső ékcsont','osul cuneiform intermediar',6],
    'lateral cuneiform bone':['tarsal','külső ékcsont','osul cuneiform lateral',7]
  };
  // gerincszakaszok jelölése: a csigolyaközti porckorong a csigolya ALATT van
  const SEG = [];
  for(let i=1;i<=7;i++)SEG.push(['C'+i,'C'+i]);
  for(let i=1;i<=12;i++)SEG.push(['Th'+i,'T'+i]);
  for(let i=1;i<=5;i++)SEG.push(['L'+i,'L'+i]);
  SEG.push(['S1','S1']);
  const segIdx = (kind,n)=>({cervical:-1,thoracic:6,lumbar:18}[kind]+n);
  const FING = {thumb:['hüvelykujj','police'], 'index finger':['mutatóujj','index'], 'middle finger':['középső ujj','degetul mijlociu'],
    'ring finger':['gyűrűsujj','inelar'], 'little finger':['kisujj','degetul mic']};
  const TOE = {'big toe':['nagyujj','haluce'], 'second toe':['2. lábujj','degetul 2'], 'third toe':['3. lábujj','degetul 3'],
    'fourth toe':['4. lábujj','degetul 4'], 'little toe':['kisujj','degetul mic']};
  const PHAL = {proximal:['alapperc','falanga proximală'], middle:['középperc','falanga mijlocie'], distal:['végperc','falanga distală']};
  const TOOTH = {'central incisor':['középső metszőfog','incisiv central'], 'lateral incisor':['oldalsó metszőfog','incisiv lateral'],
    'canine':['szemfog','canin'], 'first premolar':['első kis őrlőfog','primul premolar'], 'second premolar':['második kis őrlőfog','al doilea premolar'],
    'first molar':['első nagy őrlőfog','primul molar'], 'second molar':['második nagy őrlőfog','al doilea molar']};
  const RIBTYPE = n=>n<=7?['valódi borda','coastă adevărată']:n<=10?['álborda','coastă falsă']:['lebegő borda','coastă flotantă'];

  window.boneMatch = function(n){
    let m;
    if(SIMPLE[n]) return [SIMPLE[n], null, null, 0];
    if(PARTS[n]) return PARTS[n];
    if((m=n.match(new RegExp('^('+ORDRX+') (cervical|thoracic|lumbar) vertebra$')))){
      const k=ORD[m[1]], s=SEG[segIdx(m[2],k)];
      const hu={cervical:'nyakcsigolya',thoracic:'háti csigolya',lumbar:'ágyéki csigolya'}[m[2]];
      const ro={cervical:'vertebra cervicală',thoracic:'vertebra toracică',lumbar:'vertebra lombară'}[m[2]];
      return [m[2], `${k}. ${hu} (${s[0]})`, `${ro} ${s[1]}`, k];
    }
    if((m=n.match(new RegExp('^intervertebral disk of (axis|('+ORDRX+') (cervical|thoracic|lumbar) vertebra)$')))){
      const i = m[1]==='axis' ? 1 : segIdx(m[3],ORD[m[2]]);
      const a=SEG[i], b=SEG[i+1];
      return ['disc', `${a[0]}–${b[0]} közötti porckorong`, `discul dintre ${a[1]} și ${b[1]}`, i];
    }
    if((m=n.match(new RegExp('^('+ORDRX+') rib$')))){
      const k=ORD[m[1]], t=RIBTYPE(k);
      return ['ribs', `${k}. borda (${t[0]})`, `coasta ${k} (${t[1]})`, k];
    }
    if((m=n.match(new RegExp('^('+ORDRX+') costal cartilage$')))){
      const k=ORD[m[1]];
      return ['costcart', `${k}. bordaporc`, `cartilajul costal ${k}`, k];
    }
    if((m=n.match(new RegExp('^('+ORDRX+') metacarpal bone$')))) return ['metacarpal', `${ORD[m[1]]}. kézközépcsont`, `metacarpianul ${ORD[m[1]]}`, ORD[m[1]]];
    if((m=n.match(new RegExp('^('+ORDRX+') metatarsal bone$')))) return ['metatarsal', `${ORD[m[1]]}. lábközépcsont`, `metatarsianul ${ORD[m[1]]}`, ORD[m[1]]];
    if((m=n.match(/^(proximal|middle|distal) phalanx of (.+)$/))){
      const p=PHAL[m[1]], pi=Object.keys(PHAL).indexOf(m[1]);
      if(FING[m[2]]){const f=FING[m[2]]; return ['handphal', `${f[0]}, ${p[0]}`, `${f[1]}, ${p[1]}`, Object.keys(FING).indexOf(m[2])*10+pi];}
      if(TOE[m[2]]){const f=TOE[m[2]]; return ['footphal', `${f[0]}, ${p[0]}`, `${f[1]}, ${p[1]}`, Object.keys(TOE).indexOf(m[2])*10+pi];}
    }
    if((m=n.match(/^(upper|lower) (.+?) secondary (.+?) tooth$/))||(m=n.match(/^(upper|lower) secondary (canine) tooth$/))){
      const type = m[3] ? m[2]+' '+m[3] : m[2], t=TOOTH[type];
      if(t) return ['teeth', `${m[1]==='upper'?'felső':'alsó'} ${t[0]}`, `${t[1]} ${m[1]==='upper'?'superior':'inferior'}`, (m[1]==='upper'?0:10)+Object.keys(TOOTH).indexOf(type)];
    }
    return null;
  };
})();

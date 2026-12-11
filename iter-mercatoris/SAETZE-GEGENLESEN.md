# Iter mercatoris – lateinische Sätze zum Gegenlesen

Alle lateinischen Sätze des Spiels sind mit einem Sprachmodell entworfen und **vom Nutzer gegenzulesen**, bevor das Spiel eingesetzt wird.
Die Prüfskripte (`node --test iter-mercatoris/tests/`) sichern zweierlei: Jede markierte Form ist die Form, die die Formmaschine aus Lemma und Bestimmung bildet,
und jedes Wort stammt aus dem Lernwortschatz bis zur laufenden Lektion. **Falsche Konstruktionen, unidiomatische Wendungen und sachliche Fehler erkennen sie nicht.**

Status je Satz steht in den Paketen im Feld `gegenlesen` ("offen"). Nach dem Gegenlesen dort auf "ok" setzen oder den Satz ändern und die Tests erneut laufen lassen.

Erzeugt mit `node iter-mercatoris/tools/satzliste.cjs`.

## Lektion 34 – unregelmäßige Steigerung; Dativ des Zwecks und des Vorteils

### Formen im Satz

| id | Satz (markierte Form fett) | Lemma | Bestimmung | Bezugswort | Funktion | Status |
|---|---|---|---|---|---|---|
| l34-s01 | *Haec amphora tibi **usui** erit.* | usus | Dativ Singular maskulin | erit | Dativ des Zwecks (wozu?) | offen |
| l34-s02 | *Nova navis Crasso magno **honori** est.* | honor | Dativ Singular maskulin | est | Dativ des Zwecks (wozu?) | offen |
| l34-s03 | *Hae merces **amico** meo usui sunt.* | amicus | Dativ Singular maskulin | sunt | Dativ des Vorteils (wem?) | offen |
| l34-s04 | *Merx mea **melior** est quam tua.* | bonus | Nominativ Singular feminin Komparativ | Merx | Prädikatsnomen | offen |
| l34-s05 | *Crassus **plures** merces vendit quam Croesus.* | multus | Akkusativ Plural feminin Komparativ | merces | Attribut | offen |
| l34-s06 | *In portu Ephesi navis Crassi **maxima** est.* | magnus | Nominativ Singular feminin Superlativ | navis | Prädikatsnomen | offen |
| l34-s07 | *Vinum **optimum** magno constat.* | bonus | Nominativ Singular neutrum Superlativ | Vinum | Attribut | offen |
| l34-s08 | *Mercatores merces navibus **maioribus** vehunt.* | magnus | Ablativ Plural feminin Komparativ | navibus | Attribut | offen |
| l34-s09 | *Hae merces **minimo** pretio constant.* | parvus | Ablativ Singular neutrum Superlativ | pretio | Attribut | offen |
| l34-s10 | *Crassus **filio** optimum consilium dat.* | filius | Dativ Singular maskulin | dat | Dativobjekt | offen |
| l34-s11 | *Filius patri maximae **curae** est.* | cura | Dativ Singular feminin | est | Dativ des Zwecks (wozu?) | offen |
| l34-s12 | *Nihil mihi carius est **patria**.* | patria | Ablativ Singular feminin | carius | Ablativ des Vergleichs | offen |

Erklärungen (Rückmeldung im Spiel):

- **l34-s01:** usui esse: „zum Nutzen sein“ = von Nutzen sein (Dativ des Zwecks: wozu?). tibi ist dazu der Dativ des Vorteils (wem?).
- **l34-s02:** honori esse: zur Ehre gereichen (Dativ des Zwecks). Crasso ist der Dativ des Vorteils: wem? – dem Crassus.
- **l34-s03:** amico kann für sich Dativ oder Ablativ sein. Neben usui sunt fragt man: wem nützen die Waren? – meinem Freund (Dativ des Vorteils). *Formgleich:* Dat. oder Abl. Sg.; im Satz nur Dativ vertretbar.
- **l34-s04:** melior ist der unregelmäßige Komparativ von bonus (bonus – melior – optimus). Er stimmt in Kasus, Numerus und Genus mit merx überein und bildet mit est das Prädikat; quam tua: als deine.
- **l34-s05:** plures: unregelmäßiger Komparativ zu multi (multi – plures – plurimi), Akk. Pl. f, übereinstimmend mit merces.
- **l34-s06:** maxima: Superlativ von magnus (magnus – maior – maximus), „die größte“ oder „sehr groß“; mit est Prädikatsnomen zu navis.
- **l34-s07:** optimum: Superlativ von bonus, Nom. Sg. n wie vinum (der Akkusativ wäre formgleich; vinum ist Subjekt zu constat). magno constare: viel kosten.
- **l34-s08:** maioribus: Komparativ von magnus. Dativ und Ablativ Plural sind formgleich; navibus („mit Schiffen“, Ablativ des Mittels) entscheidet: Ablativ. *Formgleich:* Dat. oder Abl. Pl.; im Satz nur Ablativ vertretbar.
- **l34-s09:** minimo: Superlativ von parvus (parvus – minor – minimus), Abl. Sg. n wie pretio; minimo pretio constare: sehr wenig kosten (Gegenstück zu magno constare). *Formgleich:* Dat. oder Abl. Sg.; im Satz nur Ablativ vertretbar.
- **l34-s10:** filio kann für sich Dativ oder Ablativ sein. dare verlangt ein Dativobjekt: wem gibt Crassus einen Rat? – dem Sohn. *Formgleich:* Dat. oder Abl. Sg.; im Satz nur Dativ vertretbar.
- **l34-s11:** curae kann Gen. Sg., Dat. Sg. oder Nom. Pl. sein. Mit est: curae esse = Sorge bereiten, wichtig sein (Dativ des Zwecks). patri ist der Dativ des Vorteils (wem?). *Formgleich:* Gen. Sg., Dat. Sg. oder Nom. Pl.; im Satz nur Dativ vertretbar.
- **l34-s12:** Ablativ des Vergleichs nach dem Komparativ carius: „als das Vaterland“; gleichwertig ist quam patria. *Formgleich:* Nom. oder Abl. Sg.; im Satz nur Ablativ vertretbar.

### Episode „Duo mercatores“ – Ephesos, Hafen (zur Zeit Hadrians (2. Jh. n. Chr.))

Kultursatz der Station: *In portu Ephesi mercatores ex multis terris merces vendunt.*

1. *Marcus, filius Crassi, in portu Ephesi est. Pater ei dixit: „Eme vinum, quod nobis maximo usui erit!“*
   - Frage: Was soll Marcus kaufen?
   - richtig: Wein, der ihnen sehr großen Nutzen bringt
   - falsch: den billigsten Wein im Hafen
   - falsch: Wein für den Kaufmann Croesus
   - Begründung: maximo usui esse: von sehr großem Nutzen sein (Dativ des Zwecks); nobis: für uns (Dativ des Vorteils).
2. *Duo mercatores vinum vendunt. Primus dicit: „Vinum meum optimum est, sed magno constat.“ Alter dicit: „Vinum meum melius non est, sed minore pretio constat; et amphorae meae maiores sunt.“*
   - Frage: Welche Aussage stimmt?
   - richtig: Der zweite Händler hat die größeren Amphoren.
   - falsch: Der zweite Händler hat den besseren Wein.
   - falsch: Der Wein des ersten Händlers kostet wenig.
   - Begründung: maiores: Komparativ von magnus (größer). melius non est: ist nicht besser. magno constat: kostet viel; minore pretio: zu einem geringeren Preis.
3. *Marcus dubitat: „Quid nobis maiori usui erit: vinum optimum an amphorae maiores?“*
   - Frage: Wofür entscheidest du dich für Marcus?
   - Wahl: Er kauft den besten Wein beim ersten Händler.
   - Wahl: Er kauft die größeren Amphoren beim zweiten Händler.
   - Begründung: Beide Entscheidungen lassen sich begründen. In der Station Augusta Treverorum (L37) kommt sie wieder.

## Lektion 35 – Indefinitpronomen (ali)quis; Genitiv der Zugehörigkeit; Genitivus partitivus

### Formen im Satz

| id | Satz (markierte Form fett) | Lemma | Bestimmung | Bezugswort | Funktion | Status |
|---|---|---|---|---|---|---|
| l35-s01 | *Lucullus multum **pecuniae** habet.* | pecunia | Genitiv Singular feminin | multum | Genitivus partitivus (Teilungsgenitiv) | offen |
| l35-s02 | *Audivistine aliquid **novi**?* | novus | Genitiv Singular neutrum | aliquid | Genitivus partitivus (Teilungsgenitiv) | offen |
| l35-s03 | *Si **quid** novi audivisti, narra!* | aliquis | Akkusativ Singular neutrum | audivisti | Akkusativobjekt | offen |
| l35-s04 | ***Mercatoris** boni est merces bene vendere.* | mercator | Genitiv Singular maskulin | est | Genitiv der Zugehörigkeit (bei esse) | offen |
| l35-s05 | *Haec villa **patris** est.* | pater | Genitiv Singular maskulin | est | Genitiv der Zugehörigkeit (bei esse) | offen |
| l35-s06 | *Quis **vestrum** Lucullum novit?* | vos | Genitiv Plural | Quis | Genitivus partitivus (Teilungsgenitiv) | offen |
| l35-s07 | *Lucullus multos annos **provinciae** Asiae praefuit.* | provincia | Dativ Singular feminin | praefuit | Dativobjekt | offen |
| l35-s08 | *Lucullus non modo praetor, sed etiam imperator **egregius** fuit.* | egregius | Nominativ Singular maskulin | imperator | Attribut | offen |
| l35-s09 | *Lucullus sumptus **maximos** faciebat.* | magnus | Akkusativ Plural maskulin Superlativ | sumptus | Attribut | offen |
| l35-s10 | *In cena Luculli multum **vini** erat.* | vinum | Genitiv Singular neutrum | multum | Genitivus partitivus (Teilungsgenitiv) | offen |
| l35-s11 | *Ubi **terrarum** nunc est Lucullus?* | terra | Genitiv Plural feminin | Ubi | Genitivus partitivus (Teilungsgenitiv) | offen |
| l35-s12 | *Lucullus **aliquem** ex amicis ad cenam vocavit.* | aliquis | Akkusativ Singular maskulin | vocavit | Akkusativobjekt | offen |

Erklärungen (Rückmeldung im Spiel):

- **l35-s01:** multum pecuniae: „viel an Geld“ = viel Geld. pecuniae hängt von multum ab und nennt das Ganze, von dem ein Teil gemeint ist. *Formgleich:* Gen. Sg., Dat. Sg. oder Nom. Pl.; im Satz nur Genitiv vertretbar.
- **l35-s02:** aliquid novi: „etwas an Neuem“ = etwas Neues. novi ist Gen. Sg. n und hängt von aliquid ab. *Formgleich:* Gen. Sg. m/n oder Nom. Pl. m; im Satz nur Genitiv vertretbar.
- **l35-s03:** Nach si, nisi, num und ne fällt ali- weg: si quid = wenn (irgend)etwas. Lernform: aliquis, aliquid. quid ist Akkusativobjekt zu audivisti; novi ist davon abhängiger Genitivus partitivus.
- **l35-s04:** Genitiv bei esse: „Es ist Kennzeichen (Sache, Aufgabe) eines guten Kaufmanns, …“. Subjekt ist der Infinitiv merces bene vendere, nicht der Genitiv.
- **l35-s05:** Genitiv bei esse im Sinn des Besitzes: „Diese Villa gehört dem Vater.“
- **l35-s06:** vestrum: Genitiv Plural von vos in partitiver Bedeutung: „wer von euch?“ (L35: quis vestrum?).
- **l35-s07:** praeesse steht mit Dativ: an der Spitze von etwas stehen. provinciae ist formgleich mit Gen. Sg. und Nom. Pl.; praefuit entscheidet. *Formgleich:* Gen. Sg., Dat. Sg. oder Nom. Pl.; im Satz nur Dativ vertretbar.
- **l35-s08:** egregius stimmt in Kasus, Numerus und Genus mit imperator überein (Attribut). imperator egregius bildet mit fuit das Prädikat: „ein hervorragender Feldherr“.
- **l35-s09:** maximos: Superlativ von magnus, Akk. Pl. m wie sumptus (4. Deklination). sumptus facere: Ausgaben tätigen.
- **l35-s10:** multum vini: „viel an Wein“ = viel Wein. vini hängt von multum ab (Genitivus partitivus); Luculli ist ein gewöhnliches Genitivattribut zu cena.
- **l35-s11:** ubi terrarum: „wo von den Ländern“ = wo in aller Welt? terrarum ist Gen. Pl. und hängt vom Fragewort ubi ab.
- **l35-s12:** aliquem: Akk. Sg. m von aliquis (irgendjemand). Mit ali-, weil kein si, nisi, num oder ne davorsteht.

### Episode „Cena Marci“ – Rom, Haus der Familie (zur Zeit Hadrians (2. Jh. n. Chr.))

Kultursatz der Station: *Lucullus multos annos imperator fuit, postea otio et cenis magnis gaudebat.*

1. *Marcus, filius Crassi, ex Asia Romam redit et amicos ad cenam vocat. Servo dicit: „Eme aliquid boni!“*
   - Frage: Was soll der Sklave kaufen?
   - richtig: etwas Gutes
   - falsch: irgendeinen guten Menschen
   - falsch: alles Gute
   - Begründung: aliquid boni: „etwas an Gutem“ = etwas Gutes. boni ist Genitivus partitivus zu aliquid.
2. *Servus domi videt: in amphoris satis vini est, sed in mensa nihil panis.*
   - Frage: Was muss der Sklave noch kaufen?
   - richtig: Brot
   - falsch: Wein
   - falsch: Brot und Wein
   - Begründung: satis vini: genug (an) Wein – Wein ist vorhanden. nihil panis: nichts (an) Brot – es fehlt Brot.
3. *In foro mercator dicit: „Habeo panem bonum. Habeo etiam multum dulcium Asiae, quae Lucullus magno pretio emere solebat.“ Servus dubitat.*
   - Frage: Was kauft der Sklave für Marcus?
   - Wahl: nur Brot – die Ausgaben bleiben klein
   - Wahl: Brot und viele teure Süßigkeiten aus Asia – wie bei Lukull
   - Begründung: Beide Entscheidungen lassen sich begründen. In der Station Augusta Treverorum (L37) kommt sie wieder.

## Lektion 36 – Formen von ferre; Genitiv und Ablativ der Beschaffenheit

### Formen im Satz

| id | Satz (markierte Form fett) | Lemma | Bestimmung | Bezugswort | Funktion | Status |
|---|---|---|---|---|---|---|
| l36-s01 | *Demetrius erat vir magnae **audaciae**.* | audacia | Genitiv Singular feminin | vir | Genitiv der Beschaffenheit | offen |
| l36-s02 | *Navis merces Romam **fert**.* | ferre | 3. Person Singular Präsens Indikativ Aktiv | Navis | Prädikat: Gegenwart | offen |
| l36-s03 | *Mercatores multa dona ad aedem Dianae **afferebant**.* | afferre | 3. Person Plural Imperfekt Indikativ Aktiv | Mercatores | Prädikat: Vergangenheit | offen |
| l36-s04 | *Quis statuam Dianae ex aede **abstulit**?* | auferre | 3. Person Singular Perfekt Indikativ Aktiv | Quis | Prädikat: Vergangenheit | offen |
| l36-s05 | *Demetrius hominem parva **statura** in theatro vidit.* | statura | Ablativ Singular feminin | hominem | Ablativ der Beschaffenheit | offen |
| l36-s06 | *Aedis Dianae **magnitudine** egregia erat.* | magnitudo | Ablativ Singular feminin | Aedis | Ablativ der Beschaffenheit | offen |
| l36-s07 | *Demetrius omnia verba Pauli **memoria** tenebat.* | memoria | Ablativ Singular feminin | tenebat | Ablativ des Mittels | offen |
| l36-s08 | *Cras merces in forum **feram**.* | ferre | 1. Person Singular Futur I Indikativ Aktiv | – (in der Endung) | Prädikat: Zukunft | offen |
| l36-s09 | *Mercatores Ephesii pretia mercium **conferunt**.* | conferre | 3. Person Plural Präsens Indikativ Aktiv | Mercatores | Prädikat: Gegenwart | offen |
| l36-s10 | *Marcus est iuvenis magni **ingenii**.* | ingenium | Genitiv Singular neutrum | iuvenis | Genitiv der Beschaffenheit | offen |
| l36-s11 | *Statua Dianae in theatrum **fertur**.* | ferre | 3. Person Singular Präsens Indikativ Passiv | Statua | Prädikat: Gegenwart | offen |
| l36-s12 | *Paulus, vir magni **animi**, multos Ephesios a Diana avertit.* | animus | Genitiv Singular maskulin | vir | Genitiv der Beschaffenheit | offen |

Erklärungen (Rückmeldung im Spiel):

- **l36-s01:** Genitiv der Beschaffenheit: Er nennt eine Eigenschaft einer Person und steht immer mit Attribut (magnae): „ein Mann von großer Kühnheit“. *Formgleich:* Gen. Sg., Dat. Sg. oder Nom. Pl.; im Satz nur Genitiv vertretbar.
- **l36-s02:** fer-t: Präsensstamm fer- ohne Bindevokal + Endung -t (vgl. reg-i-t). Lernform: ferre, fero, tuli, latum.
- **l36-s03:** af-fer-e-ba-nt: Kompositum von ferre (ad + ferre), Imperfekt mit Kennzeichen -ba-.
- **l36-s04:** abstul-it: Perfektstamm von auferre (abstuli) + Endung -it. Das Präsens hieße aufert.
- **l36-s05:** Ablativ der Beschaffenheit mit Attribut (parva): „einen Menschen von kleiner Gestalt“. statura kann für sich auch Nom. Sg. sein; Attribut und Bezugswort hominem entscheiden. *Formgleich:* Nom. oder Abl. Sg.; im Satz nur Ablativ vertretbar.
- **l36-s06:** Ablativ der Beschaffenheit mit Attribut (egregia), hier beim Prädikat erat: „Der Tempel der Diana war von außergewöhnlicher Größe.“
- **l36-s07:** memoria tenere: im Gedächtnis behalten – wodurch? Ablativ des Mittels. Kein Ablativ der Beschaffenheit: memoria beschreibt hier keine Person und hat kein Attribut. *Formgleich:* Nom. oder Abl. Sg.; im Satz nur Ablativ vertretbar.
- **l36-s08:** fer-a-m ist formgleich: Futur I oder Konjunktiv Präsens. cras („morgen“) zeigt die Zukunft: „Morgen werde ich die Waren auf den Markt bringen.“ *Formgleich:* Fut. I Ind. oder Präs. Konj.; im Satz nur Futur vertretbar.
- **l36-s09:** con-fer-u-nt: Kompositum von ferre; im Präsens mit Bindevokal u wie reg-u-nt.
- **l36-s10:** Genitiv der Beschaffenheit mit Attribut (magni): „ein junger Mann von großer Begabung“.
- **l36-s11:** fer-tur: Passiv Präsens, wie im Aktiv ohne Bindevokal (vgl. reg-i-tur).
- **l36-s12:** Genitiv der Beschaffenheit mit Attribut (magni): „ein Mann von großem Mut“; vir magni animi ist Apposition zu Paulus.

### Episode „Statua rapta“ – Ephesos, Werkstatt des Demetrius (zur Zeit Hadrians (2. Jh. n. Chr.))

Kultursatz der Station: *Ephesii aedem Dianae magnitudine egregia habebant.*

1. *Demetrius Marco scribit: „Homo quidam statuam Dianae, quam tibi vendere volebam, ex domo mea abstulit.“*
   - Frage: Was ist geschehen?
   - richtig: Jemand hat eine Statue aus dem Haus des Demetrius weggenommen.
   - falsch: Demetrius hat Marcus eine Statue gebracht.
   - falsch: Marcus hat eine Statue verkauft.
   - Begründung: abstulit: Perfekt von auferre (rauben, wegbringen). homo quidam: ein gewisser Mensch.
2. *„Servus meus eum vidit: virum parva statura et magnae audaciae. Postea in theatro homines cernebam.“*
3. *„Primus erat vir magna statura. Alter erat homo parva statura, sed magni timoris. Tertius erat vir parva statura et magnae audaciae.“*
   - Frage: Wer hat die Statue weggenommen?
   - richtig: der dritte Mann
   - falsch: der erste Mann
   - falsch: der zweite Mann
   - Begründung: Gesucht ist ein Mann parva statura et magnae audaciae (Ablativ und Genitiv der Beschaffenheit). Der erste ist groß (magna statura), der zweite ängstlich (magni timoris).
4. *„Statuam recepi. Tibi eam vendo, sed magno pretio.“*
   - Frage: Was tut Marcus?
   - Wahl: Er kauft die Statue, obwohl sie teuer ist.
   - Wahl: Er kauft die Statue nicht.
   - Begründung: Beide Entscheidungen lassen sich begründen. In der Station Augusta Treverorum (L37) kommt sie wieder.

## Lektion 37 – Konjunktiv Imperfekt und Plusquamperfekt; Irrealis

### Formen im Satz

| id | Satz (markierte Form fett) | Lemma | Bestimmung | Bezugswort | Funktion | Status |
|---|---|---|---|---|---|---|
| l37-s01 | *Si navem **haberem**, Romam navigarem.* | habere | 1. Person Singular Imperfekt Konjunktiv Aktiv | – (in der Endung) | Irrealis der Gegenwart | offen |
| l37-s02 | *Si Flavus dives non **esset**, tantos sumptus non faceret.* | esse | 3. Person Singular Imperfekt Konjunktiv Aktiv | Flavus | Irrealis der Gegenwart | offen |
| l37-s03 | *Si heri in thermis fuisses, Flavum **vidisses**.* | videre | 2. Person Singular Plusquamperfekt Konjunktiv Aktiv | – (in der Endung) | Irrealis der Vergangenheit | offen |
| l37-s04 | *Si Crassus merces minore pretio **vendidisset**, Croesus eas emisset.* | vendere | 3. Person Singular Plusquamperfekt Konjunktiv Aktiv | Crassus | Irrealis der Vergangenheit | offen |
| l37-s05 | *Flavus in ore omnium esse **cupiebat**.* | cupere | 3. Person Singular Imperfekt Indikativ Aktiv | Flavus | Prädikat: Vergangenheit | offen |
| l37-s06 | *Si Flavus bona animi curaret, omnes eum **laudarent**.* | laudare | 3. Person Plural Imperfekt Konjunktiv Aktiv | omnes | Irrealis der Gegenwart | offen |
| l37-s07 | *Si Marcus Ephesi mansisset, Demetrius ei epistulam non **scripsisset**.* | scribere | 3. Person Singular Plusquamperfekt Konjunktiv Aktiv | Demetrius | Irrealis der Vergangenheit | offen |
| l37-s08 | *Si servi Flavum non **ferrent**, pedibus iret.* | ferre | 3. Person Plural Imperfekt Konjunktiv Aktiv | servi | Irrealis der Gegenwart | offen |
| l37-s09 | *Si Flavus pedibus **iret**, nemo eum spectaret.* | ire | 3. Person Singular Imperfekt Konjunktiv Aktiv | Flavus | Irrealis der Gegenwart | offen |
| l37-s10 | *Quis tibi **dixit** Flavum divitem esse?* | dicere | 3. Person Singular Perfekt Indikativ Aktiv | Quis | Prädikat: Vergangenheit | offen |
| l37-s11 | *Si Hercules hodie **viveret**, Flavus eum spectaret.* | vivere | 3. Person Singular Imperfekt Konjunktiv Aktiv | Hercules | Irrealis der Gegenwart | offen |
| l37-s12 | *Si me **vocavisses**, libenter venissem.* | vocare | 2. Person Singular Plusquamperfekt Konjunktiv Aktiv | – (in der Endung) | Irrealis der Vergangenheit | offen |

Erklärungen (Rückmeldung im Spiel):

- **l37-s01:** habe-re-m: Konjunktiv Imperfekt = Präsensstamm + Kennzeichen -re- + Endung. Konjunktiv Imperfekt im si-Satz: Irrealis der Gegenwart – „Wenn ich ein Schiff hätte, würde ich nach Rom segeln.“
- **l37-s02:** es-se-t: Konjunktiv Imperfekt von esse. „Wenn Flavus nicht reich wäre, würde er nicht so große Ausgaben machen.“
- **l37-s03:** vid-isse-s: Konjunktiv Plusquamperfekt = Perfektstamm + Kennzeichen -isse- + Endung. Irrealis der Vergangenheit: „… hättest du Flavus gesehen.“
- **l37-s04:** vendid-isse-t: Konjunktiv Plusquamperfekt. „Wenn Crassus die Waren zu einem geringeren Preis verkauft hätte, hätte Croesus sie gekauft.“
- **l37-s05:** cupi-e-ba-t: Indikativ Imperfekt (Kennzeichen -ba-), kein Konjunktiv. Der Satz berichtet eine Tatsache: „Flavus wollte in aller Munde sein.“
- **l37-s06:** lauda-re-nt: Konjunktiv Imperfekt. „Wenn Flavus sich um die inneren Werte kümmern würde, würden alle ihn loben.“
- **l37-s07:** scrips-isse-t: Konjunktiv Plusquamperfekt von scribere (Perfektstamm scrips-). „Wenn Marcus in Ephesos geblieben wäre, hätte Demetrius ihm keinen Brief geschrieben.“
- **l37-s08:** fer-re-nt: Konjunktiv Imperfekt von ferre. „Wenn die Sklaven Flavus nicht tragen würden, würde er zu Fuß gehen.“
- **l37-s09:** i-re-t: Konjunktiv Imperfekt von ire. „Wenn Flavus zu Fuß ginge, würde niemand ihn anschauen.“
- **l37-s10:** dix-it: Indikativ Perfekt (Perfektstamm dix- + Endung -it). Der Konjunktiv Plusquamperfekt hieße dixisset.
- **l37-s11:** viv-e-re-t: Konjunktiv Imperfekt mit Bindevokal e. „Wenn Herkules heute leben würde, würde Flavus ihn anschauen.“
- **l37-s12:** vocav-isse-s: Konjunktiv Plusquamperfekt. „Wenn du mich gerufen hättest, wäre ich gern gekommen.“

### Episode „Si Marcus …“ – Augusta Treverorum (Trier) (3. Jh. n. Chr.)

Kultursatz der Station: *In Augusta Treverorum multi homines divites in thermis magnis lavabant.*

1. *Multis annis post in Augusta Treverorum mercator quidam epistulas Marci legit. Ridet: „Si ego Marcus fuissem, aliter egissem!“*
   - Frage: Was sagt der Kaufmann aus Trier?
   - richtig: Wenn er Marcus gewesen wäre, hätte er anders gehandelt.
   - falsch: Wenn er Marcus wäre, würde er anders handeln.
   - falsch: Marcus hat anders gehandelt als er.
   - Begründung: fuissem und egissem: Konjunktiv Plusquamperfekt – Irrealis der Vergangenheit („wäre gewesen … hätte gehandelt“).
2. *Postremo mercator dicit: „Si Marcus hodie viveret, in thermis Treverorum Flavum spectaret et rideret.“*
   - Frage: Was sagt der Kaufmann zuletzt?
   - richtig: Wenn Marcus heute lebte, würde er Flavus in den Thermen anschauen und lachen.
   - falsch: Marcus hat Flavus in den Thermen von Trier gesehen und gelacht.
   - falsch: Wenn Marcus heute gelebt hätte, hätte er Flavus angeschaut.
   - Begründung: viveret, spectaret, rideret: Konjunktiv Imperfekt – Irrealis der Gegenwart („wenn er lebte, würde er …“).

Rückblick im Irrealis (gezeigt wird je Station der Satz zur **nicht** gewählten Möglichkeit; eingefügt zwischen Abschnitt 1 und 2):

- Station 1, über Möglichkeit 2: *Si Marcus amphoras maiores emisset, nunc plus vini haberet.* → Er hätte jetzt mehr Wein. (Distraktoren: Er hätte jetzt besseren Wein.; Er hätte damals weniger bezahlt und hätte jetzt keinen Wein.)
- Station 1, über Möglichkeit 1: *Si Marcus vinum optimum emisset, nunc minus pecuniae haberet.* → Er hätte jetzt weniger Geld. (Distraktoren: Er hätte jetzt mehr Wein.; Er hätte den Wein billiger bekommen.)
- Station 2, über Möglichkeit 2: *Si servus dulcia Asiae emisset, cena magno constitisset.* → Das Essen wäre teuer gewesen. (Distraktoren: Das Essen wäre billig gewesen.; Die Freunde wären nicht gekommen.)
- Station 2, über Möglichkeit 1: *Si servus solum panem emisset, sumptus parvi fuissent.* → Die Ausgaben wären gering gewesen. (Distraktoren: Das Essen wäre teuer gewesen.; Es hätte kein Brot gegeben.)
- Station 3, über Möglichkeit 2: *Si Marcus statuam non emisset, Demetrius eam alii vendidisset.* → Demetrius hätte sie einem anderen verkauft. (Distraktoren: Demetrius hätte sie Marcus geschenkt.; Marcus hätte sie gestohlen.)
- Station 3, über Möglichkeit 1: *Si Marcus statuam emisset, nunc in villa eius esset.* → Sie stünde jetzt in seinem Landhaus. (Distraktoren: Sie stünde jetzt im Tempel der Diana.; Demetrius hätte sie behalten.)

## Als bekannt angenommener Wortschatz vor L27

Diese Wörter stehen in keiner der vorliegenden Wortlisten (L27–L37). Sie sind in `pakete/lexikon.json` als `ab: "basis"` eingetragen. **Bitte bestätigen, dass sie aus L1–L26 bekannt sind**, sonst den Satz umbauen.

a (l36) · ad (l35, l36) · aliter (l37) · alius (l37) · alter (l34, l36) · amicus (l34, l35) · amphora (l34, l35, l37) · an (l34) · animus (l36) · annus (l35, l37) · audire (l35) · bene (l35) · bonus (l34, l35, l37) · cena (l35, l37) · consilium (l34) · cras (l36) · cupere (l37) · cura (l34) · curare (l37) · dare (l34) · donum (l36) · duo (l34) · ego (l34, l37) · esse (l34, l35, l36, l37) · et (l34, l35, l36, l37) · ex (l34, l35, l36) · facere (l35, l37) · filius (l34, l35) · forum (l35, l36) · gaudere (l35) · habere (l35, l36, l37) · heri (l37) · hic (l34, l35) · hodie (l37) · homo (l36, l37) · imperator (l35) · in (l34, l35, l36, l37) · ire (l37) · is (l34, l36, l37) · laudare (l37) · legere (l37) · libenter (l37) · magnus (l34, l35, l36, l37) · manere (l37) · mensa (l35) · mercator (l34, l35, l36, l37) · merx (l34, l35, l36, l37) · meus (l34, l36) · multus (l34, l35, l36, l37) · narrare (l35) · navigare (l37) · navis (l34, l36, l37) · nemo (l37) · non (l34, l35, l37) · nos (l34) · novus (l34, l35) · nunc (l35, l37) · omnis (l36, l37) · panis (l35, l37) · pater (l34, l35) · patria (l34) · pecunia (l35, l37) · post (l37) · postea (l35, l36) · primus (l34, l36) · provincia (l35) · qui (l34, l35, l36) · quis (l34, l35, l36, l37) · redire (l35) · ridere (l37) · Roma (l35, l36, l37) · sed (l34, l35, l36) · servus (l35, l36, l37) · si (l35, l37) · solum (l37) · statua (l36, l37) · tantus (l37) · tenere (l36) · tertius (l36) · thermae (l37) · tu (l34, l36, l37) · tuus (l34) · ubi (l35) · velle (l36) · venire (l37) · verbum (l36) · videre (l35, l36, l37) · villa (l35, l37) · vinum (l34, l35, l37) · vir (l36) · vocare (l35, l37) · vos (l35)

## Namen

- Crassus – Crassus, Kaufmann (Figur des Lehrwerks, L34) (ab L34)
- Croesus – Croesus, Kaufmann (Figur des Lehrwerks, L34) (ab L34)
- Ephesus – Ephesos (Stadt in Kleinasien) (ab L34)
- Marcus – Marcus, Sohn des Crassus (im Lehrwerk ab L35; im Spiel Reisender ab Station 1) (ab L34)
- Roma – Rom (ab Grundwortschatz)
- Demetrius – Demetrius, Silberschmied in Ephesos (Figur des Lehrwerks, L36) (ab L36)
- Paulus – Paulus, Apostel (Figur des Lehrwerks, L36) (ab L36)
- Flavus – Flavus, Freigelassener in Trier (Figur des Lehrwerks, L37) (ab L37)
- Augusta Treverorum – Trier (Station der L37) (ab L37)
- Treveri – die Treverer (Stamm um Trier); Treverorum: der Treverer (ab L37)

## Zeitleiste (Ansicht „Reise“)

- Lukull: 117–56 v. Chr.
- Paulus in Ephesos: um 52–55 n. Chr. (nach Apg 19)
- Kaiser Hadrian: 117–138 n. Chr. (Rahmen der Familie des Crassus in L34–36)
- Augusta Treverorum: 3. Jh. n. Chr. (Rahmen der L37)

## Abweichungen von den Quellen

- l33-015 *se praebere, praebo, praebui, praebitum (mit Akk.)*: Im Lernset steht „praebo“; die 1. Pers. Sg. lautet praebeo.
- l33-023 *communis (m./f.), commune (n.)*: Im Lernset steht „communi (n.)“; richtig ist commune.
- l34-029 *minimus, a, um*: Im Lernset steht „der kleiniste“.
- l37-021 *cantāre, cantō*: Im Lernset steht „cantāre Adv“; cantare ist ein Verb (a-Konjugation).
- Unterrichtsmodell 3.3, Beispiel *Num aliquid novi audivisti?*: widerspricht der Regel „nach si, nisi, num, ne ohne ali-“ (richtig *num quid novi*). Im Spiel ersetzt durch l35-s02 *Audivistine aliquid novi?* und l35-s03 *Si quid novi audivisti, narra!*.

Umfang: 48 Sätze „Formen im Satz“, 18 Episodenabschnitte und Rückblicksätze, 6 Pakete.

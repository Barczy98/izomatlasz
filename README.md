# Izomatlasz

Interaktív 3D anatómiai atlasz iskolásoknak, magyarul és románul. Az emberi izomzat rétegenként bontható, minden izomra és csontra rá lehet kattintani, és van benne kvíz.

**Kipróbálás:** https://barczy98.github.io/izomatlasz/

A böngésző címsorában megjelenő „Telepítés” gombbal (Chrome, Edge) saját ablakban futó alkalmazásként is telepíthető. Első megnyitás után internet nélkül is működik.

## Funkciók

- Két 3D testmodell: tankönyvi **atlasz-nézet** (kitisztított Écorché modell, narancsvörös izmok, fehér inak) és az eredeti **MRI-modell** (467 izom- és ínstruktúra, 201 csont)
- Bontás négy rétegben, a felszíntől a legmélyebb izmokig
- **Csontok** nézet: kb. 36 csont és csontcsoport (koponya, gerinc, mellkas, végtagok), csonttípus, szerep, ízesülés; a bordáknál, csigolyáknál, ujjperceknél azt is kiírja, pontosan melyikre kattintottál
- **Nyelvválasztás**: magyar (HU) és román (RO); az app megjegyzi a választást, román nyelvű böngészőben magától románul indul
- Magyar és latin nevek, működés, eredés és tapadás a fő izmoknál
- Kvíz: keresd meg a testen a megadott izmot vagy csontot
- Izmok szétszedése, egyenkénti levétele, csontváz átlátszósága

## Felépítés

Sima statikus weboldal, build lépés nélkül:

- `index.html` – a felület és a 3D logika (three.js r128)
- `lib/data.js` – magyar izomadatbázis és a modellnevek hozzárendelése
- `lib/data-ro.js` – az izomadatok román fordítása (ezt érdemes román biológiatanárral átnézetni)
- `lib/bones.js` – magyar–román csontadatbázis és a modell csontneveinek hozzárendelése
- `lib/layers.js` – az izmok réteg szerinti besorolása (sugárkövetéssel számolva); közös réteg-táblázat, az atlasz-modell is ezt használja, ahol a név egyezik
- `lib/atlas-layers.js` – az atlasz-modell saját rétegei (tartalék azokhoz a darabokhoz, amelyek nincsenek meg az MRI-modellben)
- `models/ecorche.glb` – az atlasz-nézet modellje
- `models/atlas-extra.glb` – nyelvcsont az atlasz-nézethez (az MRI-modellből átvéve és a helyére illesztve)
- `models/anatomy.glb`, `models/skeleton.glb` – az MRI-modell, előre számolt árnyékolással
- `models/sacrum.glb` – keresztcsont az MRI-modellhez (az MRI-csontvázból hiányzik, ezért az atlasz-modellből van átvéve és a helyére illesztve)
- `sw.js`, `manifest.webmanifest` – telepíthető, offline is működő alkalmazás (PWA)

Helyi futtatás: `python3 -m http.server 8000` a mappában (Windowson: `py -m http.server 8000`), majd http://localhost:8000

Új kiadásnál növeld a `VERSION` számot a `sw.js`-ben, különben a telepített appok a régi fájlokat mutatják.

## Források és licencek

- **Atlasz-modell:** [Écorché](https://github.com/Charleeh/ecorche), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), BodyParts3D és Z-Anatomy alapján
- **MRI-modell:** [BodyParts3D](https://lifesciencedb.jp/bp3d/), © The Database Center for Life Science, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)
- **Kiegészítő modellek:** [Z-Anatomy](https://www.z-anatomy.com/), Gauthier Kervyn, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Modell-előfeldolgozás:** [BodyExplorer](https://github.com/JohanBellander/BodyExplorer), J. Bellander, MIT
- **3D motor:** [three.js](https://threejs.org/), MIT

A `models/` mappa és az abból származó adatok a fenti CC BY-SA licencek alá tartoznak: szabadon felhasználhatók és módosíthatók, ha a forrást feltünteted, és a módosított modelleket ugyanilyen licenccel adod tovább.

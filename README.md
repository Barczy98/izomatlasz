# Izomatlasz

Interaktív 3D anatómiai atlasz iskolásoknak, magyarul és románul. Az emberi izomzat rétegenként bontható, minden izomra, csontra és belső szervre rá lehet kattintani, van benne kvíz, és a tanár saját kvízsort is összeállíthat.

**Kipróbálás:** https://barczy98.github.io/izomatlasz/

A böngésző címsorában megjelenő „Telepítés” gombbal (Chrome, Edge) saját ablakban futó alkalmazásként is telepíthető. Első megnyitás után internet nélkül is működik.

## Funkciók

- Két 3D testmodell: tankönyvi **atlasz-nézet** (kitisztított Écorché modell, narancsvörös izmok, fehér inak) és az eredeti **MRI-modell** (467 izom- és ínstruktúra, 201 csont)
- Bontás négy rétegben, a felszíntől a legmélyebb izmokig
- **Csontok** nézet: kb. 36 csont és csontcsoport (koponya, gerinc, mellkas, végtagok), csonttípus, szerep, ízesülés; a bordáknál, csigolyáknál, ujjperceknél azt is kiírja, pontosan melyikre kattintottál
- **Szervek** nézet: 19 belső szerv (agy, szív, tüdő, emésztő- és kiválasztó szervek, mirigyek) feladattal, érdekességgel és szervrendszerrel; a csontváz halványan körülöttük látszik. A tüdő és a szív felszíne számolt: a BodyParts3D-ben a tüdőnek nincs felszíne (csak hörgőfa és erek), ezért a mellüregből számoljuk (a bordakosáron belül, a rekeszizom fölött, a szív, a nagyerek, a légcső és a nyelőcső nélkül, szívbevágással); a szív a falaiból, üregeiből és koszorúereiből összerakott zárt felület, mellette a nagyerek kezdete (aorta, tüdőverőér, felső üres véna)
- **Nyelvválasztás**: magyar (HU) és román (RO); az app megjegyzi a választást, román nyelvű böngészőben magától románul indul
- Magyar és latin nevek, működés, eredés és tapadás a fő izmoknál
- Kvíz: keresd meg a testen a megadott izmot, csontot vagy szervet
- **Tanári mód**: a tanár kattintással saját kvízsort állít össze (izmok, csontok és szervek vegyesen), elmenti a gépén, és linkként elküldi a diákoknak; a link megnyitásakor rögtön ez a kvíz indul, a végén összesítéssel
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
- `lib/organs.js` – magyar–román szervadatbázis és a modell szervneveinek hozzárendelése
- `models/organs.glb` – a belső szervek (BodyParts3D, kicsinyítve); az MRI-modellbe közvetlenül illenek, az atlaszba egy, a törzs 53 közös csontjára illesztett mátrixszal kerülnek (1,8 mm átlagos eltérés)
- `tools/` – a `models/organs.glb` előállítása a BodyParts3D archívumaiból (`build-organs.mjs`) és az atlasz-illesztés kiszámolása (`fit-atlas.mjs`); csak fejlesztéshez kell, az app nem használja
- `sw.js`, `manifest.webmanifest` – telepíthető, offline is működő alkalmazás (PWA)

Helyi futtatás: `python3 -m http.server 8000` a mappában (Windowson: `py -m http.server 8000`), majd http://localhost:8000

Új kiadásnál növeld a `VERSION` számot a `sw.js`-ben, különben a telepített appok a régi fájlokat mutatják.

A szervmodell újragenerálása (Node.js 20+ kell): töltsd le a BodyParts3D két archívumát (`partof_BP3D_4.0_obj_99.zip`, `isa_BP3D_4.0_obj_99.zip`, https://dbarchive.biosciencedbc.jp/data/bodyparts3d/LATEST/), majd a `tools` mappában:

```
npm install
node build-organs.mjs <partof zip> <isa zip>
```

A kiválasztott szerkezeteket és a háromszög-keretüket a `tools/organs-pick.json` sorolja fel.

## Források és licencek

- **Atlasz-modell:** [Écorché](https://github.com/Charleeh/ecorche), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), BodyParts3D és Z-Anatomy alapján
- **MRI-modell és belső szervek:** [BodyParts3D](https://lifesciencedb.jp/bp3d/), © The Database Center for Life Science, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)
- **Kiegészítő modellek:** [Z-Anatomy](https://www.z-anatomy.com/), Gauthier Kervyn, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Modell-előfeldolgozás:** [BodyExplorer](https://github.com/JohanBellander/BodyExplorer), J. Bellander, MIT
- **3D motor:** [three.js](https://threejs.org/), MIT

A `models/` mappa és az abból származó adatok a fenti CC BY-SA licencek alá tartoznak: szabadon felhasználhatók és módosíthatók, ha a forrást feltünteted, és a módosított modelleket ugyanilyen licenccel adod tovább.

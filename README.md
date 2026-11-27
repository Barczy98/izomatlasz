# Izomatlasz

Interaktív 3D izomatlasz iskolásoknak, magyarul. Az emberi izomzat rétegenként bontható, minden izomra rá lehet kattintani, és van benne kvíz.

**Kipróbálás:** https://barczy98.github.io/izomatlasz/

A böngésző címsorában megjelenő „Telepítés” gombbal (Chrome, Edge) saját ablakban futó alkalmazásként is telepíthető. Első megnyitás után internet nélkül is működik.

## Funkciók

- Két 3D testmodell: tankönyvi **atlasz-nézet** (kitisztított Écorché modell, narancsvörös izmok, fehér inak) és az eredeti **MRI-modell** (467 izom- és ínstruktúra, 201 csont)
- Bontás négy rétegben, a felszíntől a legmélyebb izmokig
- Magyar és latin nevek, működés, eredés és tapadás a fő izmoknál
- Kvíz: keresd meg a testen a megadott izmot
- Izmok szétszedése, egyenkénti levétele, csontváz átlátszósága

## Felépítés

Sima statikus weboldal, build lépés nélkül:

- `index.html` – a felület és a 3D logika (three.js r128)
- `lib/data.js` – magyar izomadatbázis és a modellnevek hozzárendelése
- `lib/layers.js` – az izmok réteg szerinti besorolása (sugárkövetéssel számolva)
- `models/ecorche.glb` – az atlasz-nézet modellje
- `models/anatomy.glb`, `models/skeleton.glb` – az MRI-modell, előre számolt árnyékolással
- `sw.js`, `manifest.webmanifest` – telepíthető, offline is működő alkalmazás (PWA)

Helyi futtatás: `python3 -m http.server` a mappában, majd http://localhost:8000

## Források és licencek

- **Atlasz-modell:** [Écorché](https://github.com/Charleeh/ecorche), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), BodyParts3D és Z-Anatomy alapján
- **MRI-modell:** [BodyParts3D](https://lifesciencedb.jp/bp3d/), © The Database Center for Life Science, [CC BY-SA 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en)
- **Kiegészítő modellek:** [Z-Anatomy](https://www.z-anatomy.com/), Gauthier Kervyn, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Modell-előfeldolgozás:** [BodyExplorer](https://github.com/JohanBellander/BodyExplorer), J. Bellander, MIT
- **3D motor:** [three.js](https://threejs.org/), MIT

A `models/` mappa és az abból származó adatok a fenti CC BY-SA licencek alá tartoznak: szabadon felhasználhatók és módosíthatók, ha a forrást feltünteted, és a módosított modelleket ugyanilyen licenccel adod tovább.

# Gun Studio

Build and paint game guns in 3D, in the browser.

**Open it:** https://yuvarajmayavan.github.io/gun-studio/

- 5 original guns: assault rifle, SMG, marksman rifle, shotgun, pistol
- 40 accessories: sights, muzzles, magazines, grips, side add-ons, stocks
- 10 skins, 8 accent colours, 4 themes (backdrop and light)
- Paint the whole gun, or the body, grips and add-ons separately
- Saves builds in the browser. Exports GLB models and PNG pictures

The models are outer shells made for games. They have no inner parts and are not made for printing.

## Inside Room Wars

The Room Wars app opens this page on its own screen. There the Export button becomes **Equip**: it hands the GLB and a small card (name, hand position, sight height, parts) to the app, and the gun is in the player's hands in every mode. `HOLD` in `js/guns.js` says how each gun is held and `SIGHT_LINE` in `js/parts.js` how high each sight's aiming point is; add an entry for every new gun and sight. The app gets a newer Gun Studio through its live updates (the `rw-content.yml` workflow in the torch-tag repository), without a new APK.

## Using a gun in Unity

1. Add the free `com.unity.cloud.gltfast` package in Package Manager.
2. Drop the `.glb` file into `Assets`.
3. The gun is in metres, muzzle along +Z. `Body`, `Sight`, `Muzzle`, `Mag`, `Under`, `Side` and `Stock` are separate nodes, so the magazine can move in a reload animation. `MuzzleTip` marks where the flash goes.

## Files

| File | What it holds |
| --- | --- |
| `js/kit.js` | Shape tools: plates, tubes, rails, screws |
| `js/guns.js` | The five guns and where accessories sit on them |
| `js/parts.js` | The 40 accessories |
| `js/skins.js` | Skins, colours, themes and light |
| `js/main.js` | Screen, camera, saving and export |

No build step. To run it on a computer, serve the folder, for example `python3 -m http.server`, and open the address it prints.

To add an accessory, add one entry to its group in `js/parts.js`. To add a skin, add a painter and one line to `SKINS` in `js/skins.js`.

Uses [three.js](https://threejs.org) (MIT) and the Saira typeface (OFL). Their licences are in `vendor` and `fonts`.

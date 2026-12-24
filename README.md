# Apex Nitro · Orbital Series

Open **index.html** in Chrome or Edge with hardware acceleration enabled. The game runs locally without a server. Keep the JS files, track previews and vendor folder together.

## Graphics

Use the **Graphics** selector in the garage. The number beside it is the internal 3D render size. The race HUD displays measured frames per second.

- **Auto** starts at up to 2.3 megapixels. It adjusts internal resolution and scenery distance during races in response to frame times.
- **Performance** uses a reduced fixed resolution for slower hardware.
- **Native** uses the browser's physical pixel density.
- **High** renders at 1.33× native dimensions and adds bloom.
- **Ultra** renders at up to 2× native dimensions with bloom. Choose this for detail on a fast GPU.

Render targets are limited by WebGL texture size and a 16.8 megapixel memory guard. The interface stays at browser resolution. The graphics preset is stored locally when browser settings allow.

## Driving

Palm Drive is the default daytime downtown route. Sunset Boulevard, Neon Bay Highway and Marina Bay Circuit are available from the route selector. Choose **Play Race**, pick a route, and press **Start Race**. Auto-accelerate starts enabled. You can switch it off before a race.

| Keys | Action |
| --- | --- |
| W or ↑ | Accelerate |
| A/D or ←/→ | Steer |
| S or ↓ | Brake |
| Shift, S or ↓ while steering | Drift to build nitro |
| Space | Hold to boost. Press at 95% charge for a shockwave |
| C | Cycle chase, bumper and overhead cameras |
| M | Toggle sound |
| Esc or P | Pause or resume |

The radar shows opponents in orange and ramps in cyan. Follow a rival closely to charge nitro, then boost to pass. Drive up a ramp above 130 km/h to barrel roll, or hold Shift at takeoff for a flat spin. Land the stunt for extra nitro.

## Files

- game.js contains the Three.js scene, original Vela R model, physics, rivals and controls.
- daylight.js, shops.js, facades.js, harbor.js and panorama.js hold original generated artwork as embedded textures for offline loading.
- drive.jpg, neonbay.jpg, marina.jpg and sunset.jpg are previews captured in the game.
- vendor contains Three.js r128, effects and the license.


## Playing on a phone

Open **ApexNitro-Mobile.html** in a WebGL-capable browser. It contains all scripts, artwork and styles. A file preview may block JavaScript. In that case use the browser version from a static web host. Both portrait and landscape are supported.

- Hold either arrow to steer. Slide between arrows to switch directions.
- Hold **Drift** to brake. Steer at the same time to drift, or hold it at ramp takeoff for a flat spin.
- Hold **Nitro** to boost. Tap it at 95% charge for a shockwave.
- Auto-accelerate is on by default. Turning it off adds **Gas**.
- Use the top-right buttons for sound, camera and pause.

On touch devices Auto starts at up to 1.12 megapixels. Manual modes have a 4 megapixel memory limit. To rebuild the single-file edition after changes, run `node pack-mobile.cjs`.

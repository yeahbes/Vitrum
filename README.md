# Vitrum

[**Live playground**](https://vitrum.yeahbes.chatgpt.site/) · [简体中文](README.zh-CN.md) · [MIT](LICENSE) · [Static example](example.html) · [Animation example](examples/motion.html)

Vitrum is a native HTML button that bends a Canvas 2D background like a small glass lens. Scroll a line of type beneath it and watch the letters stretch, split into color at the rim, then straighten as they leave. The button label stays sharp.

![Light text playground with the lens over a line of moving type and five optical controls](docs/playground.png)

## Try the playground

The demos use browser ES modules. Serve the folder over HTTP with Python 3. No build or runtime packages are needed.

```sh
git clone https://github.com/yeahbes/Vitrum.git
cd Vitrum
python3 -m http.server 4178 --bind 127.0.0.1
```

Open [the local playground](http://127.0.0.1:4178/). In **Type**, press Pause and drag a letter halfway through the rim. Switch to **Grid** to trace the displacement or **Silk** to inspect the color split. The moon toggles the background. **Copy config** exports the current settings as JSON. **Get code** generates a striped example with those settings.

| Local demo | What to try | Source |
| --- | --- | --- |
| [Static stripes](http://127.0.0.1:4178/example.html) | Click to change ink color. Resize to rebuild the lens. | [example.html](example.html) |
| [Moving type](http://127.0.0.1:4178/examples/motion.html) | Pause and resume the dark demo. The sampling map is reused between frames. | [motion.html](examples/motion.html) |

## Add a button

Copy [button.js](src/button.js) and [button.css](src/button.css) into a folder named `src` next to this HTML file. The button centers itself in its positioned parent.

```html
<!doctype html>
<link rel="stylesheet" href="./src/button.css">
<div style="position:relative;width:300px">
  <canvas id="bg" width="300" height="150" style="display:block"></canvas>
  <button type="button" class="vitrum">
    <canvas aria-hidden="true"></canvas>Vitrum
  </button>
</div>
<script type="module">
  import { installGlass } from './src/button.js'
  const source = document.querySelector('#bg')
  const ctx = source.getContext('2d')
  ctx.fillStyle = '#e7efff'
  ctx.fillRect(0, 0, 300, 150)
  ctx.fillStyle = '#78a3de'
  for (let x = 0; x < 300; x += 16) ctx.fillRect(x, 0, 3, 150)

  const button = document.querySelector('.vitrum')
  const lens = installGlass(button, { source, settings: { dispersion: 0.6 } })
  button.onclick = () => lens.update({ refraction: Math.random() * 0.8 })
</script>
```

## API

`installGlass(button, { source, settings })` returns a lens controller. The optional settings override the exported `original` preset. Each button needs its own inner canvas. Apply `vitrum-night` to the parent for a dark surface.

| Method | When to call it |
| --- | --- |
| `lens.refresh()` | After painting a frame if dimensions and relative position are unchanged. |
| `lens.render()` | After the source resizes or moves relative to the button. A ResizeObserver handles button size changes. |
| `lens.update({ shine: 0.5 })` | Merge a partial configuration and redraw. Use `lens.update(original)` to reset. |
| `lens.destroy()` | Before unmounting. Disconnects the observer and pointer handlers. Stop your own animation loop separately. |

### Optical settings

| Key | Classic | Playground range | Effect |
| --- | ---: | ---: | --- |
| `refraction` | 0.39 | 0–0.85 | Peak bend as a fraction of the radius |
| `thickness` | 0.22 | 0.05–0.50 | Depth of that peak measured from the edge |
| `magnification` | 1.00 | 0–2 | Strength of the central enlargement |
| `dispersion` | 0.60 | 0–1 | Blend between neutral and separate RGB samples |
| `shine` | 0.72 | 0–1 | Static rim highlight strength |

The [renderer](src/button.js) measures depth from the rounded edge and uses a smooth cubic curve on either side of the peak. The red, green and blue offsets scale the bend by 0.93, 1 and 1.07. It caches these coordinates at twice the button's CSS resolution. CSS adds the moving reflection and press response.

## Integration limits

- Supply an opaque canvas covering the button. DOM text and CSS backgrounds are outside the sampling surface. External images need CORS permission for canvas readback.
- Keep the pill wider than its height. Avoid transforms on the parent and source. Check label contrast over your own content.
- The demos start paused with reduced motion. Reduced transparency hides the optical canvas in browsers that support that preference.

## Development

With the local server running, Node.js 20+, npm and Google Chrome installed, run `npm ci` and `npm test` in a second terminal. Tests cover desktop and mobile viewport sizes, both themes, controls, standalone examples and frame parity. Set `URL` to use a different playground address.

Contributions are welcome. For rendering changes, include the browser, viewport, preset and a screenshot or reproduction steps. [MIT license](LICENSE).

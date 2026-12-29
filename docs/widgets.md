# Add a lesson widget

A widget is a place to try an idea before answering a question. Choose a [registered widget](../catalog/widgets.json) when the learner needs to change inputs, predict a result or inspect intermediate states. Use a [graded activity](plugins.md) for a response that should earn credit. A lesson still needs at least one task.

## Use a widget with JSON alone

Place this field beside the lesson's body and tasks. The example uses the two **rows** of a matrix. The blue vector is the input, the green vector is its image, and the shaded square shows the change in area.

```json
{
  "widget": {
    "type": "math.plane",
    "version": 1,
    "mode": "map",
    "u": [2, 1],
    "v": [0, 1],
    "start": [1, 1],
    "prompt": "Predict the image of (0, 1). Move each slider to check."
  }
}
```

| Widget | Data | Good question |
| --- | --- | --- |
| `math.plane` in `map` mode | Two matrix rows `u` and `v`, input `start` | Which directions keep their angle? |
| `math.plane` in `combine` mode | Vectors `u` and `v`, weights `start` | Can you make zero using nonzero weights? |
| `math.plane` in `project` mode | Nonzero direction `u` and input `start`, omit `v` | Which input changes leave the projection fixed? |
| `math.rows` | Augmented `rows` such as `[[1,2,5],[3,4,11]]` | Which operation will clear the next entry? |

Plane values are pairs from −5 to 5 in half steps. Matrix coefficients additionally allow thousandths. Axes rescale together. A row lab accepts 1–3 equations with 1–3 variables and an appended constant column. Entries are integers from −30 to 30. Reduction uses exact fractions and stops after the coefficient columns, including for inconsistent systems. Try [the tray transformation](https://coursekit.onrender.com/#guide/academy/matrix-lab) and [the tray system](https://coursekit.onrender.com/#guide/academy/row-lab).

## Register a custom interaction

First check `node tools/ck.js capabilities "projection"` or search Studio. If existing controls cannot teach the interaction, add a trusted factory to the player. This is a code change for maintainers or a fork. A downloaded file cannot supply JavaScript, load a URL as a widget, or register a new type.

For a small working example save the following as `plugins/demo.counter.js`.

```js
export default function counter({guard,whole}){
 return {
  id:'demo.counter',version:1,fields:['limit'],
  summary:'Count steps up to a fixed limit.',
  usage:'Include an integer limit from 1 to 12 and a prediction prompt.',
  validate(c){guard(whole(c.limit,1,12),'limit must be an integer from 1 to 12')},
  mount(c,box){
   let n=0
   box.innerHTML='<button type="button">Step</button> <output></output>'
   const button=box.querySelector('button'),out=box.querySelector('output')
   const draw=()=>{out.textContent=n+' of '+c.limit}
   button.onclick=()=>{n=(n+1)%(c.limit+1);draw()}
   draw()
   return ()=>{button.onclick=null}
  },
  example:{config:{limit:3,prompt:'What follows the third step?'},invalid:{limit:0}}
 }
}
```

1. Add `"demo.counter": 1` to [plugins/widgets.json](../plugins/widgets.json). The ID must be unique across both manifests. Keep the file to one self-contained default function. It receives `guard`, `whole`, `isText`, `esc` and `matrixView`.
2. Run `node tools/ck.js plugins demo.counter` and `npm run build`. Add `"widget":{"type":"demo.counter","version":1,"limit":3,"prompt":"What follows the third step?"}` to a lesson in a copy of [the minimal course](../examples/minimal.json). Import it into the rebuilt player.
3. Enable debugging in Library settings. Test reading, retries, activity jumps, leaving the lesson, keyboard input and narrow screens. Verify the text explanation stands on its own. Add automated bounds, reference-state and teardown tests. The [widget tests](../tests/widgets.test.js) and [build tests](../tests/build.test.js) show both layers.
4. For a release, refresh the catalog and distribution, then check both. Studio search and the full instructions discover installed widgets from their descriptors. Add topic recommendations only for relevant subjects.

## Contract and limits

The compiler checks one widget per lesson, a required prompt up to 600 characters, an exact version, declared fields and an 8,000-character JSON limit. It calls the trusted validator. Validate nested structures, finite parameter bounds, units and workload too. The package records `widget:ID` in its capability lock. Change the version when meaning or fields change. Existing courses without widgets keep their original locks.

The host calls `mount(config, box)` with a copy of the data. Create controls inside the supplied element. Return an optional synchronous cleanup function. Navigation, theme changes and activity changes dispose the previous view. For a simulation, bound time and memory, expose pause/reset and a numeric alternative, cancel animation frames and timers, and remove any external listeners. Avoid background work while hidden. A failed mount leaves an explanatory fallback and the graded task available. There is no API for a widget to grant XP. Trusted extensions run in the same page as the player and require source review before installation.

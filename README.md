# VCube Trainer

Open index.html directly in a desktop browser. No build step or network needed.

GPLv3. The files in vendor are unmodified from [csTimer](https://github.com/cs0x7f/cstimer/tree/c0c0dc95b3f3b72b4df165e227b616164ed78222/src/js) (lib and twisty). See LICENSE and upstream notices. The trainer uses the original Three.js canvas scene, cube geometry, animation and keyboard controls.

## Practice

Choose a mode and use Controls for the keyboard map. For example, select OLL 27 and press **I J K J I J J K** to perform Sune. Space chooses another setup. Press Enter or Esc to retry. Arrow keys move the camera. A whole-cube rotation before your first turn is untimed. The timer uses the input timestamp of the completing turn, so animation latency does not count.

- OLL stops with F2L intact and the last layer oriented. A random PLL underneath the setup leaves permutation practice for later.
- PLL stops when all faces are solid, including final alignment.
- Cross + 1 accepts a cross of any color with any one of its four pairs correctly inserted. White down and Yellow down set the starting orientation and keep separate histories.
- F2L starts with three slots solved. Restore the front-right pair while preserving the cross and other slots. The trigger generator samples setups unevenly.

History stays in this browser for this origin. Case means appear after ten solves. The ao5 and ao12 columns drop one fastest and one slowest time in each window.

## Follow the build

Use `git log --reverse --oneline` and `git show <commit>` to inspect each change.

1. cbc5858 imports the renderer and wires up the scene in cube.js.
2. f4738b9 adds notation, scrambles and sticker checks in drills.js. Run `node test.cjs` to check orientation signatures, PLL uniqueness, algorithms and rotations. After editing cases.js, regenerate diagrams with `node test.cjs --generate`. The OLL masks come from csTimer's scramble_333_edit.js.
3. c074021 connects timer events, keyboard input and practice modes in app.js.
4. 4597890 adds the sidebar and fixes two browser integration bugs. The original renderer supplies cancelRequestAnimFrame and expects Math.TAU from its host. The earlier snapshots are development steps. Use the latest commit for practice.

For browser testing, run `python3 -m http.server 8136 --bind 127.0.0.1` and visit http://127.0.0.1:8136/. Verify the cube is visible, complete the Sune example and check that timing stops with yellow on top even when the side colors differ.

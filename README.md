# Glance

**Does your design read the way you meant?**

Every designer decides what people should notice first, second and third. Glance checks whether the design actually reads that way.

1. Drop in a screenshot (upload, drag and drop, or paste).
2. Drag boxes around the elements that matter and put them in the order you *intend* people to notice them.
3. Glance predicts the order the design *actually* pulls the eye, shows both side by side with a **hierarchy match score**, and tells you how to fix each mismatch (size, contrast, color, position, or which element is stealing attention).

It also flags **unlabeled hotspots** (things you didn't box that grab attention), and has:

- an attention heatmap view
- squint, grayscale, protanopia, deuteranopia and tritanopia views
- a **1-second glance test** to try on a teammate
- PNG export of the annotated design

## Run it

It's a single static file with no build step and no dependencies. Open `index.html` in a browser, or serve the folder with any static server. Images never leave your device.

## How the prediction works

A fast, local heuristic rather than eye tracking: multi-scale color/brightness center-surround contrast in CIELAB, global color rarity, a center and top-left reading bias, and element size. Each boxed element gets a visual weight from its peak and mean attention and its area, and those weights are ranked against your intended order.

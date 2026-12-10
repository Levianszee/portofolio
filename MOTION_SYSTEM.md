# Motion system

Motion follows the AntiSlopUI limits: hover 100–150ms, entrances/exits 150–250ms, and route transitions no longer than 300ms. Entrance uses ease-out; exit uses a faster ease-in. Spatial motion stays on transform/opacity. Reduced motion removes CSS entrances and smooth scrolling, and the canvas renders a static field.

## Active motion

- Navigation active underline: state change, 150ms, transform only.
- SVG graph connections: static dotted strokes, avoiding an always-on second ambient animation.
- Pointer response: up to 7px translation of the graph connections only, reset on pointer leave; static on touch.
- Project and dialog entrance: transform/opacity only, 200ms; all content is in normal flow before interaction and remains available if JS motion fails.
- Particle study: one canvas loop; only while the experiment is intersecting the viewport and Play is active. It pauses while hovered/focused. Frame requests and observers are cleaned up. Reduced motion draws a static frame.
- Scroll progress: a scale transform tied to a passive scroll listener scheduled through one animation frame.

There are no scroll-reveal opacity-zero states or artificial loading screens. Static content is the default, so CSS/JS animation failure cannot hide copy or headings.

# Shape Sheet: Explicit Port Firing and Vision

## Purpose

Replace the shape sheet's opaque firing-order labels (such as `1, 1, 2`) with direct controls for how each muzzle fires. Give either muzzle an independently selectable eye role, and make the two physical ports read as black and gray rather than yellow and cyan.

## Scope

The shape sheet remains class-level: a row changes every trooper of that class, matching the existing silhouette and port editor. This is not a per-match or per-individual loadout system.

When open, the sheet is a centered canvas modal over a full-screen dimmer. The dimmer consumes every board and HUD tap outside the panel, so the editor never competes with controls beneath it. A visible close control dismisses the modal; neither an outside tap nor a board gesture can issue a game command while it is open.

Until App Store submission, the game screen also shows a small `PORTS` debugging shortcut that opens this modal directly. It is controlled by one clearly named pre-release flag, so release preparation removes the shortcut by changing that flag rather than by deleting editor behavior.

## Controls

Each class row with a second port exposes:

- **Black shots:** integer count from 0 to 6 per trigger pull.
- **Gray shots:** integer count from 0 to 6 per trigger pull.
- **Release mode:** `ALTERNATE` or `TOGETHER`.
- **Gap:** milliseconds between release beats, including 0 for simultaneous beats.
- **Black eye / Gray eye:** independent toggles. Either, both, or neither port can be an eye.

The first port is always black and the second port is always gray in the sheet and on the board. A missing second port disables its gray controls. At least one shot count is required for a firing class; when both counts are zero, the sheet preserves the value but the live trooper does not fire.

## Firing Behavior

`ALTERNATE` emits one round from each nonempty port in turn, beginning with black, until its configured counts are spent. For example, black 3 / gray 2 emits black, gray, black, gray, black.

`TOGETHER` emits one round from every nonempty port on each beat until its configured count is spent. For example, black 3 / gray 2 emits black+gray, black+gray, black. A 0 ms gap launches every beat simultaneously; a positive gap separates the beats.

The existing class-level burst count and the old sequence labels are removed. The generated round list is the single input to live fire, turn resolution, projectile timing, and multiplayer snapshots, so the two modes cannot disagree across surfaces.

## Vision Behavior

Every enabled eye port is a real sight origin. Vision, notice timing, cone edge checks, and target exposure use the best valid line from the enabled origins; enabling a gray eye does not delete black-eye sight unless Black eye is disabled. With both toggles off, vision falls back to the body-center origin so a class can never become blind or unusable.

The yellow vision marker is removed. A small eye marker is drawn at each enabled black or gray port, using the port's own neutral color rather than a new accent color.

## Compatibility and Safety

Existing saved shape-sheet settings migrate to black-only firing when no second port exists. For classes with a second port, legacy alternating/both modes map to equivalent black/gray counts where possible; otherwise they fall back to the class's current total shot count, assigned to black, so a stale save never produces an unexpectedly stronger weapon.

All new fields travel through existing body-pattern local storage. Multiplayer remains host-authoritative; the host's generated firing pattern determines projectile timing for every peer.

## Verification

- Browser regression for alternate and together patterns, including uneven counts and a 0 ms gap.
- Assert that changing the gap changes launch times but not total projectile count.
- Assert that enabled gray-eye sight can see a target that black-eye sight cannot, and that both-eye sight is their union.
- Verify all three shipped web surfaces are byte-identical, then smoke-test a real-time match and a turn-based resolve.

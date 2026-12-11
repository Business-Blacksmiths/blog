---
title: "From a 20-second phone video to a 3D garage you can rearrange"
date: 2026-12-11
author: Lishen
description: "How one 360° phone video became a scaled 3D model of a 7 × 5 m garage, then a measured plan for parking, a workshop, a home gym, laundry and a future inverter."
image: /assets/garage/06-proposed-layout-3d.png
tags: [garage, 3d, home-improvement, workshop, planning]
---

One slow spin with a phone, filmed from the middle of a 7 m × 5 m garage, was enough to rebuild the room as a 3D model I can rearrange in a browser. I then used that model to plan the garage's next life. It holds parking for a BMW X1, a soldering and tool workshop, a small home gym, the existing laundry, and space for an inverter and battery within two years. The last step was a measured drawing of each wall to drill from.

This post covers both halves. Steps 1 to 6 turn a 20-second video into a scaled 3D model with everything where it stands today. Steps 7 to 11 use that model to plan the space. They list what has to fit, split the floor into zones, test the layout, set heights for the person using it, and draw each wall with every measurement.

No scanner or special app was needed: just the phone, two room measurements and free software. The [interactive garage planner]({{ "/garage-planner/" | relative_url }}) is the finished result.

## Step 1: Film one steady 360° spin

Stand roughly in the middle of the room, hold the phone upright at chest height, and turn slowly on the spot until you are back where you started. My spin took about 19.5 seconds for a full circle, roughly 18° a second, and that pace worked well.

What matters while filming:

- **Turn on the spot.** Rotate around your own body rather than walking. The maths in step 3 assumes the camera only turns.
- **Keep the speed even and slow.** Fast turns blur the frames and break the tracking.
- **Finish past your starting point.** A little overlap lets you check that the circle closes.
- **Keep every corner and the floor line in view.** The corners are what tie the video to the real room.
- **Write down two measurements.** Length and width of the room (7 m and 5 m here) set the scale for everything else.

## Step 2: Turn the video into frames

The video is 1920×1080 HEVC at about 30 fps, filmed in portrait. I pulled out stills at two rates with ffmpeg:

- **10 frames a second, scaled to 360 px wide** (205 frames) for measuring motion. Small frames make tracking fast and lose nothing that matters.
- **One frame every 1.5 seconds** for looking at the room and listing what's in it.

```bash
ffmpeg -i garage.mov -vf "fps=10,scale=360:-2" frames/%04d.jpg
```

Laid side by side, those stills already make a rough inventory. Going clockwise from the start: tumble dryer and drying rack, then brooms and a box in the corner. Next come a black bag, gas cylinders, a stack of paint tins, a round bin, a stone slab, a wheelie bin and a stepladder under a rug. Then the 4.7 m sectional garage door, a black side door and a white door into the house. After those: the distribution (DB) board, irrigation controller and prepaid meter, a framed poster, a network cabinet, a storage box, and finally the top-loader washer.

![Eight stills from the spin, 0 to 17.5 seconds]({{ "/assets/garage/01-spin-frames.jpg" | relative_url }})

*Eight stills across the spin, from the dryer at 0 s round to the washer corner at 17.5 s.*

## Step 3: Work out which way the camera faced in every frame

The heading of the camera in each frame comes from how far the picture slides sideways between frames. When you turn right, the whole scene shifts left, so adding up those shifts gives the total turn.

1. Find a few hundred distinctive points in each frame (OpenCV's ORB detector) and match them to the next frame.
2. Fit one sideways shift to the matches, letting RANSAC throw out bad pairs.
3. Add the shifts up. Across the spin they summed to 4,418 px.
4. Close the loop: the last frame (20.4 s) matched the first with 242 good point pairs, which proves the spin went fully round. So 4,418 px = 360°, about 12.3 px per degree.

That one number also gives the lens's field of view, about 29° across a portrait frame. With it, any pixel in any frame becomes a compass direction: the frame's heading plus the angle of that pixel from the centre of the image.

The heading climbed almost in a straight line, from 0° at the start to 349° at 20 seconds, confirming an even turning speed.

![Camera heading against time, with the four corners marked]({{ "/assets/garage/02-camera-heading.png" | relative_url }})

## Step 4: Find the corners and work out where you stood

The four corners pin the video to the real room. I found each one by eye: the frame where the ceiling cornice kinks and the floor line changes direction. Then I read its pixel position off a grid drawn over the frame.

| Corner | Time in video | Heading | Walls that meet |
| --- | --- | --- | --- |
| A | 2.0 s | 32.1° | Laundry wall and storage wall |
| B | 8.0 s | 134.8° | Storage wall and garage door |
| C | 12.0 s | 210.1° | Garage door and house-door wall |
| D | 18.0 s | 315.8° | House-door wall and laundry wall |

The gaps between corners tell you which wall is which. The two walls that fill about 103° and 106° of the spin are the 7 m sides. The two that fill about 75° and 76° are the 5 m ends, and one of those holds the garage door.

Next, a small least-squares fit finds the standing point inside a 5 × 7 m rectangle whose corners line up best with those four headings. It also solves for which way the first frame faced. The answer: I stood 2.44 m from the house-door wall and 3.54 m from the garage door, very close to the middle. Every corner lands within 2.5° of where the fit predicts, about 15 cm at the walls.

## Step 5: Put every item on the right wall

With the standing point known, each item's left and right edges become two lines drawn out from where I stood. The point where each line meets a wall is where that edge of the item sits. A few examples:

| Item | Wall | Position along the wall |
| --- | --- | --- |
| Garage door | Front | 0.22 m to 4.96 m from the house-door corner, so 4.74 m wide |
| Side door (black) | House-door wall | 0.42 m to 1.09 m from the garage door |
| House door (white) | House-door wall | About 1.66 m to 2.22 m from the garage door |
| DB board | House-door wall | 2.96 m to 3.30 m from the garage door |
| Wheelie bin | Storage wall | 2.43 m to 3.17 m from the garage door |
| Tumble dryer | Laundry wall | About 1.5 m to 2.1 m from the house-door corner |

This works best for flat things on a wall, like doors, the DB board and switches. Bulky items stand out from the wall, so their front corners project too far sideways. I corrected those by hand to real sizes, such as a 60 cm dryer and a 60 × 73 cm wheelie bin. The washer was the clearest case: its front corner projects onto the side wall even though the machine stands against the laundry wall.

Heights came from the frames too. The garage door is about 2.1 m tall, and the ceiling sits about 0.4 m above it, so I used 2.5 m. That figure is an estimate, not a measurement.

![Plan of the garage showing the standing point, lines to the four corners and where each item met the walls]({{ "/assets/garage/03-items-on-walls.png" | relative_url }})

*Where each item met the walls, seen from above. The dashed lines run from the standing point to the four corners. The garage door is at the bottom.*

## Step 6: Build the 3D model

The model is a single web page built with three.js, so it runs in any browser, on a phone or a desktop, with nothing to install.

- **The room** is a 5 × 7 m floor with a 50 cm chalk-style grid, four 2.5 m walls, and a ceiling that only shows in the eye-level view.
- **Fixed features** sit on the walls: the sectional garage door, the two doors with the step and doormat, the DB board, the irrigation controller and meter, cable trunking, switches and plugs. Overhead are the opener rail and motor.
- **Each item** is a simple shape at its real size: a box, a cylinder, a stack of tins, gas bottles, an open rack or a draped ladder. It's stored as a name, a position, width, depth, height and a rotation.
- **Walls facing you fade away** as you orbit, so you always see into the room, like a doll's house.
- **Three views:** 3D orbit; a top-down plan; and eye level, standing at the exact spot the video was filmed from.

The positions from steps 4 and 5 go straight into the page as a list, so the "Today, from the video" layout matches the garage on the day it was filmed.

![The 3D garage model with today's contents along the walls]({{ "/assets/garage/04-3d-model-today.png" | relative_url }})

## Step 7: List what has to fit and what can't move

A plan starts with a short brief: what the garage must do, what is fixed, and what can leave. Mine was:

| Need | Size used in the plan | Constraint |
| --- | --- | --- |
| Park a BMW X1 | 4.50 × 1.85 m, 2.10 m over the mirrors, 1.64 m tall | Needs door space on both sides; right-hand drive |
| Soldering workbench | 2.0 × 0.6 m | Fresh air for fumes; power and light |
| Pegboard for a lot of tools | 2.7 m wide | Within reach |
| 3D printer | 60 × 60 cm stand | Its own surface, away from the bench |
| Pull-up bar | 1.2 m wide, 60 cm off the wall | Head room under a 2.5 m ceiling |
| Boxing bag | 1.2 m bag on a wall bracket | About 1 m of clear space all round |
| Inverter and battery | Wall-mounted, about 0.6 m of wall | Within two years; close to the DB board |
| Washer, dryer, server | As they stand | Cannot move |

Everything else on the storage wall could go to a storage unit. That freed a whole 7 m wall: gas cylinders, the stone slab, the stepladder, most paint tins, bags and boxes. The gas cylinders were the first to go, because LPG doesn't belong next to a soldering iron or an inverter.

The planner got matching rules. Fixed items are locked in place. Every item can also carry a working space, such as car doors, bench standing room or bag swing, and it is flagged red if anything solid sits inside that space.

## Step 8: Zone the floor

The car decides almost everything, so it goes in first and the other zones fill the walls around it.

- **Parking, middle-left.** The X1 drives in nose first and stops 0.2 m inside the closed door. That leaves 2.3 m between its nose and the laundry wall. Its body sits 1.2 m from the house-door wall, so the passenger steps straight onto the walkway to the house door. Every door can open 0.7 m on both sides.
- **Workshop, storage wall.** Going in from the bins by the garage door: the 2 m soldering bench sits beside the side door for fresh air, then the rolling tool chest, then the 3D printer on its own stand. A 2.7 m pegboard runs above the bench and chest. With the car parked there is still 1.35 m between the bench and the driver's door, and in a right-hand-drive car that's the driver's side.
- **Gym, back corner.** The bag hangs from a bracket on the storage wall with about 1 m clear all round. The pull-up bar is on the laundry wall beside it, out of the bag's swing.
- **Laundry, back-left.** The washer and dryer stay. A 60 cm shelf unit and a 24 cm slot for the folded drying rack fill the gap between them, with a cabinet above the dryer.
- **Inverter and battery, later.** These go on the house-door wall next to the server, about 1.6 m from the DB board. That spot is outside the car's door space and the washer's. The wall between the DB board and the server stays empty for the electrician's isolators.

The new layout leaves 22.6 m² of the 35 m² floor free with the car parked. Today's cluttered layout, without a car, leaves 30.6 m².

![Top-down plan of the proposed garage layout showing the parking, workshop, gym, laundry, inverter and bin zones]({{ "/assets/garage/05-proposed-layout-plan.png" | relative_url }})

*The proposed layout from above. The garage door is at the bottom and the dotted circle is the boxing bag's swing space.*

## Step 9: Test the layout in the planner

The [garage planner]({{ "/garage-planner/" | relative_url }}) opens on the proposed plan, with each zone tinted on the floor and zero clashes. One button switches back to the layout from the video, and Undo steps back through any change.

- **Move and resize:** drag anything except the locked washer, dryer and server. Items snap to 5 cm; rotate them or type exact sizes in centimetres.
- **Add items:** the BMW X1, a workbench, pegboard, tool chest, 3D printer station, boxing bag, pull-up bar, shelving, wall cabinet, inverter, battery and more, or a custom box.
- **Catch clashes:** an item turns red if it goes through a wall or reaches the ceiling. It also turns red if it overlaps another item at the same height, blocks a door or the DB board, or sits in another item's working space. Anything taller than 2.1 m near the garage door is flagged too, because the open door folds back under the ceiling there.
- **Three views:** 3D orbit, a top-down plan, and eye level. With the car parked over the filming spot, eye level stands you just in front of the car's nose.

In this layout the planner turned up two real problems before anything was bought. The server cabinet's front collided with the car's nose, so the car moved 25 cm toward the workshop. A 90 cm laundry shelf would have hidden the washer's socket, so the shelf became 60 cm.

![The proposed layout in the 3D planner, with zones tinted on the floor]({{ "/assets/garage/06-proposed-layout-3d.png" | relative_url }})

*The same plan in the 3D planner: the car in the middle, workshop on the right, gym and laundry at the back.*

## Step 10: Set the heights for the person using it

The positions came from the video, but the heights came from the person: 1.63 m tall. The ceiling measures about 2.65 m, but the plan keeps 2.5 m as a safety margin.

| Item | Height | Why |
| --- | --- | --- |
| Pull-up bar | Bar at 2.05 m | Reachable from the toes. At the top of a pull-up the head is about 2.3 m up, 0.35 m below the real ceiling. A straight-legged dead hang would need about 2.2 m and put the head at the ceiling, so pull-ups are done knees-bent. |
| Boxing bag | 0.45 to 1.65 m | The top of the 1.2 m bag sits at head height, on a ~0.5 m chain from a bracket arm at 2.15 m |
| Workbench top | 0.90 m | About 13 cm below the elbow, right for standing work. A stool about 65 cm high suits long soldering sessions. |
| Pegboard | 1.00 to 1.90 m | All within reach; most-used tools go between 1.0 and 1.5 m |
| Cabinet over the dryer | 1.50 to 2.10 m | Top shelf within reach |
| LED light over the bench | 2.00 m | Must stay under 2.10 m, where the open garage door runs |

The lesson for anyone doing this: measure the room, but set every mounting height from the user's own reach.

## Step 11: Draw each wall with its measurements

A 3D model is good for deciding but awkward to drill from. For that, each busy wall got an elevation: a flat, face-on drawing of the wall. Every item is numbered, and each drawing has:

- **Distances along the floor,** measured from the left-hand corner as you face the wall, so the drawing is checked with one tape measure.
- **Mounting heights** beside each wall-mounted item, such as wall plates, brackets, rails and the top and bottom of the pegboard and cabinets.
- **Keep-clear areas** hatched in, such as the bag's swing, the pull-up hanging space, and the band above 2.1 m where the open garage door runs.
- **Both ceiling lines:** the 2.5 m used for planning and the real 2.65 m.
- **A table underneath** listing each item's position, height and fixing notes, including the new sockets and light for the electrician.

Because the wall positions came from video, everything is re-measured from the corners on site before drilling. The heights are exact, since they were chosen, not measured.

![Laundry wall elevation with the washer, shelf, dryer, wall cabinet, broom rail and pull-up bar, all dimensioned]({{ "/assets/garage/07-laundry-wall-elevation.png" | relative_url }})

*Laundry wall: distances from the house-door corner, mounting heights and the keep-clear space for the gym.*

![Storage wall elevation with the bag bracket, 3D printer, tool chest, pegboard, workbench and bins, all dimensioned]({{ "/assets/garage/08-storage-wall-elevation.png" | relative_url }})

*Storage wall: gym on the left, workshop in the middle and bins by the garage door, measured from the laundry corner.*

## Accuracy, limits and how to get more out of it

Expect items on the walls to sit within about ±15 cm. The corner fit is good to 2.5°, and at 3 to 4 m from the camera that is roughly 15 cm. The method has three blind spots:

- **Depth comes from the room size, not the video.** A single spin from one spot shows directions, not distances. The 7 × 5 m measurements are what turn directions into positions, so measure them carefully.
- **Free-standing items are approximate.** Anything that stands out from a wall, like a drying rack or bin, has its depth and exact footprint estimated. Shapes are simplified to boxes and cylinders.
- **Ceiling height is inferred.** The video suggested 2.5 m; a tape measure later found about 2.65 m. The plan keeps 2.5 m as a margin.

To get true 3D shapes, film a second pass while walking a slow loop around the room. Hold the phone at two heights and overlap each step generously. Feed those frames to photogrammetry software such as COLMAP, Meshroom or Apple's Object Capture. They need movement between shots to judge depth, which is exactly what a spin on the spot doesn't give them. Alternatively, an iPhone or iPad Pro with LiDAR can scan a room directly with Apple's RoomPlan apps. The spin method in this post is the quickest route when you only need a layout to plan with.

## The toolkit

| Stage | Tool | What it produced |
| --- | --- | --- |
| Capture | Phone camera, tape measure | 20.5 s spin video; room is 7 × 5 m |
| Frames | ffmpeg | 205 small frames for tracking, 14 large ones for the inventory |
| Heading | Python with OpenCV (ORB features, RANSAC) | Camera heading for every frame; 12.3 px per degree |
| Room fit | Python with SciPy least squares | Standing point (2.44 m, 3.54 m); corner error within 2.5° |
| Placement | Ray-to-wall intersection | Wall position of 28 items and fixtures |
| Model | three.js in one HTML page | Interactive 3D planner with plan and eye-level views |
| Layout | The planner's clash rules: locked items, working spaces, door and DB zones | Five-zone plan with the X1 parked and zero clashes; 22.6 m² floor free |
| Drawings | Python with Matplotlib | Top-down zone plan and two dimensioned wall elevations |

Everything except the phone is free and open source.

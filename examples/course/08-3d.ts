// Lesson 8: going 3D. Set a perspective camera, draw a surface, move the camera.
import {
  defscene, play, wait, create, transform, write, setBackground, setCamera, moveCamera, orbitCamera,
  axes, surface, sphere, title, deg,
} from "tsanim";

defscene("lesson-8-3d",
  setBackground("#05070d"),
  setCamera({ phi: deg(65), theta: deg(-60), projection: "persp" }),
  play(write("title", title("Going 3D"))),                         // titles stay put while the camera moves
  play(create("ax", axes({ x: [-3, 3], y: [-3, 3], z: [-2, 2] }))),
  play({ runTime: 2 }, create("s", surface((u, v) => [u, v, Math.sin(u) * Math.cos(v)], { u: [-3, 3], v: [-3, 3], color: "teal" }))),
  play({ runTime: 4, rate: "linear" }, orbitCamera(deg(120))),
  play({ runTime: 2 }, transform("s", sphere({ radius: 2, texture: { checker: ["#1d4ed8", "#fbbf24"], n: [16, 8] } }))),
  play({ runTime: 2 }, moveCamera({ phi: deg(35), zoom: 1.2 })),
  wait(1));

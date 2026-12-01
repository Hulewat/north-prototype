// North Mobile: North built for a phone, not the desktop squeezed onto one — and built from Seth's Figma phone frames
// (pcIzcCZq3M7d94DmGATwaL, Page 2), nothing else. The chat is the app: it opens on the chat home ("What should we work on?",
// the stack, the Reply bar) and asking turns it into the thread with the phone cards (mchat.jsx).
// The earlier North Mobile (title picker, places, pill ask bar, drawer, pop-up decision sheets) is gone; it wasn't the design.
// The menu button has no designed destination yet, so for now it brings you back to the chat home.
// On a desktop it shows inside a phone (#phone, a 393 × 852 screen like the Figma frames); on a phone it's full screen.
import React, { useState } from "react";
import { MChat } from "./mchat.jsx";

export function MobileApp({ framed }) {
  const [n, setN] = useState(0); // a new chat home remounts the chat
  return (
    <div className={`mx${framed ? " is-framed" : ""}`}>
      <MChat key={n} framed={framed} onMenu={() => setN((v) => v + 1)} />
      {framed && <i className="mx-home" aria-hidden="true" />}
    </div>
  );
}

export function PhoneStage() {
  return (<div className="mx-stage"><div className="mx-phone"><MobileApp framed /></div>
    <p className="mx-stage-note">North Mobile · tap through it. <a href="#">Back to desktop</a></p></div>);
}

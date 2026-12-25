import assert from "node:assert/strict";
import test from "node:test";
import { getRoomPhotos } from "../lib/room-photos.ts";

test("Room 1 shows its cover first and includes extra photos beyond c even with gaps", () => {
  const images = {
    "../app/room-photos/room-1z.webp": "garden",
    "../app/room-photos/room-1.webp": "cover",
    "../app/room-photos/room-1a.webp": "bed",
    "../app/room-photos/room-1b.webp": "bath",
    "../app/room-photos/room-1d.webp": "terrace",
  };

  assert.deepEqual(getRoomPhotos(images, 1), ["cover", "bed", "bath", "terrace", "garden"]);
});

test("Room 2 accepts any single suffix character and excludes longer suffixes and other rooms", () => {
  const images = {
    "../app/room-photos/room-2.webp": "cover",
    "../app/room-photos/room-2!.webp": "balcony",
    "../app/room-photos/room-27.webp": "desk",
    "../app/room-photos/room-2aa.webp": "draft",
    "../app/room-photos/room-3a.webp": "another room",
  };

  assert.deepEqual(getRoomPhotos(images, 2), ["cover", "balcony", "desk"]);
});

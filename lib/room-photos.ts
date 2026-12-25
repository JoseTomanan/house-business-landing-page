export function getRoomPhotos<T>(images: Record<string, T>, roomNumber: number) {
  const cover = `../app/room-photos/room-${roomNumber}.webp`;
  const extraPhoto = new RegExp(`/room-${roomNumber}[^/]\\.webp$`, "u");
  const extras = Object.keys(images)
    .filter((path) => extraPhoto.test(path))
    .sort()
    .map((path) => images[path]);

  return cover in images ? [images[cover], ...extras] : extras;
}

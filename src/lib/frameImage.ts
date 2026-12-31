// The frame artwork is thousands of shapes. Drawing it once into a bitmap keeps
// it out of the page, so taps, tooltips and the player do not have to repaint it.
import { pageFrameSvg, FRAME_BLEED } from "./pageFrame";

const ready = new Map<string, string>();
const pending = new Map<string, Promise<string>>();

const keyFor = (w: number, h: number, ornate: boolean) => `${w}x${h}${ornate ? "o" : ""}`;

/** The image for this size if it has been drawn already. */
export const peekFrameImage = (w: number, h: number, ornate: boolean) => ready.get(keyFor(w, h, ornate));

export function getFrameImage(w: number, h: number, ornate: boolean): Promise<string> {
  const key = keyFor(w, h, ornate);
  let job = pending.get(key);
  if (!job) {
    job = draw(w, h, ornate).then((url) => {
      ready.set(key, url);
      return url;
    });
    job.catch(() => pending.delete(key));
    pending.set(key, job);
  }
  return job;
}

async function draw(w: number, h: number, ornate: boolean): Promise<string> {
  const scale = Math.min(window.devicePixelRatio || 1, 3);
  const source = new Image();
  source.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pageFrameSvg(w, h, ornate, scale))}`;
  await source.decode();
  const canvas = document.createElement("canvas");
  canvas.width = source.naturalWidth;
  canvas.height = source.naturalHeight;
  canvas.getContext("2d")!.drawImage(source, 0, 0);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
  if (!blob) throw new Error(`Could not draw the ${w + 2 * FRAME_BLEED}px frame`);
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.src = url;
  await image.decode();
  return url;
}

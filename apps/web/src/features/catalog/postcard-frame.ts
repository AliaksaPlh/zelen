// Printed cards carry a white margin in the file. Clip it in the frame.
export function clipsPrintedMargin(src: string | undefined): boolean {
  return src?.includes('/catalog/otkrytka-') ?? false;
}

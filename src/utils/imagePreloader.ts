export const preloadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
};

export const preloadImages = async (
  urls: string[],
  onProgress?: (loaded: number, total: number) => void
): Promise<HTMLImageElement[]> => {
  const total = urls.length;
  let loaded = 0;

  const promises = urls.map(async (url) => {
    const img = await preloadImage(url);
    loaded++;
    onProgress?.(loaded, total);
    return img;
  });

  return Promise.all(promises);
};

export const preloadImagesProgressive = async (
  urls: string[],
  onProgress?: (loaded: number, total: number) => void
): Promise<void> => {
  // Load critical frames first (0°, 90°, 180°, 270°)
  const totalFrames = urls.length;
  const criticalIndices = [
    0,
    Math.floor(totalFrames / 4),
    Math.floor(totalFrames / 2),
    Math.floor((totalFrames * 3) / 4),
  ].filter((i) => i < totalFrames);

  // Load critical frames
  await Promise.all(
    criticalIndices.map((i) => preloadImage(urls[i]))
  );

  // Then load all remaining frames
  let loaded = criticalIndices.length;
  const remainingUrls = urls.filter((_, i) => !criticalIndices.includes(i));

  for (const url of remainingUrls) {
    await preloadImage(url);
    loaded++;
    onProgress?.(loaded, urls.length);
  }
};

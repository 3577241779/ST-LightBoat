/** 仅匹配浏览器已解析为像素的高成本项。未知单位与复合滤镜保持原样。 */
export function costlyShadow(value: string): boolean {
  const plain = value.replace(/(?:rgba?|hsla?|color|oklch|oklab)\([^()]*\)/gi, '');
  if (/[()]/.test(plain)) return false;
  return plain.split(',').some((layer) => {
    const lengths = layer.match(/-?[\d.]+px/g);
    return !!lengths?.[2] && Number.parseFloat(lengths[2]) >= 12;
  });
}
export function costlyBlur(value: string): boolean {
  const px = /^blur\(([\d.]+)px\)$/.exec(value)?.[1];
  return !!px && Number(px) >= 4;
}

/**
 * main.js
 */

/**
 * Uses `canvas.measureText` to compute and return the width of
 * the given `text` of given font in pixels.
 *
 * @param {String} text
 * The text to be rendered.
 *
 * @param {String} font
 * The CSS font descriptor that `text` is to be rendered
 * with (e.g. `bold 14px verdana`).
 *
 * @return {number} Text width
 *
 * @see https://stackoverflow.com/questions/118241/calculate-text-width-with-javascript/21015393#21015393
 */
export const getTextWidth = (text, font) => {
  // Re-use canvas object for better performance
  const canvas =
    getTextWidth.canvas ||
    (getTextWidth.canvas = document.createElement('canvas'));

  const context = canvas.getContext('2d');
  context.font = font;
  const metrics = context.measureText(text);

  return metrics.width;
};

/**
 * Calculates the average character width of a particular font style.
 *
 * @param {String} font
 * The CSS font descriptor that a character is to be rendered
 * with (e.g. `bold 14px verdana`).
 *
 * @return {number} Average font style character width
 */
const getFontTextWidthAverage = (font) => {
  // Test characters
  const chars =
    '1234567890abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .,\'()?!"';

  let totalWidth = 0;
  let count = 0;
  for (const char of chars) {
    totalWidth += getTextWidth(char, font);
    count++;
  }

  return totalWidth / count;
};

const getStyle = (element, prop) =>
  window.getComputedStyle(element, null).getPropertyValue(prop);

const getFontDescriptors = (element = document.body) => {
  const fontWeight = getStyle(element, 'font-weight') || 'normal';
  const fontSize = getStyle(element, 'font-size') || '16px';
  const fontFamily = getStyle(element, 'font-family') || 'Times New Roman';

  return `${fontWeight} ${fontSize} ${fontFamily}`;
};

const MIN_FONT_SIZE = 5;
const TARGET_LINES = 68;
const TARGET_WIDTH_DIVISOR = 70;
let cachedBaseFontSize = null;

const getBaseFontSize = (element) => {
  if (cachedBaseFontSize !== null) {
    return cachedBaseFontSize;
  }

  const parsed = parseFloat(getStyle(element, 'font-size'));
  cachedBaseFontSize = Number.isFinite(parsed) ? parsed : 12;
  return cachedBaseFontSize;
};

/**
 * Scales the portrait font size down on smaller screens so enough lines
 * and characters render for the portrait image to stay clearly visible.
 *
 * @param {Object|null} dimensions
 * Optional `{ width, height }` override for rotated layouts.
 *
 * @return {number} Applied font size in pixels
 */
export const applyResponsiveFontSize = (dimensions = null) => {
  const textPortrait = document.getElementById('text');
  if (!textPortrait) return 12;

  const baseSize = getBaseFontSize(textPortrait);
  const width = dimensions?.width ?? window.innerWidth;
  const height = dimensions?.height ?? window.innerHeight;

  const targetSize = Math.min(
    baseSize,
    height / TARGET_LINES,
    width / TARGET_WIDTH_DIVISOR
  );
  const stepped = Math.round(targetSize * 2) / 2;
  const fontSize = Math.max(MIN_FONT_SIZE, Math.min(baseSize, stepped));

  textPortrait.style.fontSize = `${fontSize}px`;
  textPortrait.style.lineHeight = `${fontSize}px`;

  return fontSize;
};

/**
 * Determines the maximum number of characters that can be used to
 * effectively cover the entire device width and height.
 *
 * @param {number} percent
 * An integer `1-100` representing the percentage of the screen
 * it should cover. Defaults to `100`.
 *
 * @param {Object|null} dimensions
 * Optional `{ width, height }` override for rotated layouts.
 *
 * @return {number} Max characters allowed per device dimensions
 */
export const computeMaxChar = (percent = 100, dimensions = null) => {
  if (percent < 1 || percent > 100) {
    throw new Error('Invalid fill percentage!');
  }

  const textPortrait = document.getElementById('text');
  const fontSize = parseFloat(getStyle(textPortrait, 'font-size')) || 12;

  const width = dimensions?.width ?? window.innerWidth;
  const height = dimensions?.height ?? window.innerHeight;

  const maxLineY = Math.ceil((height / fontSize) * (percent / 100));
  const avgCharWidth = getFontTextWidthAverage(
    getFontDescriptors(textPortrait)
  );
  const effectiveCharWidth = Math.max(1, avgCharWidth * 0.85);
  const maxCharX = Math.floor(width / effectiveCharWidth);

  return Math.ceil(maxCharX * maxLineY);
};

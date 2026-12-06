/**
 * index.js
 */

import * as data from './config.json';
import { applyResponsiveFontSize, computeMaxChar } from './js/main';
import { initOrientationFlow } from './js/orientation';

const textCount = data.text.length;
const textPortrait = document.getElementById('text');

const title = document.createElement('title');
title.textContent = `${data.name} | CSS Text Portrait`;

document.head.appendChild(title);

const setText = (dimensions = null) => {
  applyResponsiveFontSize(dimensions);
  const maxChar = computeMaxChar(100, dimensions);

  // apply correct repeat count to text
  textPortrait.textContent = `${data.text} `
    .repeat(Math.ceil(maxChar / textCount))
    .substring(0, maxChar + 1);
};

const orientationController = initOrientationFlow({
  onLayoutChange: setText,
});

window.addEventListener('load', () => {
  orientationController.refreshLayout();
});

if (document.fonts?.ready) {
  document.fonts.ready.then(() => {
    orientationController.refreshLayout();
  });
}

// dynamically set text on resize/zoom to ensure
// the entire viewport is covered with text
window.addEventListener('resize', () => {
  orientationController.refreshLayout();
});

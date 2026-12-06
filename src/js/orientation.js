/**
 * orientation.js
 * Handles mobile, tablet, and iPad landscape prompt and smooth screen
 * rotation transitions.
 */

const PROMPT_EXIT_MS = 380;

const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

const nextFrames = (callback) => {
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(callback);
  });
};

/**
 * Detects whether the current device is a mobile phone, tablet, or iPad.
 * Includes iPadOS 13+ desktop-mode Safari detection via maxTouchPoints.
 *
 * @return {boolean}
 */
export const isMobileOrTabletDevice = () => {
  const ua = navigator.userAgent || '';
  const isMobileUA =
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    /Tablet|PlayBook|Silk/i.test(ua);
  const isModernIPad = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  const isUADataMobile = Boolean(navigator.userAgentData?.mobile);
  const hasCoarsePointer = Boolean(
    window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches &&
      navigator.maxTouchPoints > 0
  );

  return isMobileUA || isModernIPad || isUADataMobile || hasCoarsePointer;
};

/**
 * Checks if the viewport is currently in portrait orientation.
 *
 * @return {boolean}
 */
export const isPortraitViewport = () => window.innerHeight > window.innerWidth;

/**
 * Computes effective width and height for the portrait text container.
 *
 * @param {boolean} isRotatedLandscape
 * @return {{ width: number, height: number }}
 */
export const getPortraitDimensions = (isRotatedLandscape) => {
  if (isRotatedLandscape) {
    return {
      width: window.innerHeight,
      height: window.innerWidth,
    };
  }

  return {
    width: window.innerWidth,
    height: window.innerHeight,
  };
};

const tryNativeLandscapeLock = async () => {
  const orientation = window.screen?.orientation;
  if (!orientation || typeof orientation.lock !== 'function') {
    return false;
  }

  try {
    const root = document.documentElement;
    if (
      !document.fullscreenElement &&
      typeof root.requestFullscreen === 'function'
    ) {
      await root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
    }

    await orientation.lock('landscape');
    await wait(120);
    return !isPortraitViewport();
  } catch {
    return false;
  }
};

/**
 * Initializes the landscape prompt and rotation transition controller.
 *
 * @param {Object} options
 * @param {Function} options.onLayoutChange
 * Callback invoked with `{ width, height }` when layout updates.
 * @return {{ refreshLayout: () => void }}
 */
export const initOrientationFlow = ({ onLayoutChange }) => {
  const portraitStage = document.getElementById('portrait-stage');
  const promptEl = document.getElementById('orientation-prompt');
  const rotateBtn = document.getElementById('rotate-screen-btn');
  const exitRotateBtn = document.getElementById('exit-rotate-btn');

  if (!portraitStage || !promptEl || !rotateBtn || !exitRotateBtn) {
    onLayoutChange(getPortraitDimensions(false));
    return {
      refreshLayout: () => onLayoutChange(getPortraitDimensions(false)),
    };
  }

  let isRotatedLandscape = false;
  let isTransitioning = false;

  const showExitRotateButton = () => {
    exitRotateBtn.hidden = false;
    nextFrames(() => {
      exitRotateBtn.classList.add('is-visible');
    });
  };

  const hideExitRotateButton = () => {
    exitRotateBtn.classList.remove('is-visible');
    window.setTimeout(() => {
      if (!isRotatedLandscape) {
        exitRotateBtn.hidden = true;
      }
    }, 350);
  };

  const showPrompt = () => {
    portraitStage.classList.add('is-awaiting');
    promptEl.classList.remove('is-exiting', 'is-exiting-rotate');
    promptEl.hidden = false;

    nextFrames(() => {
      promptEl.classList.add('is-visible');
    });
  };

  const hidePrompt = async (mode = 'default') => {
    if (promptEl.hidden) return;

    promptEl.classList.remove('is-visible');
    promptEl.classList.add(
      mode === 'rotate' ? 'is-exiting-rotate' : 'is-exiting'
    );

    await wait(PROMPT_EXIT_MS);
    promptEl.hidden = true;
    promptEl.classList.remove('is-exiting', 'is-exiting-rotate');
  };

  const revealNativePortrait = () => {
    isRotatedLandscape = false;
    hideExitRotateButton();

    portraitStage.classList.remove(
      'is-awaiting',
      'is-rotated',
      'is-rotate-pre'
    );
    portraitStage.classList.add('is-revealing-pre');
    onLayoutChange(getPortraitDimensions(false));

    nextFrames(() => {
      portraitStage.classList.remove('is-revealing-pre');
    });
  };

  const enterRotatedLandscape = () => {
    isRotatedLandscape = true;
    portraitStage.classList.remove('is-awaiting', 'is-revealing-pre');
    portraitStage.classList.add('is-rotated', 'is-rotate-pre');
    onLayoutChange(getPortraitDimensions(true));

    nextFrames(() => {
      portraitStage.classList.remove('is-rotate-pre');
      showExitRotateButton();
    });
  };

  const handleRotateClick = async () => {
    if (isTransitioning) return;
    isTransitioning = true;
    rotateBtn.disabled = true;

    const nativeLockPromise = tryNativeLandscapeLock();
    const exitAnimPromise = hidePrompt('rotate');

    const [nativeSucceeded] = await Promise.all([
      nativeLockPromise,
      exitAnimPromise,
    ]);

    if (nativeSucceeded && !isPortraitViewport()) {
      revealNativePortrait();
    } else {
      enterRotatedLandscape();
    }

    rotateBtn.disabled = false;
    isTransitioning = false;
  };

  const handleExitRotateClick = async () => {
    if (isTransitioning) return;
    isTransitioning = true;

    if (
      document.fullscreenElement &&
      typeof document.exitFullscreen === 'function'
    ) {
      await document.exitFullscreen().catch(() => {});
    }

    isRotatedLandscape = false;
    hideExitRotateButton();

    portraitStage.classList.add('is-awaiting');
    await wait(320);

    portraitStage.classList.remove('is-rotated', 'is-rotate-pre');
    onLayoutChange(getPortraitDimensions(false));

    if (isMobileOrTabletDevice() && isPortraitViewport()) {
      showPrompt();
    } else {
      portraitStage.classList.remove('is-awaiting');
    }

    isTransitioning = false;
  };

  const syncState = async () => {
    if (isTransitioning) return;

    if (!isMobileOrTabletDevice()) {
      isRotatedLandscape = false;
      hideExitRotateButton();
      portraitStage.classList.remove(
        'is-awaiting',
        'is-rotated',
        'is-rotate-pre'
      );
      if (!promptEl.hidden) {
        await hidePrompt('default');
      }
      onLayoutChange(getPortraitDimensions(false));
      return;
    }

    if (!isPortraitViewport()) {
      if (!promptEl.hidden) {
        isTransitioning = true;
        await hidePrompt('rotate');
        revealNativePortrait();
        isTransitioning = false;
        return;
      }

      if (isRotatedLandscape) {
        revealNativePortrait();
        return;
      }

      portraitStage.classList.remove('is-awaiting');
      onLayoutChange(getPortraitDimensions(false));
      return;
    }

    if (isRotatedLandscape) {
      onLayoutChange(getPortraitDimensions(true));
      return;
    }

    if (promptEl.hidden) {
      onLayoutChange(getPortraitDimensions(false));
      showPrompt();
      return;
    }

    onLayoutChange(getPortraitDimensions(false));
  };

  rotateBtn.addEventListener('click', handleRotateClick);
  exitRotateBtn.addEventListener('click', handleExitRotateClick);
  window.addEventListener('orientationchange', () => {
    window.setTimeout(syncState, 120);
    window.setTimeout(syncState, 320);
  });
  window.screen?.orientation?.addEventListener?.('change', () => {
    window.setTimeout(syncState, 120);
  });

  syncState();

  return {
    refreshLayout: syncState,
  };
};

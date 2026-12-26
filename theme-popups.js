// Kaynak: https://github.com/WyzrdX/udemy-theme-control (MIT) - lisans: LICENSE-udemy-theme-control.txt
(function (control) {
  // Selectors and constants
  function getRelevantPopupContentSelector() {
    return [
      '[class*="user-profile-dropdown-module--user-section--"]',
      '[class*="_profile-dropdown-header_"]',
      '[class*="compact-course-progress-card-module--course-info--"]',
      '[class*="compact-course-progress-card_"][class*="course-info_"]',
      '[class*="compact-program-progress-card_"][class*="program-info_"]',
      '[class*="_my-learning-dropdown_"]',
    ].join(", ");
  }

  // Color parsing
  function parsePopupBackgroundRgb(backgroundColor) {
    const colorMatch = backgroundColor.match(/^rgba?\(([^)]+)\)$/);
    if (!colorMatch) {
      return null;
    }

    const colorChannels = colorMatch[1]
      .split(",")
      .map((channelValue) => Number.parseFloat(channelValue));
    if (colorChannels.length < 3 || colorChannels.slice(0, 3).some(Number.isNaN)) {
      return null;
    }

    const alphaChannel = colorChannels.length === 4 ? colorChannels[3] : 1;
    // Skip transparent layers so the visible surface underneath determines the marker.
    if (alphaChannel <= 0.05) {
      return null;
    }

    return colorChannels.slice(0, 3);
  }

  // Surface detection
  function findPopupSurfaceRgb(popupRoot, popupContent) {
    const surfaceCandidates = [];
    const addSurfaceCandidate = (surfaceCandidate) => {
      if (surfaceCandidate && !surfaceCandidates.includes(surfaceCandidate)) {
        surfaceCandidates.push(surfaceCandidate);
      }
    };

    addSurfaceCandidate(
      popupRoot.matches('[class*="popover-module--inner--"]') ? popupRoot : null,
    );
    addSurfaceCandidate(popupRoot.querySelector('[class*="popover-module--inner--"]'));
    addSurfaceCandidate(popupRoot.matches('[data-testid="header-menu"]') ? popupRoot : null);
    addSurfaceCandidate(popupRoot.querySelector('[data-testid="header-menu"]'));
    addSurfaceCandidate(popupRoot.matches('[data-testid="popup"]') ? popupRoot : null);

    let currentElement = popupContent;
    while (currentElement) {
      addSurfaceCandidate(currentElement);
      if (currentElement === popupRoot) {
        break;
      }
      currentElement = currentElement.parentElement;
    }

    for (const surfaceCandidate of surfaceCandidates) {
      const backgroundRgb = parsePopupBackgroundRgb(
        window.getComputedStyle(surfaceCandidate).backgroundColor,
      );
      if (backgroundRgb) {
        return backgroundRgb;
      }
    }

    return null;
  }

  // Popup classification
  function classifyRelevantPopup(popupRoot) {
    if (!popupRoot.isConnected) {
      return;
    }

    const popupContent = popupRoot.matches(getRelevantPopupContentSelector())
      ? popupRoot
      : popupRoot.querySelector(getRelevantPopupContentSelector());
    if (!popupContent) {
      return;
    }

    const backgroundRgb = findPopupSurfaceRgb(popupRoot, popupContent);
    if (!backgroundRgb) {
      return;
    }

    const luminance =
      (0.2126 * backgroundRgb[0] +
        0.7152 * backgroundRgb[1] +
        0.0722 * backgroundRgb[2]) /
      255;
    const classToAdd = luminance > 0.5 ? "ud-theme-light-popup" : "ud-theme-dark-popup";
    const classToRemove = luminance > 0.5 ? "ud-theme-dark-popup" : "ud-theme-light-popup";

    // Keeping one explicit marker lets CSS handle both light and dark popup variants.
    if (
      !popupRoot.classList.contains(classToAdd) ||
      popupRoot.classList.contains(classToRemove)
    ) {
      popupRoot.classList.remove(classToRemove);
      popupRoot.classList.add(classToAdd);
    }
  }

  // Classification queue
  function queuePopupClassification(popupRoot) {
    if (!(popupRoot instanceof Element)) {
      return;
    }

    if (!window.__udemyThemeQueuedPopupRoots) {
      window.__udemyThemeQueuedPopupRoots = new Set();
    }
    window.__udemyThemeQueuedPopupRoots.add(popupRoot);

    if (window.__udemyThemePopupClassificationFrame) {
      return;
    }

    // Two frames let Udemy finish populating and painting a newly created popup.
    window.__udemyThemePopupClassificationFrame = requestAnimationFrame(() => {
      window.__udemyThemePopupClassificationFrame = requestAnimationFrame(() => {
        window.__udemyThemePopupClassificationFrame = null;
        const queuedPopupRoots = [...window.__udemyThemeQueuedPopupRoots];
        window.__udemyThemeQueuedPopupRoots.clear();
        queuedPopupRoots.forEach(classifyRelevantPopup);
      });
    });
  }

  // Mutation processing
  function collectAffectedPopupRoots(addedNode, affectedPopupRoots) {
    if (!(addedNode instanceof Element)) {
      return;
    }

    if (addedNode.matches('[data-testid="popup"]')) {
      affectedPopupRoots.add(addedNode);
    }

    const containingPopup = addedNode.closest('[data-testid="popup"]');
    if (containingPopup) {
      affectedPopupRoots.add(containingPopup);
    }

    addedNode
      .querySelectorAll('[data-testid="popup"]')
      .forEach((popupRoot) => affectedPopupRoots.add(popupRoot));
  }

  // Observer lifecycle
  function startPopupObserver() {
    if (window.__udemyThemePopupObserver) {
      window.__udemyThemePopupObserver.disconnect();
    }

    document
      .querySelectorAll('[data-testid="popup"]')
      .forEach(queuePopupClassification);

    const popupObserver = new MutationObserver((mutationRecords) => {
      const affectedPopupRoots = new Set();
      for (const mutationRecord of mutationRecords) {
        // Content inserted inside an open popup can reveal its final painted surface.
        if (mutationRecord.target instanceof Element) {
          const containingPopup = mutationRecord.target.closest('[data-testid="popup"]');
          if (containingPopup) {
            affectedPopupRoots.add(containingPopup);
          }
        }

        mutationRecord.addedNodes.forEach((addedNode) =>
          collectAffectedPopupRoots(addedNode, affectedPopupRoots),
        );
      }

      affectedPopupRoots.forEach(queuePopupClassification);
    });

    popupObserver.observe(document.body, { childList: true, subtree: true });
    window.__udemyThemePopupObserver = popupObserver;
  }

  function stopPopupObserver() {
    if (window.__udemyThemePopupObserver) {
      window.__udemyThemePopupObserver.disconnect();
      delete window.__udemyThemePopupObserver;
    }

    if (window.__udemyThemePopupClassificationFrame) {
      cancelAnimationFrame(window.__udemyThemePopupClassificationFrame);
      delete window.__udemyThemePopupClassificationFrame;
    }
    delete window.__udemyThemeQueuedPopupRoots;

    document
      .querySelectorAll(".ud-theme-light-popup, .ud-theme-dark-popup")
      .forEach((popup) => popup.classList.remove("ud-theme-light-popup", "ud-theme-dark-popup"));
  }

  // Namespace export
  control.popupSurfaces = Object.freeze({
    start: startPopupObserver,
    stop: stopPopupObserver,
  });
})(globalThis.UdemyThemeControl ||= {});

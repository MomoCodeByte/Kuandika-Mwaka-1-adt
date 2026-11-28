(function () {
  "use strict";

  var VIDEO_SELECTOR = 'video[src*="/video/"]';
  var DESKTOP_QUERY = "(min-width: 1024px)";
  var enhancedHandles = new WeakSet();
  var scheduled = false;
  var currentPlayer = null;

  function layoutMode() {
    return window.matchMedia(DESKTOP_QUERY).matches ? "side" : "stacked";
  }

  function blockDrag(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  function clearDock() {
    document.body.removeAttribute("data-sign-language-dock");
    currentPlayer = null;
  }

  function enhanceHandle(handle, player) {
    if (enhancedHandles.has(handle) || !player || !player.querySelector("video")) return;
    enhancedHandles.add(handle);
    handle.setAttribute("data-sign-language-drag-handle", "");
    handle.setAttribute("aria-disabled", "true");
    handle.setAttribute("aria-label", "Sign language video docked outside the learning content");
    handle.setAttribute("tabindex", "-1");
    player.setAttribute("data-sign-language-player", "");
    ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach(function (type) {
      handle.addEventListener(type, blockDrag, true);
    });
  }

  function dockPlayer(player) {
    currentPlayer = player;
    player.setAttribute("data-sign-language-player", "");
    var mode = layoutMode();
    player.setAttribute("data-sign-language-layout", mode);
    document.body.setAttribute("data-sign-language-dock", mode);

    var handle = Array.prototype.find.call(player.children, function (child) {
      return child.getAttribute && child.getAttribute("role") === "button";
    });
    if (handle) enhanceHandle(handle, player);
  }

  function install() {
    scheduled = false;
    var foundPlayer = false;
    Array.prototype.some.call(document.querySelectorAll(VIDEO_SELECTOR), function (video) {
      var candidate = video.parentElement;
      if (!candidate) return false;
      var isRuntimePlayer = candidate.hasAttribute("data-sign-language-player") ||
        window.getComputedStyle(candidate).position === "fixed";
      if (!isRuntimePlayer) return false;
      foundPlayer = true;
      dockPlayer(candidate);
      return true;
    });

    if (!foundPlayer && (!currentPlayer || !currentPlayer.isConnected)) clearDock();
  }

  function scheduleInstall() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(install);
  }

  new MutationObserver(scheduleInstall).observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener("resize", scheduleInstall);
  window.addEventListener("orientationchange", scheduleInstall);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", scheduleInstall);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleInstall, { once: true });
  } else {
    scheduleInstall();
  }
})();

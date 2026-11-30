// Trailer pop-up. A button with data-video="/path.mp4" plays that file;
// data-youtube="VIDEO_ID" plays a YouTube video. The player is removed on
// close, so nothing keeps playing or loads before someone asks for it.
(function () {
  var dlg = document.createElement("dialog");
  dlg.className = "trailer";
  dlg.style.cssText = "padding:0;border:0;background:transparent;overflow:visible";
  dlg.innerHTML = '<button class="trailer-close" type="button" aria-label="Close">&times;</button><div class="trailer-box"></div>';
  document.body.appendChild(dlg);
  var box = dlg.querySelector(".trailer-box");

  function open(btn) {
    box.innerHTML = "";
    box.className = "trailer-box";
    if (btn.dataset.youtube) {
      box.classList.add("wide");
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(btn.dataset.youtube) + "?autoplay=1&rel=0";
      f.title = btn.getAttribute("aria-label") || "Trailer";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      box.appendChild(f);
    } else {
      if ("tall" in btn.dataset) box.classList.add("tall");
      var v = document.createElement("video");
      v.src = btn.dataset.video;
      if (btn.dataset.poster) v.poster = btn.dataset.poster;
      // Fit the screen even if an old copy of site.css is cached.
      v.style.cssText = "display:block;max-width:92vw;max-height:84vh;width:auto;height:auto;margin:auto;background:#000";
      v.controls = true;
      v.autoplay = true;
      v.playsInline = true;
      box.appendChild(v);
    }
    dlg.showModal();
  }

  function close() { dlg.close(); }

  // The close event arrives a moment later, so check the dialog wasn't reopened.
  dlg.addEventListener("close", function () { if (!dlg.open) box.innerHTML = ""; });
  dlg.querySelector(".trailer-close").addEventListener("click", close);
  // Clicking the dark area around the player closes it.
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });

  document.querySelectorAll("[data-video], [data-youtube]").forEach(function (btn) {
    btn.addEventListener("click", function (e) { e.preventDefault(); open(btn); });
  });
})();

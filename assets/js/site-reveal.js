(function () {
  function inView(entry) {
    return entry.isIntersecting || entry.intersectionRatio > 0;
  }

  function revealSections() {
    if (!window.IntersectionObserver || !window.matchMedia ||
        !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;

    /* Leave already-painted text alone. Only animate later arrivals. */
    var initial = true;
    var observer = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var entry = entries[i];
        if (!inView(entry)) continue;
        observer.unobserve(entry.target);
        if (!initial) entry.target.classList.add("visible");
      }
      initial = false;
    }, { rootMargin: "0px 0px 24px 0px" });

    var sections = document.querySelectorAll(".fade-in");
    for (var i = 0; i < sections.length; i++) observer.observe(sections[i]);
  }

  try {
    revealSections();
  } catch (error) {
    /* Text remains visible even if the WebView cannot start the observer. */
  }

  function deferImage(template) {
    var content = template.content;
    if (!content) {
      while (template.firstChild) template.parentNode.insertBefore(template.firstChild, template);
      template.parentNode.removeChild(template);
      return;
    }
    var photo = content.querySelector && content.querySelector("img");
    var slot = template;
    var watch;

    function showImage() {
      if (!slot.parentNode) return;
      if (photo) photo.setAttribute("loading", "eager");
      slot.parentNode.replaceChild(content, slot);
      window.removeEventListener("beforeprint", showImage);
      if (watch) watch.disconnect();
    }

    if (!photo || !window.IntersectionObserver) return showImage();

    /* Reserve the original dimensions and insert the entire picture on demand. */
    var spacer = document.createElement("img");
    spacer.className = photo.className;
    spacer.alt = "";
    spacer.width = photo.width;
    spacer.height = photo.height;
    template.parentNode.replaceChild(spacer, template);
    slot = spacer;
    try {
      watch = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (inView(entries[i])) return showImage();
        }
      }, { rootMargin: photo.className === "about-profile__photo" ? "64px" : "600px" });
      watch.observe(spacer);
      window.addEventListener("beforeprint", showImage);
    } catch (error) {
      showImage();
    }
  }

  var images = document.querySelectorAll("template[data-deferred-image]");
  for (var i = 0; i < images.length; i++) deferImage(images[i]);
})();

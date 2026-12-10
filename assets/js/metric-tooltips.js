(function () {
  var metric = document.querySelector(".site-hero__metric--hindex");
  if (!metric) return;
  var trigger = metric.querySelector(".site-hero__metric-help");

  function dismiss() {
    metric.removeAttribute("data-tooltip-open");
    metric.setAttribute("data-tooltip-dismissed", "");
  }

  function reset() {
    metric.removeAttribute("data-tooltip-dismissed");
  }

  metric.addEventListener("pointerenter", reset);
  metric.addEventListener("focusin", reset);
  metric.addEventListener("focusout", function (event) {
    if (!metric.contains(event.relatedTarget)) dismiss();
  });
  trigger.addEventListener("click", function () {
    if (metric.hasAttribute("data-tooltip-open")) {
      dismiss();
    } else {
      reset();
      metric.setAttribute("data-tooltip-open", "");
    }
  });
  document.addEventListener("pointerdown", function (event) {
    if (!metric.contains(event.target)) dismiss();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") dismiss();
  });
})();

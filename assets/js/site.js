(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var nodes = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (reduce || !("IntersectionObserver" in window) || !("animate" in Element.prototype)) {
    nodes.forEach(function (el) {
      el.classList.add("is-static");
    });
    return;
  }

  function maskKind(el) {
    if ("maskImage" in el.style) return "standard";
    if ("webkitMaskImage" in el.style) return "webkit";
    return "";
  }

  function maskName(kind, prop) {
    if (kind === "webkit") return "webkit" + prop.charAt(0).toUpperCase() + prop.slice(1);
    return prop;
  }

  function setMask(el, kind, prop, value) {
    el.style[maskName(kind, prop)] = value;
  }

  function show(el) {
    var kind = maskKind(el);
    el.style.opacity = "1";
    el.style.transform = "none";
    if (kind) setMask(el, kind, "maskImage", "none");
    el.classList.add("is-in");
  }

  function rewind(el, type) {
    var kind = maskKind(el);
    el.style.opacity = "0";
    if (type === "fade-up" || !kind) {
      el.style.transform = "translateY(1.5rem)";
      return;
    }
    setMask(el, kind, "maskRepeat", "no-repeat");
    setMask(el, kind, "maskComposite", "exclude");
    if (type === "wipe-right") {
      setMask(el, kind, "maskImage", "linear-gradient(90deg, black 100%, transparent 100%)");
      setMask(el, kind, "maskPosition", "0% 0%");
      setMask(el, kind, "maskSize", "0% 100%");
      return;
    }
    if (type === "wipe-reverse-diagonal") {
      setMask(el, kind, "maskImage", "linear-gradient(135deg, transparent 50%, black 50%)");
      setMask(el, kind, "maskPosition", "100% 100%");
    } else {
      setMask(el, kind, "maskImage", "linear-gradient(45deg, black 50%, transparent 50%)");
      setMask(el, kind, "maskPosition", "0% 100%");
    }
    setMask(el, kind, "maskSize", "0% 0%");
  }

  function play(el, type, speed) {
    el.classList.add("is-in");
    var duration = speed || 900;
    var kind = maskKind(el);
    if (type === "fade-up" || !kind) {
      el.animate(
        [
          { opacity: 0, transform: "translateY(1.5rem)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: duration, easing: "ease", fill: "forwards" }
      );
      return;
    }
    var fromSize = type === "wipe-right" ? "0% 100%" : "0% 0%";
    var toSize = type === "wipe-right" ? "110% 110%" : "220% 220%";
    var from = {};
    var to = {};
    from[maskName(kind, "maskSize")] = fromSize;
    to[maskName(kind, "maskSize")] = toSize;
    el.style.opacity = "1";
    try {
      var animation = el.animate([from, to], {
        duration: duration,
        easing: "ease",
        fill: "forwards",
      });
      animation.onfinish = function () {
        setMask(el, kind, "maskImage", "none");
      };
    } catch (error) {
      show(el);
    }
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        observer.unobserve(el);
        var type = el.getAttribute("data-reveal") || "fade-up";
        var delay = parseInt(el.getAttribute("data-delay") || "0", 10);
        var speed = parseInt(el.getAttribute("data-speed") || "0", 10) || (type.indexOf("wipe") === 0 ? 900 : 700);
        window.setTimeout(function () {
          play(el, type, speed);
        }, delay);
      });
    },
    { threshold: 0, rootMargin: "0px 0px -8% 0px" }
  );

  nodes.forEach(function (el) {
    var type = el.getAttribute("data-reveal") || "fade-up";
    if (el.getBoundingClientRect().height > window.innerHeight * 0.85) {
      el.classList.add("is-static");
      return;
    }
    rewind(el, type);
    observer.observe(el);
  });
})();

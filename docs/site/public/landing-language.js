(() => {
  const current = new URL(window.location.href);
  const chinese = current.searchParams.get("lang") === "zh-CN";
  const language = document.querySelector("[data-site-language]");

  if (chinese) {
    document.documentElement.lang = "zh-CN";
    language.setAttribute("aria-label", "切换到英文");
    language.dataset.tooltip = "切换到英文";
    language.hreflang = "en";
    for (const element of document.querySelectorAll("[data-zh]")) {
      element.textContent = element.dataset.zh;
    }
    for (const element of document.querySelectorAll("[data-zh-label]")) {
      element.setAttribute("aria-label", element.dataset.zhLabel);
    }
    for (const element of document.querySelectorAll("[data-zh-content]")) {
      element.setAttribute("content", element.dataset.zhContent);
    }
    for (const link of document.querySelectorAll("a[href^='./docs/']")) {
      const href = link.getAttribute("href");
      link.setAttribute("href", href.replace("./docs/", "./docs/zh/"));
    }
  }

  function setLanguageDestination() {
    if (chinese) current.searchParams.delete("lang");
    else current.searchParams.set("lang", "zh-CN");
    current.hash = window.location.hash;
    language.href = current.href;
  }

  setLanguageDestination();
  window.addEventListener("hashchange", setLanguageDestination);
})();

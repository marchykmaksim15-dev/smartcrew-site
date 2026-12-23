(() => {
  const header = `
    <header class="hub-header global-header" aria-label="Главная навигация Smart Crew">
      <a class="hub-brand" href="./" aria-label="Smart Crew">
        <img src="./assets/smartcrew-big.svg" alt="Smart Crew" />
      </a>

      <nav class="hub-nav hub-nav-mega" aria-label="Навигация по сайту">
        <div class="mega-products">
          <button class="mega-trigger" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="solutions-menu">
            <span>Решения</span>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
          </button>

          <div class="mega-products-panel" id="solutions-menu" aria-label="Решения Smart Crew" aria-hidden="true" inert>
            <div class="mega-product-list">
              <a class="mega-product is-direct" href="/inbox-ads">
                <span>Inbox Ads</span>
                <small>Реклама в личные сообщения Telegram и VK-ботов по географии, возрасту и интересам.</small>
              </a>
              <a class="mega-product is-outreach" href="/b2c-outreach">
                <span>B2C Outreach VK</span>
                <small>Формируем спрос внутри ВКонтакте и доводим аудиторию до заявки.</small>
              </a>
              <a class="mega-product is-game" href="/gamification">
                <span>Опросные механики</span>
                <small>Тесты, опросы, гивы и другие вовлекающие механики для прогрева под ключ.</small>
              </a>
              <a class="mega-product is-adaptive" href="./adaptive-funnel.html">
                <span>Adaptive Funnel</span>
                <small>Адаптивные системы лидогенерации: спецпроект, ИИ, трафик и аналитика.</small>
              </a>
              <a class="mega-mobile-contact" href="#contact">Контакты</a>
            </div>

            <div class="mega-preview-stage" aria-hidden="true">
              <div class="mega-preview mega-preview-default">
                <div class="mega-preview-main"><span>Smart Crew</span><strong>Выберите решение под задачу</strong></div>
                <div class="mega-preview-side"><i></i><i></i></div>
              </div>
              <div class="mega-preview mega-preview-direct">
                <div class="mega-preview-main">
                  <img class="mega-preview-image" src="./assets/direct-reach-people.webp" alt="" />
                  <span>Inbox Ads</span><strong>Сеть ботов и персональная доставка рекламы</strong>
                </div>
                <div class="mega-preview-side">
                  <i><img class="mega-preview-image" src="./assets/direct-reach-skins.webp" alt="" /></i>
                  <i><img class="mega-preview-image" src="./assets/direct-reach-bots.webp" alt="" /></i>
                </div>
              </div>
              <div class="mega-preview mega-preview-outreach">
                <div class="mega-preview-main mega-preview-outreach-main">
                  <img class="mega-preview-image" src="./assets/b2c-outreach-envelope.webp" alt="" />
                  <div class="mega-outreach-path">
                    <b><i></i>Интерес</b><b><i></i>Сообщение</b><b><i></i>Заявка</b>
                  </div>
                  <span>B2C Outreach</span><strong>Социальная механика, диалог и заявка</strong>
                </div>
              </div>
              <div class="mega-preview mega-preview-game">
                <div class="mega-preview-main mega-preview-game-stage">
                  <div class="mega-game-demo">
                    <div class="mega-game-progress"><span>Короткий опрос · 2 шага</span><i><b></b></i></div>
                    <div class="mega-game-scene is-first">
                      <small>Мини-исследование</small><strong>Что хотите понять о себе?</strong>
                      <div><b>Сильные стороны</b><b class="is-picked">Следующий шаг</b><b>Свой вектор</b></div>
                    </div>
                    <div class="mega-game-scene is-second">
                      <small>Еще один шаг</small><strong>Как удобнее получить результат?</strong>
                      <div><b>Быстро</b><b>С примерами</b><b class="is-picked">С рекомендациями</b></div>
                    </div>
                    <div class="mega-game-scene is-result">
                      <small>Персональный результат</small><strong>Ваш формат — мини-опрос с личным выводом</strong>
                      <em>Посмотреть результат →</em>
                    </div>
                  </div>
                  <span>Опросные механики</span><strong>Человек участвует в исследовании и приближается к продукту</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

        <a class="hub-home-link" href="./">Главная</a>
        <a class="hub-contact-link" href="#contact">Контакты</a>
      </nav>

      <a class="hub-cta" href="https://t.me/ilya_tseluiko" target="_blank" rel="noreferrer">Обсудить лидогенерацию</a>
    </header>`;

  const footer = `
    <footer class="site-footer shared-footer" id="contact" aria-label="Контакты Smart Crew">
      <div class="footer-inner">
        <div class="footer-brand">
          <a class="hub-brand footer-smartcrew-logo" href="./" aria-label="Smart Crew">
            <img src="./assets/smartcrew-big.svg" alt="Smart Crew" />
          </a>
          <p>Мы про <strong>уместный и понятный посыл для пользователя, аналитику и качественные лиды</strong></p>
        </div>
        <div class="footer-contact-card">
          <img class="footer-contact-photo" src="./assets/ilya-tseluiko.jpg" alt="Целуйко Илья" />
          <div>
            <span>Контакты</span>
            <strong>Целуйко Илья</strong>
            <a class="telegram-link" href="https://t.me/ilya_tseluiko" target="_blank" rel="noreferrer">
              <img src="./assets/telegram-logo.png" alt="" aria-hidden="true" />Telegram
            </a>
            <a href="mailto:ilya@screw.team">ilya@screw.team</a>
          </div>
        </div>
        <div class="footer-legal">
          <span>Юридическая информация</span>
          <p>Работаем по договору и закрывающим документам. Реквизиты предоставляются по запросу перед запуском проекта.</p>
        </div>
      </div>
    </footer>`;

  const currentHeader = document.querySelector(".hub-header, .site-header");
  if (currentHeader) currentHeader.outerHTML = header;

  const currentFooter = document.querySelector(".site-footer");
  if (currentFooter) {
    currentFooter.outerHTML = footer;
  } else {
    document.body.insertAdjacentHTML("beforeend", footer);
  }

  const products = document.querySelector(".mega-products");
  const trigger = products?.querySelector(".mega-trigger");
  const panel = products?.querySelector(".mega-products-panel");
  if (!products || !trigger || !panel) return;

  const normalizePage = (value) => (value || "index").split("/").pop().replace(/\.html$/, "");
  const currentPage = normalizePage(window.location.pathname.split("/").pop());
  products.querySelectorAll(".mega-product").forEach((link) => {
    const href = normalizePage(link.getAttribute("href")?.replace("./", ""));
    if (href === currentPage) {
      link.classList.add("is-current");
      link.setAttribute("aria-current", "page");
    }
  });

  const compactMenu = window.matchMedia("(max-width: 980px)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const setExpanded = (expanded) => {
    products.classList.toggle("is-open", expanded);
    trigger.setAttribute("aria-expanded", String(expanded));
    panel.setAttribute("aria-hidden", String(!expanded));
    panel.inert = !expanded;
    document.body.classList.toggle("mega-menu-open", expanded && compactMenu.matches);
  };

  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    setExpanded(!products.classList.contains("is-open"));
  });

  products.addEventListener("mouseenter", () => {
    if (finePointer.matches) setExpanded(true);
  });
  products.addEventListener("mouseleave", () => {
    if (finePointer.matches) setExpanded(false);
  });
  products.addEventListener("click", (event) => {
    if (event.target.closest("a")) setExpanded(false);
  });

  document.addEventListener("click", (event) => {
    if (!products.contains(event.target)) setExpanded(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !products.classList.contains("is-open")) return;
    setExpanded(false);
    trigger.focus();
  });

  compactMenu.addEventListener?.("change", () => setExpanded(false));
})();

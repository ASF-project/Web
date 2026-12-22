(() => {
  const storageKey = 'asf-activation-language';
  const picker = document.querySelector('.language');
  const buttons = picker.querySelectorAll('button');
  const plans = document.querySelectorAll('a[href^="activate.html?"]');
  const translations = [];

  // Keep the Arabic HTML as the default, including when storage is unavailable.
  for (const attr of ['', 'placeholder', 'aria-label']) {
    const source = attr ? 'data-en-' + attr : 'data-en';
    for (const node of document.querySelectorAll('[' + source + ']')) {
      const ar = attr ? node.getAttribute(attr) : node.textContent;
      translations.push({ node, attr, ar, en: node.getAttribute(source) });
    }
  }

  // The existing activation script writes English labels as the request progresses.
  // Only translate known messages. Pass through any custom server response unchanged.
  const messages = [
    ['Generate', 'إنشاء مفتاح التفعيل'],
    ['Generating…', 'جارٍ إنشاء المفتاح…'],
    ['Copy', 'نسخ'],
    ['Copied!', 'تم النسخ!'],
    ['Enter the user key.', 'أدخل مفتاح المستخدم.'],
    ['Server is offline. Try again later.', 'الخادم غير متاح حاليًا. حاول مرة أخرى لاحقًا.'],
    ['User key must be 32 characters (0-9, A-F).', 'يجب أن يتكوّن مفتاح المستخدم من 32 رمزًا من الأرقام 0 إلى 9 والحروف A إلى F.'],
    ['Activation key generated.', 'تم إنشاء مفتاح التفعيل.'],
    ["Can't reach the server.", 'تعذّر الاتصال بالخادم.'],
    ['Request failed', 'تعذّر إتمام الطلب.']
  ];
  const feedback = document.querySelectorAll('#generate, #copy, #msg');
  function translateFeedback() {
    for (const node of feedback) {
      const pair = messages.find(strings => strings.includes(node.textContent));
      if (!pair) continue;
      const label = pair[document.documentElement.lang === 'ar' ? 1 : 0];
      if (node.textContent !== label) node.textContent = label;
    }
  }
  const observer = new MutationObserver(translateFeedback);
  for (const node of feedback) observer.observe(node, { childList: true });

  function savedLanguage() {
    try {
      if (location.protocol !== 'file:') return localStorage.getItem(storageKey) || 'ar';
    } catch {}
    return new URLSearchParams(location.search).get('lang') || 'ar';
  }

  function display(lang) {
    const arabic = lang !== 'en';
    document.documentElement.lang = arabic ? 'ar' : 'en';
    document.documentElement.dir = arabic ? 'rtl' : 'ltr';
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.lang === document.documentElement.lang));
    }
    for (const { node, attr, ar, en } of translations) {
      const text = arabic ? ar : en;
      if (attr) node.setAttribute(attr, text);
      else node.textContent = text;
    }
    translateFeedback();
    // File previews and browsers that block storage can carry the selection in the link.
    const useQuery = location.protocol === 'file:' || savedLanguage() !== document.documentElement.lang;
    for (const link of plans) {
      const url = new URL(link.href);
      if (useQuery && !arabic) url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      link.search = url.search;
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      try { localStorage.setItem(storageKey, button.lang); } catch {}
      display(button.lang);
    });
  }

  display(savedLanguage());
  picker.hidden = false;
  window.addEventListener('pageshow', event => {
    if (event.persisted) display(savedLanguage());
  });
})();

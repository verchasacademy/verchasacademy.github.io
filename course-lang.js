/* Course pages opened from the Hindi site (?lang=hi) link back to the Hindi pages. */
(function () {
  if (new URLSearchParams(location.search).get('lang') !== 'hi') return;
  document.querySelectorAll('a[href]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (/^index\.html/.test(h)) a.setAttribute('href', h.replace('index.html', 'hindi.html'));
    else if (h === 'faq.html') a.setAttribute('href', 'faq-hindi.html');
    else if (/^[a-z-]+-information\.html$/.test(h)) a.setAttribute('href', h + '?lang=hi');
  });
})();

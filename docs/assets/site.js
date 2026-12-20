// One navigation definition; add future pages here only when they exist.
const pages = [['index.html', 'Home'], ['features.html', 'Features'], ['downloads.html', 'Download']];
const current = location.pathname.split('/').pop() || 'index.html';
const header = document.querySelector('[data-site-header]');
if (header) {
  header.innerHTML = `<div class="wrap header-inner"><a class="brand" href="./"><img src="assets/scrivus.svg" alt="" width="36" height="36">Scrivus</a><nav aria-label="Main navigation">${pages.map(([url, title]) => `<a href="${url}"${current === url ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav></div>`;
}
const footer = document.querySelector('[data-site-footer]');
if (footer) footer.innerHTML = `<div class="wrap"><span>Scrivus. A home for your stories.</span><span>Free and open source. <a href="https://github.com/ObsydianX/scrivus">Source on GitHub</a></span></div>`;

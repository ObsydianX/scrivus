// One navigation definition; add future pages here only when they exist.
const pages = [['index.html', 'Home'], ['features.html', 'Features'], ['downloads.html', 'Downloads']];
const current = location.pathname.split('/').pop() || 'index.html';
const header = document.querySelector('[data-site-header]');
if (header) {
  header.innerHTML = `<div class="wrap header-inner"><a class="brand" href="./"><img src="assets/scrivus.svg" alt="" width="41" height="41">Scrivus</a><nav aria-label="Main navigation">${pages.map(([url, title]) => `<a href="${url}"${current === url ? ' aria-current="page"' : ''}>${title}</a>`).join('')}<a class="repo-link" href="https://github.com/ObsydianX/scrivus">GitHub ↗</a></nav></div>`;
}
const footer = document.querySelector('[data-site-footer]');
if (footer) footer.innerHTML = `<div class="wrap"><span>Scrivus · A home for your stories.</span><span>Free & open source · <a href="https://github.com/ObsydianX/scrivus/blob/master/LICENSE.txt">MIT License</a> · <a href="https://github.com/ObsydianX/scrivus">Source on GitHub</a></span></div>`;

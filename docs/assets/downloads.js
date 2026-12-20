'use strict';
const RELEASES = 'https://github.com/ObsydianX/scrivus/releases';
function safeURL(value, base = RELEASES + '/') {
  try { const url = new URL(value, base); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
}
function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}
// Deliberately limited Markdown: no raw HTML, remote images or executable URLs.
// All release text enters the document through text nodes, never innerHTML.
function inline(parent, text) {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*|!?\[[^\]]+\]\([^\s)]+\))/g;
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    parent.append(document.createTextNode(text.slice(start, match.index)));
    const token = match[0];
    if (token.startsWith('`')) parent.append(node('code', token.slice(1, -1)));
    else if (token.startsWith('**')) parent.append(node('strong', token.slice(2, -2)));
    else if (token.startsWith('*')) parent.append(node('em', token.slice(1, -1)));
    else {
      const link = token.match(/^!?\[([^\]]+)\]\(([^)]+)\)$/);
      const href = safeURL(link[2]);
      if (href) { const a = node('a', link[1]); a.href = href; parent.append(a); }
      else parent.append(document.createTextNode(link[1]));
    }
    start = match.index + token.length;
  }
  parent.append(document.createTextNode(text.slice(start)));
}
function renderMarkdown(container, markdown) {
  container.replaceChildren();
  let list = null, paragraph = null, pre = null;
  for (const line of String(markdown).replace(/\r/g, '').split('\n')) {
    if (/^\s*```/.test(line)) {
      list = paragraph = null;
      if (pre) pre = null;
      else { pre = node('code', ''); const block = node('pre'); block.append(pre); container.append(block); }
      continue;
    }
    if (pre) { pre.append(document.createTextNode(line + '\n')); continue; }
    if (!line.trim()) { list = paragraph = null; continue; }
    if (/^\s*(?:#{1,6}\s*|---+\s*)$/.test(line)) {
      if (container.childNodes.length && container.lastElementChild?.localName !== 'hr') container.append(node('hr'));
      list = paragraph = null;
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.+)/);
    const item = line.match(/^\s*(?:[-*+] |\d+\. )(.+)/);
    if (heading) {
      const h = node('h' + Math.min(heading[1].length + 2, 6)); inline(h, heading[2]); container.append(h); list = paragraph = null;
    } else if (item) {
      const type = /^\s*\d/.test(line) ? 'ol' : 'ul';
      if (!list || list.localName !== type) { list = node(type); container.append(list); }
      const li = node('li'); inline(li, item[1]); list.append(li); paragraph = null;
    } else if (/^>\s?/.test(line)) {
      const quote = node('blockquote'); inline(quote, line.replace(/^>\s?/, '')); container.append(quote); list = paragraph = null;
    } else {
      list = null;
      if (!paragraph) { paragraph = node('p'); container.append(paragraph); }
      else paragraph.append(document.createTextNode(' '));
      inline(paragraph, line);
    }
  }
}
function platform(name) {
  if (/\.(exe|msi|msix)$/i.test(name)) return 'Windows';
  if (/\.(dmg|pkg)$/i.test(name) || /(?:macos|darwin|apple).*\.(?:zip|tar\.gz)$/i.test(name) || /\.app\.tar\.gz$/i.test(name)) return 'macOS';
  if (/\.(appimage|deb|rpm)$/i.test(name) || /linux.*\.(?:zip|tar\.gz)$/i.test(name)) return 'Linux';
  return null;
}
function fileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Size unavailable';
  return Math.max(1, Math.round(bytes / 1000000)) + ' MB';
}
function chip(name) {
  if (/aarch64|arm64/i.test(name)) return 'arm64';
  if (/x86_64|amd64|x64/i.test(name)) return 'x64';
  if (/i686|ia32|(?:^|_)x86(?:_|\.)/i.test(name)) return 'x86';
  return 'other';
}
function formatLabel(asset, os) {
  const name = asset.name;
  const cpu = chip(name);
  const suffix = cpu === 'arm64' ? ' (ARM64)' : cpu === 'x86' ? ' (32-bit)' : '';
  if (os === 'Windows') return (/\.msi$/i.test(name) ? 'MSI installer (.msi)' : /\.msix$/i.test(name) ? 'Windows package (.msix)' : 'Windows installer (.exe)') + suffix;
  if (os === 'macOS') return (cpu === 'arm64' ? 'Apple silicon' : cpu === 'x64' ? 'Intel' : 'Mac') + (/\.dmg$/i.test(name) ? ' disk image (.dmg)' : /\.pkg$/i.test(name) ? ' installer (.pkg)' : /\.zip$/i.test(name) ? ' archive (.zip)' : ' archive (.tar.gz)');
  return (/\.deb$/i.test(name) ? 'Debian and Ubuntu (.deb)' : /\.rpm$/i.test(name) ? 'Fedora and openSUSE (.rpm)' : /\.appimage$/i.test(name) ? 'AppImage' : 'Linux archive') + suffix;
}
function renderPlatform(os, assets) {
  const card = node('section', undefined, 'platform'); card.append(node('h2', os === 'macOS' ? 'Mac' : os));
  const selected = new Set();
  const options = os === 'Windows' ? [['Download for Windows', a => chip(a.name) === 'x64' && /-setup\.exe$/i.test(a.name), 'Open the file and follow the installer.']]
    : os === 'macOS' ? [['Download for Apple silicon', a => chip(a.name) === 'arm64' && /\.dmg$/i.test(a.name)], ['Download for Intel Macs', a => chip(a.name) === 'x64' && /\.dmg$/i.test(a.name)]]
    : [['Download for Linux', a => chip(a.name) === 'x64' && /\.appimage$/i.test(a.name), 'AppImage, for 64-bit Intel and AMD computers.']];
  for (const [label, matches, help] of options) {
    const asset = assets.find(matches); if (!asset) continue;
    selected.add(asset);
    const option = node('div', undefined, 'download-option');
    const link = node('a', label, 'button' + (label.includes('Intel Macs') ? ' secondary' : '')); link.href = safeURL(asset.browser_download_url);
    option.append(link, node('p', fileSize(asset.size) + (help ? '. ' + help : '.'))); card.append(option);
  }
  if (!assets.length) card.append(node('p', 'No compiled download is available for this platform in this release.'));
  if (os === 'Windows') card.append(node('p', 'If Windows shows a blue warning, choose More info, then Run anyway.'));
  if (os === 'macOS') {
    card.append(node('p', 'Not sure which? Open the Apple menu and choose About This Mac. If it says “Chip”, pick Apple silicon.'));
    const notice = node('p', 'Scrivus builds are not currently signed or notarized by Apple. macOS may display security warnings when opening the application. ', 'notice');
    const help = node('a', 'See how to open it'); help.href = '#mac-help'; notice.append(help); card.append(notice);
  }
  if (os === 'Linux') card.append(node('p', 'Linux builds are currently untested. Compatibility and stability cannot be guaranteed.', 'notice'));
  const others = assets.filter(a => !selected.has(a));
  if (others.length) {
    const details = node('details'); details.append(node('summary', 'Other formats')); const list = node('div', undefined, 'other-formats');
    for (const asset of others) { const link = node('a', formatLabel(asset, os) + ' · ' + fileSize(asset.size)); link.href = safeURL(asset.browser_download_url); list.append(link); }
    details.append(list); card.append(details);
  }
  return card;
}
function showStatus(message, retry = false) {
  const status = document.querySelector('#release-status');
  status.hidden = false; status.replaceChildren(node('p', message));
  const p = node('p'); const link = node('a', 'Open GitHub Releases ↗'); link.href = RELEASES; p.append(link);
  if (retry) { const button = node('button', 'Try again', 'button secondary'); button.type = 'button'; button.addEventListener('click', loadRelease); p.append(document.createTextNode(' '), button); }
  status.append(p);
}
async function loadRelease() {
  document.querySelector('#release').hidden = true;
  showStatus('Loading the latest stable release from GitHub…');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('https://api.github.com/repos/ObsydianX/scrivus/releases/latest', { headers: { Accept: 'application/vnd.github+json' }, signal: controller.signal, credentials: 'omit' });
    if (response.status === 404) { showStatus('No published stable release is available yet. Check GitHub Releases for updates.'); return; }
    if (!response.ok) throw new Error(response.status === 403 || response.status === 429 ? 'GitHub’s public API limit has been reached.' : 'GitHub could not provide release information.');
    const release = await response.json();
    if (release.draft || release.prerelease || !release.tag_name || !Array.isArray(release.assets)) { showStatus('No published stable release is available yet.'); return; }
    const date = new Date(release.published_at);
    const version = release.tag_name.replace(/^v/i, '');
    document.querySelector('#release-date').textContent = 'Free, with no account. Version ' + version + (Number.isNaN(date.getTime()) ? '.' : ', released ' + date.toLocaleDateString(undefined, {year:'numeric', month:'long', day:'numeric', timeZone:'UTC'}) + '.');
    document.querySelector('#notes-heading').textContent = 'New in ' + version;
    const grid = document.querySelector('#download-assets'); grid.replaceChildren();
    for (const os of ['Windows', 'macOS', 'Linux']) {
      const assets = release.assets.filter(a => typeof a.name === 'string' && platform(a.name) === os && a.state !== 'new' && safeURL(a.browser_download_url));
      grid.append(renderPlatform(os, assets));
    }
    renderMarkdown(document.querySelector('#release-notes'), release.body || 'No release notes were provided. See the full project changelog below.');
    document.querySelector('#release-status').hidden = true;
    document.querySelector('#release').hidden = false;
  } catch (error) {
    showStatus((error.name === 'AbortError' ? 'The request to GitHub timed out.' : error.message || 'Release information could not be loaded.') + ' You can download directly from GitHub Releases.', true);
  } finally { clearTimeout(timeout); }
}
const copyButton = document.querySelector('#copy-command');
if (copyButton) copyButton.addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try {
    await navigator.clipboard.writeText(document.querySelector('#mac-command').textContent);
    status.textContent = 'Command copied.';
    copyButton.textContent = 'Copied';
  } catch { status.textContent = 'Could not copy. Select the command above and copy it manually.'; }
});
loadRelease();

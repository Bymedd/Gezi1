/**
 * YouTube videolarini sayfadan ayrilmadan oynatir.
 * - Küçük resme (.vthumb) veya kart icindeki "YouTube'da ac" baglantisina tiklaninca
 *   video ayni kartin icinde iframe olarak baslar; YouTube'a gidilmez.
 */
(function () {
    'use strict';

    var YT = /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i;

    function videoId(href) {
        var m = YT.exec(href || '');
        return m ? m[1] : '';
    }

    function embedSrc(id) {
        return 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&autoplay=1';
    }

    function buildFrame(src, title) {
        var frame = document.createElement('iframe');
        frame.src = src;
        frame.title = title || 'YouTube videosu';
        frame.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        frame.setAttribute('allowfullscreen', '');
        frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        frame.loading = 'eager';
        return frame;
    }

    function playInThumb(thumb, id, title) {
        if (!thumb) return false;
        if (thumb.querySelector('iframe')) {
            thumb.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return true;
        }
        var src = thumb.getAttribute('data-embed');
        if (!src || !new RegExp(id, 'i').test(src)) src = embedSrc(id);
        thumb.innerHTML = '';
        thumb.appendChild(buildFrame(src, title || thumb.getAttribute('data-title') || ''));
        thumb.classList.add('is-playing');
        thumb.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return true;
    }

    document.addEventListener('click', function (e) {
        var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
        if (!link) return;
        var id = videoId(link.getAttribute('href'));
        if (!id) return;

        var card = link.closest('article.card, article, .vcard, .creator-video-card');
        var thumb = link.closest('.vthumb') || (card ? card.querySelector('.vthumb') : null);
        var title = link.getAttribute('aria-label') || link.getAttribute('title') || '';

        e.preventDefault();
        if (e.stopPropagation) e.stopPropagation();
        if (playInThumb(thumb, id, title)) return;

        var wrap = document.createElement('div');
        wrap.className = 'inline-video';
        wrap.style.cssText = 'position:relative;aspect-ratio:16/9;width:100%;margin:10px 0;background:#000;border-radius:10px;overflow:hidden';
        var frame = buildFrame(embedSrc(id), title);
        frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
        wrap.appendChild(frame);
        link.replaceWith(wrap);
    }, true);
})();

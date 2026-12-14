/**
 * TalkVolve Content Integrity, Anti-Clone & Anti-Scraper Protection
 * Copyright (c) TalkVolve / Bayuaji A.I. All Rights Reserved.
 */
(function (global) {
    'use strict';

    const ALLOWED_HOSTS = new Set([
        'talkvolve.com',
        'www.talkvolve.com',
        'talkvolve.pages.dev',
        'talkvolve.web.id',
        'www.talkvolve.web.id',
        'talkvance.netlify.app',
        'talkvance.pages.dev',
        'talkvance.web.id',
        'www.talkvance.web.id',
        'localhost',
        '127.0.0.1',
        ''
    ]);

    function isAuthorizedHost(host) {
        const h = String(host || '').toLowerCase().trim();
        if (ALLOWED_HOSTS.has(h)) return true;
        if (h.endsWith('.talkvolve.pages.dev') || h.endsWith('.talkvance.pages.dev') || h.endsWith('--talkvance.netlify.app')) return true;
        if (h.startsWith('192.168.') || h.startsWith('10.')) return true;
        return false;
    }

    // 1. Frame-buster: block cross-origin iframe embedding while allowing TalkVolve's same-origin /phone preview
    try {
        if (global.top !== global.self) {
            let sameOrigin = false;
            try {
                sameOrigin = Boolean(global.top.location && global.top.location.origin === global.self.location.origin);
            } catch (_) {
                sameOrigin = false;
            }
            if (!sameOrigin) {
                global.top.location = global.self.location;
            }
        }
    } catch (_) {}

    // 2. Host integrity check: disable API calls if mirrored onto an unauthorized domain
    const host = (global.location && global.location.hostname) || '';
    if (!isAuthorizedHost(host)) {
        global.__TALKVANCE_CLONE_BLOCKED = true;
        const origFetch = global.fetch;
        if (typeof origFetch === 'function') {
            global.fetch = function (input) {
                const u = typeof input === 'string' ? input : (input && input.url) || '';
                if (u.startsWith('/api/') || u.startsWith('/data/')) {
                    return Promise.reject(new Error('Unauthorized TalkVolve mirror.'));
                }
                return origFetch.apply(this, arguments);
            };
        }
        document.addEventListener('DOMContentLoaded', function () {
            const banner = document.createElement('div');
            banner.style.cssText = 'position:fixed;inset:0;z-index:999999;background:#0e0312;color:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:system-ui,sans-serif;';
            banner.innerHTML = '<h2 style="margin:0 0 10px;">TalkVolve Original Edition</h2><p style="max-width:460px;line-height:1.6;color:#cbd5e1;">This copy is hosted on an unauthorized domain. Please visit the official TalkVolve website.</p><a href="https://talkvolve.com" style="margin-top:14px;padding:10px 20px;border-radius:999px;background:#3cb1f5;color:#081226;font-weight:700;text-decoration:none;">Open Official TalkVolve</a>';
            document.body.innerHTML = '';
            document.body.appendChild(banner);
        });
        return;
    }

    // 3. Gentle anti-bulk-scrape deterrence (never blocks inputs, textareas, code, or phrase editing)
    function isEditableTarget(el) {
        if (!el || !el.closest) return false;
        return Boolean(el.closest('input, textarea, [contenteditable="true"], code, pre, .tv-allow-copy'));
    }

    document.addEventListener('keydown', function (e) {
        const mod = e.ctrlKey || e.metaKey;
        if (!mod) return;
        const k = String(e.key || '').toLowerCase();
        if (k === 's' || k === 'u') {
            e.preventDefault();
        }
    });

    document.addEventListener('copy', function (e) {
        if (isEditableTarget(e.target)) return;
        const sel = global.getSelection ? String(global.getSelection().toString() || '') : '';
        // Allow small legitimate phrase lookups (< 180 chars), block mass page copying
        if (sel.length > 180) {
            e.preventDefault();
            if (e.clipboardData) {
                e.clipboardData.setData('text/plain', 'Protected educational content by TalkVolve (Bayuaji A.I).');
            }
        }
    });
})(window);

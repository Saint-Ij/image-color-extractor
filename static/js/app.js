(() => {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);

  /* ========================================================================
     Helpers
     ======================================================================== */

  function formatBytes(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
    const units = ['B', 'KB', 'MB', 'GB'];
    const index = Math.min(
      Math.floor(Math.log(bytes) / Math.log(1024)),
      units.length - 1
    );
    const value = bytes / Math.pow(1024, index);
    const rounded = value >= 10 || index === 0 ? Math.round(value) : value.toFixed(1);
    return `${rounded} ${units[index]}`;
  }

  function getTypeLabel(file) {
    const fromType = file.type ? file.type.split('/')[1] : '';
    const fromName = file.name && file.name.includes('.')
      ? file.name.split('.').pop()
      : '';
    const label = (fromType || fromName || 'Image').replace(/[^a-z0-9]/gi, '');
    return (label || 'Image').slice(0, 5).toUpperCase();
  }

  function isImageFile(file) {
    if (!file) return false;
    if (file.type && file.type.startsWith('image/')) return true;
    return /\.(png|jpe?g|gif|webp|bmp|avif|heic|heif|svg|tiff?)$/i.test(file.name || '');
  }

  function hasFiles(event) {
    const types = event.dataTransfer && event.dataTransfer.types;
    return !!types && Array.from(types).includes('Files');
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        () => true,
        () => fallbackCopy(text)
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      const ok = document.execCommand('copy');
      textarea.remove();
      return ok;
    } catch (error) {
      return false;
    }
  }

  /* ========================================================================
     Home — upload, drag & drop, preview
     ======================================================================== */

  function initHome() {
    const form = $('#upload-form');
    const input = $('#image-input');
    const dropzone = $('#dropzone');
    const emptyState = $('#dropzone-empty');
    const preview = $('#preview');
    const previewImg = $('#preview-img');
    const fileName = $('#file-name');
    const fileDetails = $('#file-details');
    const errorEl = $('#form-error');
    const extractBtn = $('#extract-btn');

    if (!form || !input || !dropzone || !extractBtn) return;

    let currentFile = null;
    let objectUrl = null;
    let dragDepth = 0;

    function showError(message) {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.classList.add('is-visible');
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.classList.remove('is-visible');
    }

    function revokePreview() {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
      }
    }

    function updatePreview(file) {
      currentFile = file;
      revokePreview();
      objectUrl = URL.createObjectURL(file);
      if (previewImg) {
        previewImg.src = objectUrl;
        previewImg.alt = `Preview of ${file.name}`;
      }
      if (fileName) fileName.textContent = file.name;
      if (fileDetails) {
        fileDetails.textContent = `${formatBytes(file.size)} · ${getTypeLabel(file)}`;
      }
      if (emptyState) emptyState.hidden = true;
      if (preview) preview.hidden = false;
      dropzone.classList.add('has-preview');
      extractBtn.disabled = false;
    }

    function clearSelection() {
      currentFile = null;
      revokePreview();
      if (previewImg) {
        previewImg.removeAttribute('src');
        previewImg.alt = '';
      }
      if (preview) preview.hidden = true;
      if (emptyState) emptyState.hidden = false;
      dropzone.classList.remove('has-preview', 'is-dragging');
      input.value = '';
      extractBtn.disabled = true;
      dragDepth = 0;
    }

    function setLoading(isLoading) {
      extractBtn.classList.toggle('is-loading', isLoading);
      const label = $('.btn-label', extractBtn);
      if (label) label.textContent = isLoading ? 'Extracting…' : 'Extract Colors';
      extractBtn.disabled = isLoading || !currentFile;
      extractBtn.setAttribute('aria-busy', isLoading ? 'true' : 'false');
    }

    // Start disabled until a file is selected.
    extractBtn.disabled = true;

    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file) return;
      if (!isImageFile(file)) {
        clearSelection();
        showError('That file doesn’t look like an image. Choose a PNG, JPG, WebP, GIF, or similar format.');
        return;
      }
      clearError();
      updatePreview(file);
    });

    // Drag & drop
    dropzone.addEventListener('dragenter', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      dragDepth += 1;
      dropzone.classList.add('is-dragging');
    });

    dropzone.addEventListener('dragover', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });

    dropzone.addEventListener('dragleave', (event) => {
      if (!hasFiles(event)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) dropzone.classList.remove('is-dragging');
    });

    dropzone.addEventListener('drop', (event) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      dragDepth = 0;
      dropzone.classList.remove('is-dragging');

      const file =
        event.dataTransfer.files && event.dataTransfer.files[0];
      if (!file) return;

      if (!isImageFile(file)) {
        showError('That file doesn’t look like an image. Choose a PNG, JPG, WebP, GIF, or similar format.');
        return;
      }

      let attached = false;
      try {
        const transfer = new DataTransfer();
        transfer.items.add(file);
        input.files = transfer.files;
        attached = !!(input.files && input.files.length);
      } catch (error) {
        attached = false;
      }

      if (!attached) {
        showError('Couldn’t attach the dropped image in this browser. Click the card to choose it instead.');
        return;
      }

      clearError();
      updatePreview(file);
    });

    // Prevent the browser from navigating away when a file is dropped elsewhere.
    ['dragover', 'drop'].forEach((eventName) => {
      window.addEventListener(eventName, (event) => {
        if (hasFiles(event)) event.preventDefault();
      });
    });

    form.addEventListener('submit', (event) => {
      if (!currentFile) {
        event.preventDefault();
        showError('Choose an image before extracting colors.');
        return;
      }
      clearError();
      setLoading(true);
    });

    // Restore the form when returning via browser back/forward cache.
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) setLoading(false);
    });
  }

  /* ========================================================================
     Results — chart polish & click-to-copy palette
     ======================================================================== */

  function initResults() {
    const listEl = $('#palette-list');
    const emptyEl = $('#palette-empty');
    const toastEl = $('#toast');

    if (!listEl) return;

    let toastTimer = null;

    function showToast(message) {
      if (!toastEl) return;
      toastEl.textContent = message;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.remove('is-visible');
      }, 1800);
    }

    function configurePlot(plot) {
      if (!window.Plotly) return;
      const fontFamily = getComputedStyle(document.body).fontFamily;
      try {
        window.Plotly.relayout(plot, {
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
          margin: { t: 8, r: 8, b: 8, l: 8 },
          font: { family: fontFamily }
        });
      } catch (error) {
        /* Chart still renders with default styling. */
      }
      try {
        window.Plotly.Plots.resize(plot);
      } catch (error) {
        /* Ignore resize failures. */
      }
    }

    function setupResize(plot) {
      let timer = null;
      const resize = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (!window.Plotly) return;
          try {
            window.Plotly.Plots.resize(plot);
          } catch (error) {
            /* Ignore resize failures. */
          }
        }, 80);
      };
      window.addEventListener('resize', resize, { passive: true });
      window.addEventListener('load', resize);
      if ('ResizeObserver' in window && plot.parentElement) {
        const observer = new ResizeObserver(resize);
        observer.observe(plot.parentElement);
        plot._resizeObserver = observer;
      }
    }

    function extractPalette(plot) {
      const trace =
        (plot.data && plot.data[0]) ||
        (plot._fullData && plot._fullData[0]);
      if (!trace || !trace.labels) return [];

      const labels = Array.from(trace.labels);
      const values = trace.values ? Array.from(trace.values) : [];
      const palette = new Map();

      labels.forEach((label, index) => {
        if (typeof label !== 'string') return;
        const hex = label.trim().toUpperCase();
        if (!/^#[0-9A-F]{6}$/.test(hex)) return;
        const raw = Number(values[index]);
        const value = Number.isFinite(raw) && raw > 0 ? raw : 0;
        palette.set(hex, (palette.get(hex) || 0) + value);
      });

      return Array.from(palette, ([hex, value]) => ({ hex, value })).sort(
        (a, b) => b.value - a.value
      );
    }

    async function handleCopy(button, hex, actionEl) {
      const ok = await copyToClipboard(hex);
      if (!ok) {
        showToast('Couldn’t copy automatically — please copy the value manually.');
        return;
      }
      actionEl.textContent = 'Copied';
      button.classList.add('is-copied');
      clearTimeout(button._copyTimer);
      button._copyTimer = setTimeout(() => {
        button.classList.remove('is-copied');
        actionEl.textContent = 'Copy';
      }, 1500);
      showToast(`Copied ${hex}`);
    }

    function renderPalette(items) {
      if (emptyEl) emptyEl.hidden = true;
      const total = items.reduce((sum, item) => sum + item.value, 0);
      const fragment = document.createDocumentFragment();

      items.forEach((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'swatch';
        button.setAttribute('aria-label', `Copy ${item.hex}`);

        const chip = document.createElement('span');
        chip.className = 'swatch-chip';
        chip.style.backgroundColor = item.hex;
        chip.setAttribute('aria-hidden', 'true');

        const info = document.createElement('span');
        info.className = 'swatch-info';

        const hexEl = document.createElement('span');
        hexEl.className = 'swatch-hex';
        hexEl.textContent = item.hex;
        info.appendChild(hexEl);

        if (total > 0 && item.value > 0) {
          const percent = (item.value / total) * 100;
          const shareEl = document.createElement('span');
          shareEl.className = 'swatch-share';
          shareEl.textContent =
            percent < 1
              ? 'Less than 1% of image'
              : `${Math.round(percent)}% of image`;
          info.appendChild(shareEl);
        }

        const actionEl = document.createElement('span');
        actionEl.className = 'swatch-action';
        actionEl.textContent = 'Copy';
        actionEl.setAttribute('aria-hidden', 'true');

        button.append(chip, info, actionEl);
        button.addEventListener('click', () => {
          handleCopy(button, item.hex, actionEl);
        });

        fragment.appendChild(button);
      });

      listEl.appendChild(fragment);
    }

    function showPaletteEmpty(message) {
      if (!emptyEl) return;
      emptyEl.textContent = message;
      emptyEl.hidden = false;
    }

    let attempts = 0;

    function boot() {
      const plot = $('.chart-wrap .js-plotly-plot');
      if (!plot) {
        attempts += 1;
        if (attempts < 50) {
          setTimeout(boot, 100);
        } else {
          showPaletteEmpty('Color values aren’t available for this chart.');
        }
        return;
      }

      configurePlot(plot);
      setupResize(plot);

      const items = extractPalette(plot);
      if (!items.length) {
        showPaletteEmpty('Color values aren’t available for this chart.');
        return;
      }

      renderPalette(items);
    }

    boot();
  }

  /* ========================================================================
     Start
     ======================================================================== */

  function start() {
    initHome();
    initResults();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();

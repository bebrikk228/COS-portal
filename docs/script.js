'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_KEY = 'dsp_portal_settings_v1';

    const defaultSettings = {
        theme: 'light',
        fontSize: 'normal',
        motion: true
    };

    function loadSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...defaultSettings };
            return { ...defaultSettings, ...JSON.parse(raw) };
        } catch {
            return { ...defaultSettings };
        }
    }

    function saveSettings(settings) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {
            // Игнорируем ошибку, если localStorage недоступен
        }
    }

    let currentSettings = loadSettings();

    const themeButtons = document.querySelectorAll('[data-theme-value]');
    const fontButtons = document.querySelectorAll('[data-font-value]');
    const motionToggle = document.getElementById('toggle-motion');
    const resetSettingsBtn = document.getElementById('reset-settings-btn');

    function applySettings(settings) {
        const root = document.documentElement;
        root.setAttribute('data-theme', settings.theme);
        root.setAttribute('data-font-size', settings.fontSize);
        root.setAttribute('data-motion', settings.motion ? 'on' : 'off');

        themeButtons.forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.themeValue === settings.theme);
        });

        fontButtons.forEach((btn) => {
            btn.classList.toggle('is-active', btn.dataset.fontValue === settings.fontSize);
        });

        if (motionToggle) {
            motionToggle.checked = Boolean(settings.motion);
        }
    }

    applySettings(currentSettings);

    let themeSwitchTimer = null;

    themeButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const nextTheme = btn.dataset.themeValue;
            if (currentSettings.theme === nextTheme) return;

            const root = document.documentElement;
            root.classList.add('is-theme-switching');
            clearTimeout(themeSwitchTimer);
            themeSwitchTimer = setTimeout(() => {
                root.classList.remove('is-theme-switching');
            }, 520);

            currentSettings.theme = nextTheme;
            applySettings(currentSettings);
            saveSettings(currentSettings);
        });
    });

    fontButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            currentSettings.fontSize = btn.dataset.fontValue;
            applySettings(currentSettings);
            saveSettings(currentSettings);
        });
    });

    if (motionToggle) {
        motionToggle.addEventListener('change', () => {
            currentSettings.motion = motionToggle.checked;
            applySettings(currentSettings);
            saveSettings(currentSettings);
        });
    }

    if (resetSettingsBtn) {
        resetSettingsBtn.addEventListener('click', () => {
            currentSettings = { ...defaultSettings };
            applySettings(currentSettings);
            saveSettings(currentSettings);
        });
    }

    // Выпадающие меню шапки («Глоссарий» и «Настройки») и бургер-меню
    const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
    const burgerBtn = document.getElementById('burger-btn');
    const mainNav = document.getElementById('main-nav');

    function closeAllDropdowns(exceptItem = null) {
        dropdownItems.forEach((item) => {
            if (item === exceptItem) return;
            item.classList.remove('is-open');
            const trigger = item.querySelector('.dropdown-trigger');
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
        });
    }

    dropdownItems.forEach((item) => {
        const trigger = item.querySelector('.dropdown-trigger');
        if (!trigger) return;

        trigger.addEventListener('click', (event) => {
            event.stopPropagation();
            const willOpen = !item.classList.contains('is-open');
            closeAllDropdowns(item);
            item.classList.toggle('is-open', willOpen);
            trigger.setAttribute('aria-expanded', String(willOpen));
        });
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.nav-item.has-dropdown')) {
            closeAllDropdowns();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeAllDropdowns();
            if (burgerBtn && mainNav && mainNav.classList.contains('is-mobile-open')) {
                mainNav.classList.remove('is-mobile-open');
                burgerBtn.setAttribute('aria-expanded', 'false');
            }
        }
    });

    if (burgerBtn && mainNav) {
        burgerBtn.addEventListener('click', () => {
            const isOpen = mainNav.classList.toggle('is-mobile-open');
            burgerBtn.setAttribute('aria-expanded', String(isOpen));
            if (!isOpen) closeAllDropdowns();
        });
    }

    // Интерактивный обозреватель матриц диффузии ошибки
    const kernelsData = {
        floyd: {
            title: 'Матрица Флойда — Стейнберга',
            desc: 'Распределяет 100% ошибки квантования между 4 ближайшими соседями (справа и на следующей строке). Делитель ядра равен 16, что позволяет выполнять деление быстрым побитовым сдвигом на 4 бита.',
            divisor: 'Делитель: 16',
            energy: 'Перенос ошибки: 100%',
            cols: 3,
            cells: [
                { label: '·', type: 'empty' },
                { label: 'X', type: 'current' },
                { label: '7/16', type: 'weight' },
                { label: '3/16', type: 'weight' },
                { label: '5/16', type: 'weight' },
                { label: '1/16', type: 'weight' }
            ]
        },
        jarvis: {
            title: 'Матрица Джарвиса — Джудиса — Нинке',
            desc: 'Расширенный 12-точечный шаблон на 3 строки сканирования. Обеспечивает более мягкие градиенты и снижает регулярную зернистость ценой большего числа операций на пиксель.',
            divisor: 'Делитель: 48',
            energy: 'Перенос ошибки: 100%',
            cols: 5,
            cells: [
                { label: '·', type: 'empty' },
                { label: '·', type: 'empty' },
                { label: 'X', type: 'current' },
                { label: '7', type: 'weight' },
                { label: '5', type: 'weight' },
                { label: '3', type: 'weight' },
                { label: '5', type: 'weight' },
                { label: '7', type: 'weight' },
                { label: '5', type: 'weight' },
                { label: '3', type: 'weight' },
                { label: '1', type: 'weight' },
                { label: '3', type: 'weight' },
                { label: '5', type: 'weight' },
                { label: '3', type: 'weight' },
                { label: '1', type: 'weight' }
            ]
        },
        atkinson: {
            title: 'Матрица Билла Аткинсона',
            desc: 'Разработана для первых компьютеров Apple Macintosh. Передаёт соседям только 6/8 (75%) ошибки квантования, отбрасывая оставшиеся 25% — это повышает микроконтраст в светах и тенях.',
            divisor: 'Делитель: 8',
            energy: 'Перенос ошибки: 75%',
            cols: 4,
            cells: [
                { label: '·', type: 'empty' },
                { label: 'X', type: 'current' },
                { label: '1/8', type: 'weight' },
                { label: '1/8', type: 'weight' },
                { label: '1/8', type: 'weight' },
                { label: '1/8', type: 'weight' },
                { label: '1/8', type: 'weight' },
                { label: '·', type: 'empty' },
                { label: '·', type: 'empty' },
                { label: '1/8', type: 'weight' },
                { label: '·', type: 'empty' },
                { label: '·', type: 'empty' }
            ]
        }
    };

    const kernelTabs = document.querySelectorAll('.kernel-tab');
    const kernelGrid = document.getElementById('kernel-matrix-grid');
    const kernelTitle = document.getElementById('kernel-title');
    const kernelDesc = document.getElementById('kernel-desc');
    const kernelDivisor = document.getElementById('kernel-divisor');
    const kernelEnergy = document.getElementById('kernel-energy');

    function renderKernel(key) {
        const data = kernelsData[key];
        if (!data || !kernelGrid) return;

        kernelGrid.style.gridTemplateColumns = `repeat(${data.cols}, minmax(0, 1fr))`;
        kernelGrid.innerHTML = '';

        data.cells.forEach((cell) => {
            const div = document.createElement('div');
            div.className = 'kernel-cell';
            if (cell.type === 'current') div.classList.add('is-current');
            if (cell.type === 'empty') div.classList.add('is-empty');
            div.textContent = cell.label;
            kernelGrid.append(div);
        });

        if (kernelTitle) kernelTitle.textContent = data.title;
        if (kernelDesc) kernelDesc.textContent = data.desc;
        if (kernelDivisor) kernelDivisor.textContent = data.divisor;
        if (kernelEnergy) kernelEnergy.textContent = data.energy;

        kernelTabs.forEach((tab) => {
            const active = tab.dataset.kernel === key;
            tab.classList.toggle('is-active', active);
            tab.setAttribute('aria-selected', String(active));
        });
    }

    const kernelViewer = document.querySelector('.kernel-viewer');
    let activeKernelKey = 'floyd';
    let kernelAnimTimer = null;

    if (kernelGrid) {
        renderKernel('floyd');
        kernelTabs.forEach((tab) => {
            tab.addEventListener('click', () => {
                const nextKey = tab.dataset.kernel;
                if (!nextKey || nextKey === activeKernelKey) return;
                activeKernelKey = nextKey;

                kernelTabs.forEach((t) => {
                    const active = t.dataset.kernel === nextKey;
                    t.classList.toggle('is-active', active);
                    t.setAttribute('aria-selected', String(active));
                });

                if (kernelViewer) {
                    kernelViewer.classList.add('is-switching');
                    clearTimeout(kernelAnimTimer);
                    kernelAnimTimer = setTimeout(() => {
                        renderKernel(nextKey);
                        kernelViewer.classList.remove('is-switching');
                    }, 180);
                } else {
                    renderKernel(nextKey);
                }
            });
        });
    }

    // Галерея примеров: переключение основного изображения
    const galleryStage = document.querySelector('.gallery-stage');
    const thumbsContainer = document.getElementById('gallery-thumbnails');
    const mainGalleryImg = document.getElementById('gallery-main-img');
    const mainGalleryCaption = document.getElementById('gallery-main-caption');
    let galleryAnimTimer = null;

    if (thumbsContainer && mainGalleryImg) {
        thumbsContainer.addEventListener('click', (event) => {
            const thumbBtn = event.target.closest('.gallery-thumb-btn');
            if (!thumbBtn || !thumbsContainer.contains(thumbBtn)) return;

            const nextSrc = thumbBtn.dataset.src;
            const nextCaption = thumbBtn.dataset.caption || '';
            if (!nextSrc || thumbBtn.classList.contains('is-active')) return;

            thumbsContainer.querySelectorAll('.gallery-thumb-btn').forEach((btn) => {
                btn.classList.toggle('is-active', btn === thumbBtn);
            });

            if (galleryStage) {
                galleryStage.classList.add('is-switching');
                clearTimeout(galleryAnimTimer);
                galleryAnimTimer = setTimeout(() => {
                    mainGalleryImg.src = nextSrc;
                    mainGalleryImg.alt = nextCaption;
                    if (mainGalleryCaption) {
                        mainGalleryCaption.textContent = nextCaption;
                    }
                    galleryStage.classList.remove('is-switching');
                }, 180);
            } else {
                mainGalleryImg.src = nextSrc;
                mainGalleryImg.alt = nextCaption;
                if (mainGalleryCaption) {
                    mainGalleryCaption.textContent = nextCaption;
                }
            }
        });
    }

    // Оценка статьи (лайк с сохранением в localStorage)
    const likeBtn = document.getElementById('like-btn');
    const likeHeart = likeBtn ? likeBtn.querySelector('.like-heart') : null;
    const likeCount = document.getElementById('like-count');
    const LIKE_KEY = 'dsp_dithering_liked';

    if (likeBtn) {
        let isLiked = localStorage.getItem(LIKE_KEY) === 'true';
        let count = isLiked ? 2 : 1;

        function syncLikeUI() {
            likeBtn.classList.toggle('is-liked', isLiked);
            likeBtn.setAttribute('aria-pressed', String(isLiked));
            if (likeHeart) likeHeart.textContent = isLiked ? '♥' : '♡';
            if (likeCount) likeCount.textContent = String(count);
        }

        syncLikeUI();

        likeBtn.addEventListener('click', () => {
            isLiked = !isLiked;
            count = isLiked ? 2 : 1;
            localStorage.setItem(LIKE_KEY, String(isLiked));
            syncLikeUI();
        });
    }

    // Фильтрация статей и терминов на главной странице (index.html)
    const articlesGridEl = document.querySelector('.articles-grid');
    const articleCards = Array.from(document.querySelectorAll('.article-card'));
    const quickTermsGrid = document.querySelector('.quick-terms-grid');
    const termCards = Array.from(document.querySelectorAll('.quick-term-card'));
    const searchInput = document.getElementById('glossary-search');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const searchCounterEl = document.getElementById('search-status-counter');
    const noArticlesMsg = document.getElementById('no-articles-message');
    const filterButtons = Array.from(document.querySelectorAll('.filter-pill'));
    const hintChips = Array.from(document.querySelectorAll('.hint-chip'));
    const toggleAllArticlesBtn = document.getElementById('toggle-all-articles-btn');
    const toggleAllTermsBtn = document.getElementById('toggle-all-terms-btn');

    let isAllArticlesExpanded = false;
    let isAllTermsExpanded = false;

    if (articlesGridEl && articleCards.length > 0) {
        articleCards.forEach((card) => {
            card.addEventListener('mouseenter', () => {
                if (card.hidden) return;
                articlesGridEl.classList.add('has-card-hover');
                card.classList.add('is-card-hovered');
            });

            card.addEventListener('mouseleave', () => {
                card.classList.remove('is-card-hovered');
                const anyHovered = articleCards.some((c) => c.classList.contains('is-card-hovered'));
                if (!anyHovered) {
                    articlesGridEl.classList.remove('has-card-hover');
                }
            });
        });
    }

    if (quickTermsGrid && termCards.length > 0) {
        termCards.forEach((termCard) => {
            termCard.addEventListener('mouseenter', () => {
                if (termCard.hidden) return;
                quickTermsGrid.classList.add('has-term-hover');
                termCard.classList.add('is-term-hovered');
            });

            termCard.addEventListener('mouseleave', () => {
                termCard.classList.remove('is-term-hovered');
                const anyTermHovered = termCards.some((t) => t.classList.contains('is-term-hovered'));
                if (!anyTermHovered) {
                    quickTermsGrid.classList.remove('has-term-hover');
                }
            });
        });
    }

    if (searchInput && articleCards.length > 0) {
        let activeCategory = 'all';

        function filterHomeContent() {
            const query = searchInput.value.trim().toLowerCase();
            const isSearching = query.length > 0;
            const hasActiveFilter = isSearching || activeCategory !== 'all';

            if (clearSearchBtn) {
                clearSearchBtn.hidden = !isSearching;
            }

            if (toggleAllArticlesBtn) {
                toggleAllArticlesBtn.hidden = hasActiveFilter;
            }

            if (articlesGridEl) {
                articlesGridEl.classList.toggle('is-filtered', hasActiveFilter);
                articlesGridEl.classList.toggle('is-expanded', !hasActiveFilter && isAllArticlesExpanded);
            }

            if (toggleAllTermsBtn) {
                toggleAllTermsBtn.hidden = isSearching;
            }

            if (quickTermsGrid) {
                quickTermsGrid.classList.toggle('is-searching', isSearching);
                quickTermsGrid.classList.toggle('is-expanded', !isSearching && isAllTermsExpanded);
            }

            let visibleArticles = 0;

            articleCards.forEach((card) => {
                const cardCat = card.dataset.category || 'all';
                const searchable = `${card.textContent} ${card.dataset.keywords || ''}`.toLowerCase();
                const matchesCat = activeCategory === 'all' || cardCat === activeCategory;
                const matchesQuery = !isSearching || searchable.includes(query);
                const matchesLimit = hasActiveFilter || isAllArticlesExpanded || !card.classList.contains('is-extra-article');

                const isVisible = matchesCat && matchesQuery && matchesLimit;
                card.hidden = !isVisible;
                if (!isVisible) card.classList.remove('is-card-hovered');
                if (isVisible) visibleArticles += 1;
            });

            if (articlesGridEl) {
                const anyHovered = articleCards.some((c) => c.classList.contains('is-card-hovered'));
                articlesGridEl.classList.toggle('has-card-hover', anyHovered);
            }

            if (noArticlesMsg) {
                noArticlesMsg.hidden = visibleArticles > 0;
            }

            let matchedTerms = 0;
            termCards.forEach((termCard) => {
                const searchable = `${termCard.textContent} ${termCard.dataset.term || ''}`.toLowerCase();
                const matchesQuery = !isSearching || searchable.includes(query);
                termCard.hidden = !matchesQuery;
                if (!matchesQuery) termCard.classList.remove('is-term-hovered');
                if (matchesQuery) matchedTerms += 1;
            });

            if (quickTermsGrid) {
                const anyTermHovered = termCards.some((t) => t.classList.contains('is-term-hovered'));
                quickTermsGrid.classList.toggle('has-term-hover', anyTermHovered);
            }

            const termsCountToShow = isSearching ? matchedTerms : termCards.length;

            if (searchCounterEl) {
                searchCounterEl.textContent = `Найдено: ${visibleArticles} ст. · ${termsCountToShow} терм.`;
            }
        }

        if (toggleAllArticlesBtn) {
            toggleAllArticlesBtn.addEventListener('click', () => {
                isAllArticlesExpanded = !isAllArticlesExpanded;
                toggleAllArticlesBtn.setAttribute('aria-expanded', String(isAllArticlesExpanded));

                const labelEl = toggleAllArticlesBtn.querySelector('.expand-terms-label');
                if (labelEl) {
                    labelEl.textContent = isAllArticlesExpanded ? 'Свернуть статьи' : 'Показать все статьи';
                }

                filterHomeContent();
            });
        }

        searchInput.addEventListener('input', filterHomeContent);

        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                searchInput.value = '';
                clearSearchBtn.hidden = true;
                filterHomeContent();
                searchInput.focus();
            });
        }

        filterButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                filterButtons.forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                activeCategory = btn.dataset.category || 'all';
                filterHomeContent();
            });
        });

        hintChips.forEach((chip) => {
            chip.addEventListener('click', () => {
                searchInput.value = chip.dataset.query || chip.textContent.trim();
                filterHomeContent();
            });
        });

        if (toggleAllTermsBtn && quickTermsGrid) {
            toggleAllTermsBtn.addEventListener('click', () => {
                isAllTermsExpanded = !isAllTermsExpanded;
                toggleAllTermsBtn.setAttribute('aria-expanded', String(isAllTermsExpanded));
                quickTermsGrid.classList.toggle('is-expanded', isAllTermsExpanded);

                const labelEl = toggleAllTermsBtn.querySelector('.expand-terms-label');
                if (labelEl) {
                    labelEl.textContent = isAllTermsExpanded ? 'Свернуть термины' : 'Показать все термины';
                }

                filterHomeContent();
            });
        }

        filterHomeContent();
    }

    // Калькулятор палитры и индексации на странице color-quantization.html
    const cqBitButtons = document.querySelectorAll('.cq-bit-btn');
    const cqResSelect = document.getElementById('cq-res-select');
    const cqPaletteSizeEl = document.getElementById('cq-palette-size');
    const cqClutBytesEl = document.getElementById('cq-clut-bytes');
    const cqIndexSizeEl = document.getElementById('cq-index-size');
    const cqSavingsPctEl = document.getElementById('cq-savings-pct');
    const cqSwatchesBar = document.getElementById('cq-swatches-bar');
    const cqCalcPanel = document.querySelector('.cq-calc-panel');
    let cqAnimTimer = null;

    if (cqBitButtons.length > 0 && cqResSelect && cqPaletteSizeEl) {
        let selectedBits = 8;

        function formatBytes(bytes) {
            if (bytes < 1024) return `${bytes} Б`;
            if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
            return `${(bytes / (1024 * 1024)).toFixed(2)} МБ`;
        }

        function renderSwatches(levels) {
            if (!cqSwatchesBar) return;
            const steps = Math.min(levels, 32);
            cqSwatchesBar.style.gridTemplateColumns = `repeat(${steps}, minmax(0, 1fr))`;
            cqSwatchesBar.innerHTML = '';

            for (let i = 0; i < steps; i++) {
                const ratio = steps === 1 ? 0 : i / (steps - 1);
                const lum = Math.round(ratio * 255);
                const cell = document.createElement('div');
                cell.className = 'cq-swatch-step';
                cell.style.backgroundColor = `rgb(${lum}, ${lum}, ${lum})`;
                cqSwatchesBar.append(cell);
            }
        }

        function applyCalculatorValues() {
            const paletteCount = 2 ** selectedBits;
            const clutBytes = paletteCount * 3;

            const [wStr, hStr] = cqResSelect.value.split('x');
            const pixels = (Number(wStr) || 640) * (Number(hStr) || 480);

            const indexedBytes = Math.ceil((pixels * selectedBits) / 8);
            const trueColorBytes = pixels * 3;
            const totalIndexedBytes = indexedBytes + clutBytes;
            const savings = Math.max(0, ((1 - totalIndexedBytes / trueColorBytes) * 100)).toFixed(1);

            cqPaletteSizeEl.textContent = String(paletteCount);
            if (cqClutBytesEl) cqClutBytesEl.textContent = formatBytes(clutBytes);
            if (cqIndexSizeEl) cqIndexSizeEl.textContent = formatBytes(indexedBytes);
            if (cqSavingsPctEl) cqSavingsPctEl.textContent = `${savings}%`;

            renderSwatches(paletteCount);
        }

        function updateCalculator(animate = true) {
            if (!animate || !cqCalcPanel) {
                applyCalculatorValues();
                return;
            }

            cqCalcPanel.classList.add('is-updating');
            clearTimeout(cqAnimTimer);
            cqAnimTimer = setTimeout(() => {
                applyCalculatorValues();
                cqCalcPanel.classList.remove('is-updating');
            }, 170);
        }

        cqBitButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextBits = Number(btn.dataset.bits) || 8;
                if (nextBits === selectedBits) return;
                selectedBits = nextBits;
                cqBitButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
                updateCalculator(true);
            });
        });

        cqResSelect.addEventListener('change', () => updateCalculator(true));
        updateCalculator(false);
    }

    // Интерактивный график тоновой кривой на странице tone-mapping.html
    const tmOpButtons = document.querySelectorAll('.tm-op-btn');
    const tmEvRange = document.getElementById('tm-ev-range');
    const tmEvValue = document.getElementById('tm-ev-value');
    const tmCurvePath = document.getElementById('tm-curve-path');
    const tmOpTitle = document.getElementById('tm-op-title');
    const tmOpDesc = document.getElementById('tm-op-desc');
    const tmSample1 = document.getElementById('tm-sample-1');
    const tmSample4 = document.getElementById('tm-sample-4');
    const tmLabPanel = document.getElementById('tm-lab-panel');

    if (tmCurvePath && tmOpButtons.length > 0 && tmEvRange) {
        const operatorsMeta = {
            reinhard: {
                title: 'Оператор Рейнхарда: L / (1 + L)',
                desc: 'Мягкая рациональная кривая. Плавно сжимает яркие области без резкого порога, сохраняя естественные полутона.',
                fn: (x) => x / (1 + x)
            },
            aces: {
                title: 'Кривая ACES Filmic (аппроксимация Нарковича)',
                desc: 'Кинематографическая S-образная кривая с лёгким контрастированием теней и плотным, насыщенным плечом в светах.',
                fn: (x) => {
                    const a = 2.51;
                    const b = 0.03;
                    const c = 2.43;
                    const d = 0.59;
                    const e = 0.14;
                    return Math.max(0, Math.min(1, (x * (a * x + b)) / (x * (c * x + d) + e)));
                }
            },
            clamp: {
                title: 'Линейное отсечение: min(L, 1.0)',
                desc: 'Прямой вывод без тоновой компрессии. Все значения выше 1.0 жёстко обрезаются до белого, уничтожая детализацию бликов.',
                fn: (x) => Math.max(0, Math.min(1, x))
            }
        };

        let activeOp = 'reinhard';
        let tmAnimTimer = null;

        function renderToneCurve() {
            const ev = Number(tmEvRange.value) || 0;
            const exposureMult = 2 ** ev;
            const meta = operatorsMeta[activeOp];
            if (!meta) return;

            if (tmEvValue) {
                const sign = ev > 0 ? '+' : '';
                tmEvValue.textContent = `${sign}${ev.toFixed(1)} EV`;
            }

            const xStart = 36;
            const xEnd = 304;
            const yBottom = 172;
            const yTop = 20;
            const maxHdr = 4.0;
            const steps = 48;

            let pathD = '';
            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const hdrIn = t * maxHdr;
                const sdrOut = meta.fn(hdrIn * exposureMult);
                const px = xStart + t * (xEnd - xStart);
                const py = yBottom - sdrOut * (yBottom - yTop);
                pathD += `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)} `;
            }

            tmCurvePath.setAttribute('d', pathD.trim());

            if (tmOpTitle) tmOpTitle.textContent = meta.title;
            if (tmOpDesc) tmOpDesc.textContent = meta.desc;
            if (tmSample1) {
                tmSample1.textContent = `Вход 1.0 → ${meta.fn(1.0 * exposureMult).toFixed(2)}`;
            }
            if (tmSample4) {
                tmSample4.textContent = `Вход 4.0 → ${meta.fn(4.0 * exposureMult).toFixed(2)}`;
            }
        }

        tmOpButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextOp = btn.dataset.op;
                if (!nextOp || nextOp === activeOp) return;
                activeOp = nextOp;
                tmOpButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

                if (tmLabPanel) {
                    tmLabPanel.classList.add('is-updating');
                    clearTimeout(tmAnimTimer);
                    tmAnimTimer = setTimeout(() => {
                        renderToneCurve();
                        tmLabPanel.classList.remove('is-updating');
                    }, 170);
                } else {
                    renderToneCurve();
                }
            });
        });

        tmEvRange.addEventListener('input', renderToneCurve);
        renderToneCurve();
    }

    // Интерактивный стенд уровней Mipmap на странице texture-filtering.html
    const tfLodButtons = document.querySelectorAll('.tf-lod-btn');
    const tfTexelGrid = document.getElementById('tf-texel-grid');
    const tfGridCaption = document.getElementById('tf-grid-caption');
    const tfLodTitle = document.getElementById('tf-lod-title');
    const tfLodDesc = document.getElementById('tf-lod-desc');
    const tfLodRes = document.getElementById('tf-lod-res');
    const tfLodMem = document.getElementById('tf-lod-mem');
    const tfLodTexels = document.getElementById('tf-lod-texels');
    const tfLabPanel = document.getElementById('tf-lab-panel');

    if (tfTexelGrid && tfLodButtons.length > 0) {
        const lodConfigs = {
            0: {
                cellsPerSide: 8,
                caption: 'Сетка 8×8 — мелкий шаг усреднения',
                title: 'Уровень LOD 0 — Базовое разрешение (1:1)',
                desc: 'Исходный слой текстуры без предварительного даунсемплинга. Сохраняет максимальную резкость деталей при близком расположении поверхности.',
                res: 'Пример: 1024×1024',
                mem: 'Доля памяти: 1/1 (100%)',
                texels: 'Текселей на пиксель: ~1×1'
            },
            1: {
                cellsPerSide: 4,
                caption: 'Сетка 4×4 — усреднение блоков 2×2',
                title: 'Уровень LOD 1 — Уменьшение в 2 раза по осям',
                desc: 'Каждая ячейка объединяет блок 2×2 текселей предыдущего уровня, сглаживая мелкие высокочастотные штрихи.',
                res: 'Пример: 512×512',
                mem: 'Доля памяти: 1/4 (25%)',
                texels: 'Текселей на пиксель: ~2×2'
            },
            2: {
                cellsPerSide: 2,
                caption: 'Сетка 2×2 — усреднение блоков 4×4',
                title: 'Уровень LOD 2 — Уменьшение в 4 раза по осям',
                desc: 'Применяется для средних дистанций: усреднённые значения предотвращают мерцание шахматных и полосатых узоров.',
                res: 'Пример: 256×256',
                mem: 'Доля памяти: 1/16 (6.25%)',
                texels: 'Текселей на пиксель: ~4×4'
            },
            3: {
                cellsPerSide: 1,
                caption: 'Сетка 1×1 — единый усреднённый тон',
                title: 'Уровень LOD 3 — Уменьшение в 8 раз по осям',
                desc: 'Сильно усреднённое представление для дальних планов, где объект занимает малую долю экрана и мелкие детали неразличимы.',
                res: 'Пример: 128×128',
                mem: 'Доля памяти: 1/64 (1.56%)',
                texels: 'Текселей на пиксель: ~8×8'
            }
        };

        let activeLod = 0;
        let tfAnimTimer = null;

        function applyLod(lodKey) {
            const cfg = lodConfigs[lodKey];
            if (!cfg) return;

            const n = cfg.cellsPerSide;
            tfTexelGrid.style.gridTemplateColumns = `repeat(${n}, minmax(0, 1fr))`;
            tfTexelGrid.style.gridTemplateRows = `repeat(${n}, minmax(0, 1fr))`;
            tfTexelGrid.innerHTML = '';

            for (let row = 0; row < n; row++) {
                for (let col = 0; col < n; col++) {
                    const cell = document.createElement('div');
                    cell.className = 'tf-texel-cell';
                    const isEven = (row + col) % 2 === 0;
                    const shade = n === 1 ? 128 : (isEven ? 215 : 68);
                    cell.style.backgroundColor = `rgb(${shade}, ${shade}, ${shade})`;
                    tfTexelGrid.append(cell);
                }
            }

            if (tfGridCaption) tfGridCaption.textContent = cfg.caption;
            if (tfLodTitle) tfLodTitle.textContent = cfg.title;
            if (tfLodDesc) tfLodDesc.textContent = cfg.desc;
            if (tfLodRes) tfLodRes.textContent = cfg.res;
            if (tfLodMem) tfLodMem.textContent = cfg.mem;
            if (tfLodTexels) tfLodTexels.textContent = cfg.texels;
        }

        applyLod(0);

        tfLodButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextLod = Number(btn.dataset.lod);
                if (Number.isNaN(nextLod) || nextLod === activeLod) return;
                activeLod = nextLod;

                tfLodButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

                if (tfLabPanel) {
                    tfLabPanel.classList.add('is-updating');
                    clearTimeout(tfAnimTimer);
                    tfAnimTimer = setTimeout(() => {
                        applyLod(nextLod);
                        tfLabPanel.classList.remove('is-updating');
                    }, 170);
                } else {
                    applyLod(nextLod);
                }
            });
        });
    }

    // Интерактивный стенд дизеринга на canvas (Kur_Dithering.html)
    const dlCanvas = document.getElementById('dither-preview-canvas');
    const dlModeBtns = document.querySelectorAll('.dl-mode-btn');
    const dlLevelsBtns = document.querySelectorAll('.dl-levels-btn');
    const dlTitle = document.getElementById('dl-mode-title');
    const dlDesc = document.getElementById('dl-mode-desc');

    if (dlCanvas && dlModeBtns.length > 0 && dlLevelsBtns.length > 0) {
        const ctx = dlCanvas.getContext('2d');
        const bayer4 = [
            [0, 8, 2, 10],
            [12, 4, 14, 6],
            [3, 11, 1, 9],
            [15, 7, 13, 5]
        ];
        const modeMeta = {
            none: {
                title: 'Без дизеринга (жёсткое квантование)',
                desc: 'Значения округляются к ближайшему доступному уровню без шума — на градиенте видны чёткие ступенчатые полосы.'
            },
            random: {
                title: 'Случайный шум (White Noise Dithering)',
                desc: 'К сигналу добавляется псевдослучайный шум перед квантованием: ступени разбиваются на зернистость.'
            },
            bayer: {
                title: 'Упорядоченный дизеринг (Bayer 4×4)',
                desc: 'Используется пороговая матрица 4×4, создающая регулярный полутоновый узор без рекурсивного переноса ошибки.'
            },
            floyd: {
                title: 'Диффузия ошибки (Floyd–Steinberg)',
                desc: 'Ошибка квантования текущего пикселя распределяется между соседями справа и снизу, формируя плавный переход.'
            }
        };

        let dlMode = 'none';
        let dlLevels = 4;

        function hashNoise(x, y) {
            const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
            return n - Math.floor(n) - 0.5;
        }

        function renderDitherCanvas() {
            if (!ctx) return;
            const w = dlCanvas.width;
            const h = dlCanvas.height;
            const steps = Math.max(2, dlLevels);
            const stepSpan = 255 / (steps - 1);

            const field = new Float32Array(w * h);
            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    field[y * w + x] = (x / Math.max(1, w - 1)) * 255;
                }
            }

            if (dlMode === 'floyd') {
                for (let y = 0; y < h; y++) {
                    for (let x = 0; x < w; x++) {
                        const idx = y * w + x;
                        const oldVal = field[idx];
                        const newVal = Math.max(0, Math.min(255, Math.round(oldVal / stepSpan) * stepSpan));
                        field[idx] = newVal;
                        const err = oldVal - newVal;

                        if (x + 1 < w) field[idx + 1] += err * (7 / 16);
                        if (y + 1 < h) {
                            if (x - 1 >= 0) field[(y + 1) * w + (x - 1)] += err * (3 / 16);
                            field[(y + 1) * w + x] += err * (5 / 16);
                            if (x + 1 < w) field[(y + 1) * w + (x + 1)] += err * (1 / 16);
                        }
                    }
                }
            }

            const imgData = ctx.createImageData(w, h);
            const data = imgData.data;

            for (let y = 0; y < h; y++) {
                for (let x = 0; x < w; x++) {
                    const idx = y * w + x;
                    let val = field[idx];

                    if (dlMode === 'random') {
                        val += hashNoise(x, y) * stepSpan;
                        val = Math.max(0, Math.min(255, Math.round(val / stepSpan) * stepSpan));
                    } else if (dlMode === 'bayer') {
                        const threshold = (bayer4[y & 3][x & 3] + 0.5) / 16 - 0.5;
                        val += threshold * stepSpan;
                        val = Math.max(0, Math.min(255, Math.round(val / stepSpan) * stepSpan));
                    } else if (dlMode === 'none') {
                        val = Math.max(0, Math.min(255, Math.round(val / stepSpan) * stepSpan));
                    } else {
                        val = Math.max(0, Math.min(255, val));
                    }

                    const p = idx * 4;
                    data[p] = val;
                    data[p + 1] = val;
                    data[p + 2] = val;
                    data[p + 3] = 255;
                }
            }

            ctx.putImageData(imgData, 0, 0);

            const meta = modeMeta[dlMode];
            if (meta) {
                if (dlTitle) dlTitle.textContent = meta.title;
                if (dlDesc) dlDesc.textContent = meta.desc;
            }
        }

        dlModeBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                dlMode = btn.dataset.mode || 'none';
                dlModeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
                renderDitherCanvas();
            });
        });

        dlLevelsBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                dlLevels = Number(btn.dataset.levels) || 4;
                dlLevelsBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
                renderDitherCanvas();
            });
        });

        renderDitherCanvas();
    }

    // Интерактивный симулятор сглаживания на странице antialiasing.html
    const aaCanvas = document.getElementById('aa-sim-canvas');
    const aaModeBtns = document.querySelectorAll('.aa-mode-btn');
    const aaAngleRange = document.getElementById('aa-angle-range');
    const aaAngleVal = document.getElementById('aa-angle-val');
    const aaSimTitle = document.getElementById('aa-sim-title');
    const aaSimDesc = document.getElementById('aa-sim-desc');
    const aaSpecSamples = document.getElementById('aa-spec-samples');
    const aaSpecCost = document.getElementById('aa-spec-cost');
    const aaLabPanel = document.getElementById('aa-lab-panel');

    if (aaCanvas && aaModeBtns.length > 0 && aaAngleRange) {
        const aaCtx = aaCanvas.getContext('2d');
        const aaMeta = {
            off: {
                title: 'Без сглаживания (1 выборка в центре пикселя)',
                desc: 'Пиксель принимает только крайние значения (0% или 100% покрытия). На наклонной границе образуется выраженная «лесенка».',
                samples: 'Выборок на пиксель: 1',
                cost: 'Нагрузка GPU: Минимальная'
            },
            msaa4: {
                title: 'MSAA 4× (повёрнутая субпиксельная решётка RGSS)',
                desc: 'Покрытие оценивается по 4 смещённым точкам внутри пикселя, формируя 5 ступеней полутонов вдоль контура полигона.',
                samples: 'Выборок на пиксель: 4 (RGSS)',
                cost: 'Нагрузка GPU: Умеренная'
            },
            ssaa16: {
                title: 'SSAA 16× (плотная сетка 4×4 субпикселей)',
                desc: 'Максимально точная оценка доли перекрытия пикселя геометрией с плавным переходом яркости по всей длине ребра.',
                samples: 'Выборок на пиксель: 16 (4×4)',
                cost: 'Нагрузка GPU: Высокая'
            },
            fxaa: {
                title: 'FXAA (постпроцесс-сглаживание по контрасту)',
                desc: 'Анализирует готовый растр без субпикселей геометрии и мягко смешивает соседние пиксели вдоль обнаруженного контрастного края.',
                samples: 'Выборок на пиксель: 1 + фильтр',
                cost: 'Нагрузка GPU: Очень низкая'
            }
        };

        let activeAaMode = 'off';
        let aaAnimTimer = null;

        function renderAaGrid() {
            if (!aaCtx) return;
            const cols = 20;
            const rows = 14;
            const cellSize = 12;
            const deg = Number(aaAngleRange.value) || 22;
            const rad = (deg * Math.PI) / 180;

            if (aaAngleVal) {
                aaAngleVal.textContent = `${deg}°`;
            }

            const nx = -Math.sin(rad);
            const ny = Math.cos(rad);
            const cx = cols * 0.5;
            const cy = rows * 0.5;

            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            const bgLum = isDark ? 24 : 245;
            const fgLum = isDark ? 238 : 26;

            const coverage = Array.from({ length: rows }, () => new Float32Array(cols));

            const rgss4 = [
                [-0.375, -0.125],
                [0.125, -0.375],
                [-0.125, 0.375],
                [0.375, 0.125]
            ];

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    if (activeAaMode === 'off' || activeAaMode === 'fxaa') {
                        const d = (c + 0.5 - cx) * nx + (r + 0.5 - cy) * ny;
                        coverage[r][c] = d >= 0 ? 1 : 0;
                    } else if (activeAaMode === 'msaa4') {
                        let hits = 0;
                        for (const [ox, oy] of rgss4) {
                            const d = (c + 0.5 + ox - cx) * nx + (r + 0.5 + oy - cy) * ny;
                            if (d >= 0) hits += 1;
                        }
                        coverage[r][c] = hits / 4;
                    } else {
                        let hits = 0;
                        for (let sy = 0; sy < 4; sy++) {
                            for (let sx = 0; sx < 4; sx++) {
                                const ox = (sx + 0.5) / 4 - 0.5;
                                const oy = (sy + 0.5) / 4 - 0.5;
                                const d = (c + 0.5 + ox - cx) * nx + (r + 0.5 + oy - cy) * ny;
                                if (d >= 0) hits += 1;
                            }
                        }
                        coverage[r][c] = hits / 16;
                    }
                }
            }

            if (activeAaMode === 'fxaa') {
                const smoothed = Array.from({ length: rows }, () => new Float32Array(cols));
                for (let r = 0; r < rows; r++) {
                    for (let c = 0; c < cols; c++) {
                        const cur = coverage[r][c];
                        const up = r > 0 ? coverage[r - 1][c] : cur;
                        const dn = r + 1 < rows ? coverage[r + 1][c] : cur;
                        const lt = c > 0 ? coverage[r][c - 1] : cur;
                        const rt = c + 1 < cols ? coverage[r][c + 1] : cur;
                        smoothed[r][c] = cur * 0.5 + (up + dn + lt + rt) * 0.125;
                    }
                }
                for (let r = 0; r < rows; r++) {
                    coverage[r] = smoothed[r];
                }
            }

            aaCtx.clearRect(0, 0, aaCanvas.width, aaCanvas.height);

            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const t = coverage[r][c];
                    const lum = Math.round(bgLum + (fgLum - bgLum) * t);
                    aaCtx.fillStyle = `rgb(${lum}, ${lum}, ${lum})`;
                    aaCtx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);

                    aaCtx.strokeStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
                    aaCtx.lineWidth = 1;
                    aaCtx.strokeRect(c * cellSize + 0.5, r * cellSize + 0.5, cellSize - 1, cellSize - 1);
                }
            }

            const lineLen = 280;
            const tx = Math.cos(rad);
            const ty = Math.sin(rad);
            aaCtx.save();
            aaCtx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.55)' : 'rgba(0, 0, 0, 0.45)';
            aaCtx.setLineDash([4, 3]);
            aaCtx.lineWidth = 1.5;
            aaCtx.beginPath();
            aaCtx.moveTo((cx - tx * lineLen) * cellSize, (cy - ty * lineLen) * cellSize);
            aaCtx.lineTo((cx + tx * lineLen) * cellSize, (cy + ty * lineLen) * cellSize);
            aaCtx.stroke();
            aaCtx.restore();

            const meta = aaMeta[activeAaMode];
            if (meta) {
                if (aaSimTitle) aaSimTitle.textContent = meta.title;
                if (aaSimDesc) aaSimDesc.textContent = meta.desc;
                if (aaSpecSamples) aaSpecSamples.textContent = meta.samples;
                if (aaSpecCost) aaSpecCost.textContent = meta.cost;
            }
        }

        aaModeBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextMode = btn.dataset.aa;
                if (!nextMode || nextMode === activeAaMode) return;
                activeAaMode = nextMode;
                aaModeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));

                if (aaLabPanel) {
                    aaLabPanel.classList.add('is-updating');
                    clearTimeout(aaAnimTimer);
                    aaAnimTimer = setTimeout(() => {
                        renderAaGrid();
                        aaLabPanel.classList.remove('is-updating');
                    }, 170);
                } else {
                    renderAaGrid();
                }
            });
        });

        aaAngleRange.addEventListener('input', renderAaGrid);
        themeButtons.forEach((btn) => {
            btn.addEventListener('click', () => setTimeout(renderAaGrid, 20));
        });

        renderAaGrid();
    }
});
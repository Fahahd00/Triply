document.addEventListener('DOMContentLoaded', function() {
    // منع تصفح الموقع بدون تسجيل دخول (عدا auth.html وteaser.html)
    var allowAnonymous = [
        'auth.html',
        'teaser.html'
    ];
    var currentPage = window.location.pathname.split('/').pop().toLowerCase();
    if (!allowAnonymous.includes(currentPage)) {
        var isLoggedIn = false;
        try {
            isLoggedIn = window.localStorage.getItem('triply-logged-in') === 'true';
        } catch (e) {
            isLoggedIn = false;
        }
        if (!isLoggedIn) {
            window.location.href = 'auth.html';
            return;
        }
    }
    var form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            document.getElementById('formMessage').textContent = "تم إرسال رسالتك بنجاح! سنرد عليك قريباً.";
            form.reset();
        });
    }

    var newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        var newsletterMessage = document.getElementById('newsletterMessage');
        newsletterForm.addEventListener('submit', function(event) {
            event.preventDefault();
            var emailInput = document.getElementById('newsletterEmail');
            var submittedEmail = emailInput ? emailInput.value.trim() : '';
            if (!submittedEmail) {
                if (newsletterMessage) {
                    newsletterMessage.textContent = 'الرجاء إدخال بريد إلكتروني صالح.';
                    newsletterMessage.style.color = '#c0392b';
                }
                if (emailInput) {
                    emailInput.focus();
                }
                return;
            }

            if (newsletterMessage) {
                newsletterMessage.textContent = 'تم الاشتراك بنجاح! ترقب أحدث عروضنا قريباً.';
                newsletterMessage.style.color = '';
            }

            newsletterForm.reset();
        });
    }

    var themeToggle = document.querySelector('.theme-toggle');
    var body = document.body;
    if (themeToggle && body) {
        if (!themeToggle.querySelector('.theme-toggle__icon')) {
            var iconSpan = document.createElement('span');
            iconSpan.className = 'theme-toggle__icon';
            iconSpan.setAttribute('aria-hidden', 'true');
            themeToggle.appendChild(iconSpan);
        }
        var storageKey = 'triply-theme';
        var storedTheme = null;
        try {
            storedTheme = window.localStorage.getItem(storageKey);
        } catch (error) {
            storedTheme = null;
        }

        var prefersDark = false;
        if (window.matchMedia) {
            prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        }

        var activeTheme = storedTheme || (prefersDark ? 'dark' : 'light');

        var updateVisualTheme = function(theme) {
            var isDark = theme === 'dark';
            body.classList.toggle('theme-dark', isDark);
            themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
            themeToggle.setAttribute('aria-label', isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن');
            themeToggle.classList.toggle('is-dark', isDark);
        };

        var persistTheme = function(theme) {
            try {
                window.localStorage.setItem(storageKey, theme);
            } catch (error) {
                // التخزين غير متاح، نتجاهل الخطأ
            }
        };

        updateVisualTheme(activeTheme);

        themeToggle.addEventListener('click', function() {
            var isDark = body.classList.contains('theme-dark');
            var nextTheme = isDark ? 'light' : 'dark';
            updateVisualTheme(nextTheme);
            persistTheme(nextTheme);
        });

        if (window.matchMedia) {
            var colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
            var handleSchemeChange = function(event) {
                var latestStoredTheme = null;
                try {
                    latestStoredTheme = window.localStorage.getItem(storageKey);
                } catch (error) {
                    latestStoredTheme = null;
                }
                if (latestStoredTheme) {
                    return;
                }
                updateVisualTheme(event.matches ? 'dark' : 'light');
            };

            if (typeof colorSchemeQuery.addEventListener === 'function') {
                colorSchemeQuery.addEventListener('change', handleSchemeChange);
            } else if (typeof colorSchemeQuery.addListener === 'function') {
                colorSchemeQuery.addListener(handleSchemeChange);
            }
        }
    }

    var profileOverlay = document.getElementById('profileOverlay');
    var profilePanel = document.getElementById('profilePanel');
    var profileNameDisplay = document.getElementById('profileNameDisplay');
    var profileEmailDisplay = document.getElementById('profileEmailDisplay');
    var profileEditForm = document.getElementById('profileEditForm');
    var profileEditToggle = document.getElementById('profileEditToggle');
    var profileEditNameInput = document.getElementById('profileEditName');
    var cancelProfileEditButton = document.getElementById('cancelProfileEdit');
    var profileLogoutButton = document.getElementById('profileLogout');
    var profileMessage = document.getElementById('profileMessage');
    var closeProfileButton = document.getElementById('closeProfilePanel');
    var usernameElements = document.querySelectorAll('.username');
    var userInfoTriggers = document.querySelectorAll('.user-info');
    var avatarElements = document.querySelectorAll('.user-info .avatar');
    var primaryUserInfo = userInfoTriggers.length ? userInfoTriggers[0] : null;

    var PROFILE_NAME_STORAGE_KEY = 'triply-profile-name';
    var PROFILE_EMAIL_STORAGE_KEY = 'triply-profile-email';
    var defaultProfileName = usernameElements.length ? usernameElements[0].textContent.trim() : '';
    var defaultProfileEmail = primaryUserInfo ? primaryUserInfo.getAttribute('data-email') || '' : '';

    var safeStorage = {
        get: function(key) {
            try {
                return window.localStorage.getItem(key);
            } catch (error) {
                return null;
            }
        },
        set: function(key, value) {
            try {
                window.localStorage.setItem(key, value);
            } catch (error) {
                // التخزين غير متاح، نتجاهل الخطأ
            }
        },
        remove: function(key) {
            try {
                window.localStorage.removeItem(key);
            } catch (error) {
                // التخزين غير متاح، نتجاهل الخطأ
            }
        }
    };

    avatarElements.forEach(function(avatar) {
        if (!avatar.hasAttribute('data-initial')) {
            avatar.setAttribute('data-initial', avatar.textContent.trim());
        }
    });

    var updateAvatarInitials = function(name) {
        var firstChar = name && name.trim().charAt(0);
        avatarElements.forEach(function(avatar) {
            var fallback = avatar.getAttribute('data-initial') || avatar.textContent.trim();
            avatar.textContent = firstChar || fallback;
        });
    };

    var applyNameAcrossUI = function(name) {
        var cleanName = (name || '').trim();
        if (!cleanName) {
            return;
        }
        usernameElements.forEach(function(el) {
            el.textContent = cleanName;
        });
        if (profileNameDisplay) {
            profileNameDisplay.textContent = cleanName;
        }
        if (profileEditNameInput) {
            profileEditNameInput.value = cleanName;
        }
        updateAvatarInitials(cleanName);
    };

    var applyEmailAcrossUI = function(email) {
        var cleanEmail = (email || '').trim();
        var displayEmail = cleanEmail || defaultProfileEmail || '—';

        userInfoTriggers.forEach(function(trigger) {
            if (!trigger) {
                return;
            }
            if (cleanEmail) {
                trigger.setAttribute('data-email', cleanEmail);
            } else if (defaultProfileEmail) {
                trigger.setAttribute('data-email', defaultProfileEmail);
            } else {
                trigger.removeAttribute('data-email');
            }
        });

        if (profileEmailDisplay) {
            profileEmailDisplay.textContent = displayEmail;
        }
    };

    var persistProfileData = function(payload) {
        if (!payload) {
            return;
        }

        if (payload.name) {
            var cleanName = payload.name.trim();
            if (cleanName) {
                safeStorage.set(PROFILE_NAME_STORAGE_KEY, cleanName);
                applyNameAcrossUI(cleanName);
            }
        }

        if (payload.email) {
            var cleanEmail = payload.email.trim();
            if (cleanEmail) {
                safeStorage.set(PROFILE_EMAIL_STORAGE_KEY, cleanEmail);
                applyEmailAcrossUI(cleanEmail);
            }
        }
    };

    var storedProfileName = safeStorage.get(PROFILE_NAME_STORAGE_KEY);
    if (storedProfileName) {
        applyNameAcrossUI(storedProfileName);
    }

    var storedProfileEmail = safeStorage.get(PROFILE_EMAIL_STORAGE_KEY);
    if (storedProfileEmail) {
        applyEmailAcrossUI(storedProfileEmail);
    } else if (defaultProfileEmail) {
        applyEmailAcrossUI(defaultProfileEmail);
    }

    if (profilePanel && profileOverlay) {
        var overlayHideTimeout = null;
        var messageTimeout = null;

        profileOverlay.setAttribute('aria-hidden', 'true');

        var showMessage = function(text) {
            if (!profileMessage) {
                return;
            }
            if (messageTimeout) {
                window.clearTimeout(messageTimeout);
            }
            profileMessage.textContent = text;
            messageTimeout = window.setTimeout(function() {
                profileMessage.textContent = '';
                messageTimeout = null;
            }, 2600);
        };

        var syncPanelData = function() {
            var currentName = usernameElements.length ? usernameElements[0].textContent.trim() : '';
            if (profileNameDisplay) {
                profileNameDisplay.textContent = currentName || '—';
            }
            if (profileEditNameInput) {
                profileEditNameInput.value = currentName;
            }
            if (profileEmailDisplay && primaryUserInfo) {
                var email = primaryUserInfo.getAttribute('data-email') || '';
                profileEmailDisplay.textContent = email || '—';
            }
        };

        var setEditMode = function(isActive) {
            if (!profileEditForm || !profileEditToggle) {
                if (!isActive) {
                    syncPanelData();
                }
                return;
            }

            if (isActive) {
                profileEditForm.removeAttribute('hidden');
                profileEditToggle.textContent = 'إلغاء التعديل';
                if (profileMessage) {
                    profileMessage.textContent = '';
                }
                if (profileEditNameInput) {
                    window.requestAnimationFrame(function() {
                        profileEditNameInput.focus();
                        profileEditNameInput.select();
                    });
                }
            } else {
                profileEditForm.setAttribute('hidden', '');
                profileEditToggle.textContent = 'تعديل الاسم';
                syncPanelData();
            }
        };

        var openProfilePanel = function() {
            setEditMode(false);
            if (overlayHideTimeout) {
                window.clearTimeout(overlayHideTimeout);
                overlayHideTimeout = null;
            }
            if (profileOverlay.hasAttribute('hidden')) {
                profileOverlay.removeAttribute('hidden');
            }
            document.body.classList.add('panel-open');
            profileOverlay.setAttribute('aria-hidden', 'false');
            profilePanel.setAttribute('aria-hidden', 'false');
            window.requestAnimationFrame(function() {
                profileOverlay.classList.add('is-visible');
                profilePanel.classList.add('is-open');
            });
            if (profileMessage) {
                profileMessage.textContent = '';
            }
        };

        var closeProfilePanel = function() {
            if (!profilePanel.classList.contains('is-open')) {
                return;
            }
            profilePanel.classList.remove('is-open');
            profileOverlay.classList.remove('is-visible');
            profilePanel.setAttribute('aria-hidden', 'true');
            profileOverlay.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('panel-open');
            if (messageTimeout) {
                window.clearTimeout(messageTimeout);
                messageTimeout = null;
            }
            overlayHideTimeout = window.setTimeout(function() {
                profileOverlay.setAttribute('hidden', '');
                overlayHideTimeout = null;
            }, 280);
            if (profileMessage) {
                profileMessage.textContent = '';
            }
            setEditMode(false);
        };

        userInfoTriggers.forEach(function(trigger) {
            trigger.setAttribute('role', 'button');
            trigger.setAttribute('tabindex', '0');
            trigger.setAttribute('aria-haspopup', 'dialog');
            trigger.setAttribute('aria-controls', 'profilePanel');
            trigger.addEventListener('click', function(event) {
                event.preventDefault();
                openProfilePanel();
            });
            trigger.addEventListener('keydown', function(event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    openProfilePanel();
                }
            });
        });

        if (closeProfileButton) {
            closeProfileButton.addEventListener('click', function() {
                closeProfilePanel();
            });
        }

        profileOverlay.addEventListener('click', function() {
            closeProfilePanel();
        });

        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape' && profilePanel.classList.contains('is-open')) {
                closeProfilePanel();
            }
        });

        if (profileEditToggle) {
            profileEditToggle.addEventListener('click', function() {
                if (!profileEditForm) {
                    return;
                }
                var isHidden = profileEditForm.hasAttribute('hidden');
                if (isHidden) {
                    syncPanelData();
                    setEditMode(true);
                } else {
                    setEditMode(false);
                }
            });
        }

        if (profileEditForm) {
            profileEditForm.addEventListener('submit', function(event) {
                event.preventDefault();
                if (!profileEditNameInput) {
                    return;
                }
                var newName = profileEditNameInput.value.trim();
                if (!newName) {
                    showMessage('الرجاء إدخال اسم صالح.');
                    profileEditNameInput.focus();
                    return;
                }
                applyNameAcrossUI(newName);
                safeStorage.set(PROFILE_NAME_STORAGE_KEY, newName);
                showMessage('تم حفظ الاسم الجديد بنجاح.');
                setEditMode(false);
            });
        }

        if (cancelProfileEditButton) {
            cancelProfileEditButton.addEventListener('click', function() {
                setEditMode(false);
                showMessage('تم إلغاء التعديل.');
            });
        }

        if (profileLogoutButton) {
            profileLogoutButton.addEventListener('click', function() {
                var fallbackName = defaultProfileName || 'المستخدم';
                var fallbackEmail = defaultProfileEmail || '';
                applyNameAcrossUI(fallbackName);
                applyEmailAcrossUI(fallbackEmail);
                setEditMode(false);
                safeStorage.remove(PROFILE_NAME_STORAGE_KEY);
                safeStorage.remove(PROFILE_EMAIL_STORAGE_KEY);
                showMessage('تم تسجيل الخروج، سيتم تحويلك الآن.');
                window.setTimeout(function() {
                    window.location.href = 'auth.html';
                }, 700);
            });
        }
    }

    var authTabs = document.querySelectorAll('.auth-tab');
    var authForms = document.querySelectorAll('.auth-form');
    var inlineSwitches = document.querySelectorAll('.auth-inline-switch');
    var authMessage = document.getElementById('authMessage');
    var authMessageTimeout = null;

    if (authTabs.length && authForms.length) {
        var activateAuthForm = function(targetId) {
            authTabs.forEach(function(tab) {
                var isActiveTab = tab.getAttribute('data-target') === targetId;
                tab.classList.toggle('is-active', isActiveTab);
                tab.setAttribute('aria-selected', isActiveTab ? 'true' : 'false');
            });

            authForms.forEach(function(form) {
                var isActiveForm = form.id === targetId;
                form.classList.toggle('is-active', isActiveForm);
                if (isActiveForm) {
                    form.removeAttribute('hidden');
                    var firstInput = form.querySelector('input');
                    if (firstInput) {
                        window.requestAnimationFrame(function() {
                            firstInput.focus();
                        });
                    }
                } else if (!form.hasAttribute('hidden')) {
                    form.setAttribute('hidden', '');
                }
            });

            if (authMessage) {
                authMessage.textContent = '';
            }
        };

        var showAuthMessage = function(text) {
            if (!authMessage) {
                return;
            }
            if (authMessageTimeout) {
                window.clearTimeout(authMessageTimeout);
            }
            authMessage.textContent = text;
            authMessageTimeout = window.setTimeout(function() {
                authMessage.textContent = '';
                authMessageTimeout = null;
            }, 3200);
        };

        authTabs.forEach(function(tab) {
            tab.addEventListener('click', function() {
                var targetId = tab.getAttribute('data-target');
                if (targetId) {
                    activateAuthForm(targetId);
                }
            });
        });

        inlineSwitches.forEach(function(button) {
            button.addEventListener('click', function() {
                var targetId = button.getAttribute('data-target');
                if (targetId) {
                    activateAuthForm(targetId);
                }
            });
        });

        var initialTarget = 'loginForm';
        var hashTarget = (window.location.hash || '').replace('#', '').toLowerCase();
        if (hashTarget === 'register') {
            initialTarget = 'registerForm';
        }

        try {
            var searchParams = new URLSearchParams(window.location.search);
            var modeParam = (searchParams.get('mode') || '').toLowerCase();
            if (modeParam === 'register') {
                initialTarget = 'registerForm';
            }
        } catch (error) {
            // تجاهل أخطاء تحليل الرابط
        }

        activateAuthForm(initialTarget);

        authForms.forEach(function(form) {
            form.addEventListener('submit', function(event) {
                event.preventDefault();

                if (form.id === 'registerForm') {
                    var registerPassword = document.getElementById('registerPassword');
                    var registerConfirm = document.getElementById('registerConfirm');
                    if (registerPassword && registerConfirm && registerPassword.value !== registerConfirm.value) {
                        showAuthMessage('تأكد من تطابق كلمات المرور قبل المتابعة.');
                        registerConfirm.focus();
                        return;
                    }

                    var registerNameInput = document.getElementById('registerName');
                    var registerEmailInput = document.getElementById('registerEmail');
                    var submittedName = registerNameInput ? registerNameInput.value.trim() : '';
                    var submittedEmail = registerEmailInput ? registerEmailInput.value.trim() : '';

                    persistProfileData({
                        name: submittedName,
                        email: submittedEmail
                    });

                    showAuthMessage('تم إنشاء حسابك بنجاح، يمكنك تسجيل الدخول الآن.');
                    form.reset();
                    activateAuthForm('loginForm');
                    return;
                }

                if (form.id === 'loginForm') {
                    var loginEmailInput = document.getElementById('loginEmail');
                    var submittedLoginEmail = loginEmailInput ? loginEmailInput.value.trim() : '';
                    if (submittedLoginEmail) {
                        persistProfileData({ email: submittedLoginEmail });
                    }

                    // تعيين حالة تسجيل الدخول
                    try {
                        window.localStorage.setItem('triply-logged-in', 'true');
                    } catch (e) {}

                    showAuthMessage('تم تسجيل الدخول بنجاح، سيتم تحويلك الآن.');
                    window.setTimeout(function() {
                        window.location.href = 'index.html';
                    }, 800);
                    return;
                }

                showAuthMessage('تم إرسال النموذج بنجاح.');
                form.reset();
            });
        });
    }

    var scrollTopButton = document.querySelector('.scroll-top');
    if (scrollTopButton) {
        var toggleScrollButton = function() {
            scrollTopButton.classList.toggle('is-visible', window.scrollY > 280);
        };

        toggleScrollButton();
        window.addEventListener('scroll', toggleScrollButton, { passive: true });

        scrollTopButton.addEventListener('click', function() {
            var prefersReducedMotion = false;
            if (window.matchMedia) {
                prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            }

            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        });
    }
});
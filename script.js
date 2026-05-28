document.addEventListener("DOMContentLoaded", () => {
    const navbar = document.getElementById("mainNav");
    const navLinks = Array.from(document.querySelectorAll(".portfolio-link"));
    const revealItems = Array.from(document.querySelectorAll(".reveal"));
    const counters = Array.from(document.querySelectorAll("[data-count]"));
    const filterButtons = Array.from(document.querySelectorAll(".btn-filter"));
    const projectItems = Array.from(document.querySelectorAll(".project-item"));
    const contactForm = document.getElementById("contactForm");
    const backToTop = document.getElementById("backToTop");
    const copyEmailButton = document.getElementById("copyEmail");
    const copyEmailButtons = Array.from(document.querySelectorAll(".btn-copy-email"));
    const downloadCvButton = document.getElementById("downloadCv");
    const copyPortfolioLinkButton = document.getElementById("copyPortfolioLink");
    const currentYear = document.getElementById("currentYear");
    const toastElement = document.getElementById("portfolioToast");
    const toastMessage = document.getElementById("toastMessage");
    const navCollapseElement = document.getElementById("navbarPortfolio");
    const typedRole = document.getElementById("typedRole");
    const messageField = document.getElementById("message");
    const messageCounter = document.getElementById("messageCounter");
    const submitButton = document.getElementById("submitButton");
    const scrollProgressBar = document.getElementById("scrollProgressBar");
    const projectCount = document.getElementById("projectCount");
    const profilePhoto = document.getElementById("profilePhoto");

    const toast = toastElement ? new bootstrap.Toast(toastElement, { delay: 2600 }) : null;

    const showToast = message => {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = message;
        toast.show();
    };

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    if (profilePhoto) {
        const fallbackPhoto = profilePhoto.dataset.fallbackPhoto || "assets/profile-placeholder.svg";
        let photoCandidates = [];

        try {
            photoCandidates = JSON.parse(profilePhoto.dataset.photoCandidates || "[]");
        } catch (error) {
            photoCandidates = [];
        }

        const tryPhotoCandidate = index => {
            if (!Array.isArray(photoCandidates) || index >= photoCandidates.length) {
                profilePhoto.src = fallbackPhoto;
                profilePhoto.classList.remove("has-photo");
                return;
            }

            const candidate = photoCandidates[index];
            const probe = new Image();

            probe.onload = () => {
                profilePhoto.src = candidate;
                profilePhoto.classList.add("has-photo");
            };

            probe.onerror = () => tryPhotoCandidate(index + 1);
            probe.src = candidate;
        };

        tryPhotoCandidate(0);
    }

    const words = typedRole ? JSON.parse(typedRole.dataset.words || "[]") : [];

    if (typedRole && words.length) {
        let wordIndex = 0;
        let charIndex = 0;
        let deleting = false;

        const typeLoop = () => {
            const currentWord = words[wordIndex];

            if (!deleting) {
                charIndex += 1;
                typedRole.textContent = currentWord.slice(0, charIndex);

                if (charIndex === currentWord.length) {
                    deleting = true;
                    window.setTimeout(typeLoop, 1400);
                    return;
                }
            } else {
                charIndex -= 1;
                typedRole.textContent = currentWord.slice(0, charIndex);

                if (charIndex === 0) {
                    deleting = false;
                    wordIndex = (wordIndex + 1) % words.length;
                }
            }

            const speed = deleting ? 45 : 85;
            window.setTimeout(typeLoop, speed);
        };

        typedRole.textContent = "";
        typeLoop();
    }

    const updateNavbarState = () => {
        if (!navbar) return;
        navbar.classList.toggle("scrolled", window.scrollY > 24);
    };

    updateNavbarState();
    window.addEventListener("scroll", updateNavbarState, { passive: true });

    const updateScrollProgress = () => {
        if (!scrollProgressBar) return;

        const scrollTop = window.scrollY;
        const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;

        scrollProgressBar.style.width = `${Math.min(progress, 100)}%`;
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("revealed");
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.16
        });

        revealItems.forEach(item => revealObserver.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add("revealed"));
    }

    const animateCounter = counter => {
        const target = Number(counter.dataset.count || 0);
        const suffix = counter.dataset.suffix || "";
        const duration = 1400;
        const startTime = performance.now();

        const step = currentTime => {
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const value = Math.round(target * eased);
            counter.textContent = `${value}${suffix}`;

            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };

        window.requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
        const counterObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                animateCounter(entry.target);
                counterObserver.unobserve(entry.target);
            });
        }, {
            threshold: 0.6
        });

        counters.forEach(counter => counterObserver.observe(counter));
    } else {
        counters.forEach(animateCounter);
    }

    const updateProjectCount = () => {
        if (!projectCount) return;

        const visibleProjects = projectItems.filter(card => !card.classList.contains("is-hidden")).length;
        const label = visibleProjects === 1 ? "proyek" : "proyek";
        projectCount.textContent = `Menampilkan ${visibleProjects} ${label}`;
    };

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            const selected = button.dataset.filter || "all";

            filterButtons.forEach(item => item.classList.remove("active"));
            button.classList.add("active");

            projectItems.forEach(card => {
                const category = card.dataset.category || "";
                const shouldShow = selected === "all" || category === selected;

                card.classList.toggle("is-hidden", !shouldShow);
            });

            updateProjectCount();
        });
    });

    updateProjectCount();

    const sectionMap = navLinks
        .map(link => {
            const id = link.getAttribute("href");
            if (!id || !id.startsWith("#")) return null;

            const section = document.querySelector(id);
            if (!section) return null;

            return { link, section };
        })
        .filter(Boolean);

    const setActiveLink = () => {
        const scrollPosition = window.scrollY + 160;

        sectionMap.forEach(({ link, section }) => {
            const start = section.offsetTop;
            const end = start + section.offsetHeight;
            const isActive = scrollPosition >= start && scrollPosition < end;

            link.classList.toggle("active", isActive);
        });
    };

    setActiveLink();
    window.addEventListener("scroll", setActiveLink, { passive: true });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            if (!navCollapseElement || !navCollapseElement.classList.contains("show")) return;

            const collapse = bootstrap.Collapse.getOrCreateInstance(navCollapseElement);
            collapse.hide();
        });
    });

    const toggleBackToTop = () => {
        if (!backToTop) return;
        backToTop.classList.toggle("show", window.scrollY > 500);
    };

    toggleBackToTop();
    window.addEventListener("scroll", toggleBackToTop, { passive: true });

    backToTop?.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    const handleCopyEmail = async (el) => {
        const email = el?.dataset?.copy;
        if (!email) return;

        try {
            await navigator.clipboard.writeText(email);
            showToast("Alamat email berhasil disalin.");
        } catch (error) {
            showToast(`Silakan salin manual: ${email}`);
        }
    };

    copyEmailButton?.addEventListener("click", () => handleCopyEmail(copyEmailButton));
    copyEmailButtons.forEach(btn => btn.addEventListener("click", () => handleCopyEmail(btn)));

    downloadCvButton?.addEventListener("click", () => {
        const cvText = [
            "CV - SIHAD",
            "",
            "Nama: Sihad",
            "Peran: Frontend Enthusiast",
            "Fokus: HTML, CSS, JavaScript, Bootstrap, dan Tailwind CSS",
            "",
            "Ringkasan:",
            "Portfolio pribadi untuk mendokumentasikan identitas, skill, dan hasil project frontend.",
            "",
            "Skill:",
            "- HTML5",
            "- CSS3",
            "- JavaScript",
            "- Bootstrap 5",
            "- Tailwind CSS",
            "",
            "Project:",
            "- Website portfolio identitas",
            "- Dashboard data",
            "- Landing page",
            "",
            "Kontak:",
            "- Email: amsihad0@gmail.com",
            "- WhatsApp: +62 838-6916-6047",
            "",
            "Catatan:",
            "File ini adalah ringkasan CV sederhana dari halaman portfolio Sihad."
        ].join("\n");

        const blob = new Blob([cvText], { type: "text/plain;charset=utf-8" });
        const fileUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = fileUrl;
        link.download = "cv-sihad.txt";
        link.click();

        URL.revokeObjectURL(fileUrl);
        showToast("CV berhasil diunduh.");
    });

    copyPortfolioLinkButton?.addEventListener("click", async () => {
        const pageUrl = window.location.href;

        try {
            await navigator.clipboard.writeText(pageUrl);
            showToast("Link portfolio berhasil disalin.");
        } catch (error) {
            showToast("Gagal menyalin link portfolio.");
        }
    });

    const updateMessageCounter = () => {
        if (!messageField || !messageCounter) return;
        messageCounter.textContent = `${messageField.value.length}/300`;
    };

    updateMessageCounter();
    messageField?.addEventListener("input", updateMessageCounter);
    
        // Certificates: hide broken certificate thumbnails and add load/error handlers
        document.addEventListener('DOMContentLoaded', function () {
            var certThumbs = document.querySelectorAll('.cert-thumb');
            certThumbs.forEach(function (img) {
                // if image already failed to load (cached), check naturalWidth
                function hideIfBroken() {
                    if (!img.complete || img.naturalWidth === 0) {
                        img.classList.add('d-none');
                    }
                }

                img.addEventListener('error', function () {
                    img.classList.add('d-none');
                });

                img.addEventListener('load', function () {
                    // ensure visible when loaded
                    img.classList.remove('d-none');
                });

                // initial check
                setTimeout(hideIfBroken, 50);
            });
        });

    const formFields = contactForm
        ? Array.from(contactForm.querySelectorAll(".form-control, .form-select"))
        : [];

    formFields.forEach(field => {
        field.addEventListener("input", () => {
            if (field.checkValidity()) {
                field.classList.remove("is-invalid");
            }
        });

        field.addEventListener("change", () => {
            if (field.checkValidity()) {
                field.classList.remove("is-invalid");
            }
        });
    });

// Open certificate lightbox from card element
function openCertFromElement(cardEl) {
    if (!cardEl) return;
    var img = cardEl.querySelector('.cert-thumb');
    if (!img) return;
    var src = img.getAttribute('src');
    var title = img.dataset.title || img.alt || '';
    var organizer = img.dataset.organizer || '';
    var year = img.dataset.year || '';
    var verify = img.dataset.verify || '#';

    openCert(src, title, organizer, year, verify);
}

// openCert now accepts metadata and populates lightbox controls
function openCert(src, title, organizer, year, verify) {
    var modalEl = document.getElementById('certModal');
    if (!modalEl) return;
    var modalTitle = document.getElementById('certModalTitle');
    var modalMeta = document.getElementById('certModalMeta');
    var modalImage = document.getElementById('certModalImage');
    var downloadBtn = document.getElementById('certDownloadBtn');
    var openBtn = document.getElementById('certOpenBtn');
    var zoomBtn = document.getElementById('certZoomBtn');

    modalTitle.textContent = title || '';
    modalMeta.textContent = (organizer ? organizer + ' · ' : '') + (year || '');
    modalImage.src = src || '';
    modalImage.classList.remove('zoomed');
    downloadBtn.href = src || '#';
    openBtn.href = src || '#';

    // show bootstrap modal
    var certModal = new bootstrap.Modal(modalEl);
    certModal.show();

    // zoom toggle
    zoomBtn.onclick = function () {
        modalImage.classList.toggle('zoomed');
    };

    // keyboard navigation: left/right to toggle next/prev within gallery
    function keyHandler(e) {
        if (e.key === 'Escape') {
            certModal.hide();
        }
        // optionally implement left/right navigation later
    }

    document.addEventListener('keydown', keyHandler, { once: true });
}

    contactForm?.addEventListener("submit", event => {
        event.preventDefault();

        formFields.forEach(field => {
            field.classList.toggle("is-invalid", !field.checkValidity());
        });

        if (!contactForm.checkValidity()) {
            return;
        }

        const nameInput = document.getElementById("fullName");
        const emailInput = document.getElementById("email");
        const topicInput = document.getElementById("service");
        const notesInput = document.getElementById("budget");
        const messageInput = document.getElementById("message");

        const userName = nameInput?.value.trim() || "teman";
        const email = emailInput?.value.trim() || "";
        const topic = topicInput?.value.trim() || "";
        const notes = notesInput?.value.trim() || "";
        const msg = messageInput?.value.trim() || "";
        const defaultText = submitButton?.textContent || "Kirim Pesan";

        if (submitButton) {
            submitButton.textContent = "Mengirim...";
            submitButton.classList.add("is-submitting");
        }

        const subject = encodeURIComponent(`Pesan Portfolio: ${topic}`);
        const body = encodeURIComponent(`Nama: ${userName}\nEmail: ${email}\nTopik: ${topic}\nCatatan: ${notes}\n\nPesan:\n${msg}`);

        window.setTimeout(() => {
            window.location.href = `mailto:amsihad0@gmail.com?subject=${subject}&body=${body}`;
            showToast(`Pesan dari ${userName} telah diteruskan ke email.`);
            contactForm.reset();
            formFields.forEach(field => field.classList.remove("is-invalid"));
            updateMessageCounter();

            if (submitButton) {
                submitButton.textContent = defaultText;
                submitButton.classList.remove("is-submitting");
            }
        }, 800);
    });
});

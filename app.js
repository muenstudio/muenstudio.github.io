// Google Analytics init (moved out of inline script for strict CSP compliance)
window.dataLayer = window.dataLayer || [];
function gtag() { window.dataLayer.push(arguments); }
gtag('js', new Date());
if (location.hostname === 'muenstudio.github.io') gtag('config', 'G-JE53G6HM71');

document.addEventListener("DOMContentLoaded", () => {
  window.portfolioProjects = window.portfolioProjects || {};

  const homeView = document.getElementById("home-view");
  const servicesView = document.getElementById("services-view");
  const aboutView = document.getElementById("about-view");
  const contactView = document.getElementById("contact-view");
  const detailView = document.getElementById("detail-view");
  const gridContainer = document.getElementById("grid-container");

  const scriptLoads = new Map();
  function loadScript(src) {
    if (!scriptLoads.has(src)) {
      const loaded = new Promise(resolve => {
        const script = document.createElement("script");
        script.src = src;
        script.onload = resolve;
        script.onerror = () => {
          scriptLoads.delete(src);
          console.error("Could not load portfolio data:", src);
          resolve();
        };
        document.head.appendChild(script);
      });
      scriptLoads.set(src, loaded);
    }
    return scriptLoads.get(src);
  }

  function escapeHtml(str) {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderProjectsGrid() {
    gridContainer.innerHTML = "";
    const registry = window.portfolioProjectsRegistry || [];
    let renderedCount = 0;

    registry.forEach((slug) => {
      const project = window.portfolioProjects[slug];
      if (!project) return;
      renderedCount++;

      const titleKey = `project.${slug}.title`;
      const currentTranslation = window.translations && window.translations[window.currentLang || 'en'];
      const translatedTitle = (currentTranslation && currentTranslation[titleKey]) || project.title;

      const isPlaceholder = !!(currentTranslation && currentTranslation[titleKey]);

      const card = document.createElement("a");
      if (isPlaceholder) {
        card.href = "javascript:void(0)";
        card.style.cursor = "default";
      } else {
        card.href = `projects/${slug}/`;
        card.addEventListener("click", event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          window.location.hash = `project/${slug}`;
        });
      }
      card.className = "project-card";
      const coverImgFile = project.coverImage || project.images[0] || 'image1.webp';
      const hasThumbnail = window.projectPreviews?.[slug]?.cover === coverImgFile;
      const imgPath = `projects/${slug}/${hasThumbnail ? 'previews/cover-thumb.webp' : coverImgFile}`;
      
      card.innerHTML = `
        <div class="project-card-image-wrap">
          <img src="${escapeHtml(imgPath)}" alt="${escapeHtml([translatedTitle.trim(),window.projectCaptions?.[`projects/${slug}/${coverImgFile}`]].filter(Boolean).join(' · '))}" class="project-card-image" decoding="async" width="720" height="405" loading="${renderedCount === 1 ? 'eager' : 'lazy'}">
        </div>
        <div class="project-card-caption">
          ${escapeHtml(project.year)} | ${escapeHtml(translatedTitle.toLowerCase())}
        </div>
      `;
      gridContainer.appendChild(card);
    });

    if (renderedCount === 0) {
      gridContainer.innerHTML = `<div style="grid-column: 1/-1; padding: 5rem 0; font-size: 11px; color: #777;">no projects found in registry.</div>`;
    }
  }

  function updateActiveFilterUI() {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    const hash = window.location.hash || "#home";

    if (hash === "#project/project-12") {
      document.getElementById("nav-thesis")?.classList.add("active");
    } else if (hash === "#home" || hash === "" || hash.startsWith("#project/")) {
      document.getElementById("nav-home")?.classList.add("active");
    } else if (hash === "#services") {
      document.getElementById("nav-services")?.classList.add("active");
    } else if (hash === "#about") {
      document.getElementById("nav-about")?.classList.add("active");
    } else if (hash === "#contact") {
      document.getElementById("nav-contact")?.classList.add("active");
    }
  }

  function applyUserThemePreference() {
    const savedTheme = safeStorage.getItem("theme");
    const isDark = (savedTheme === "dark");
    if (isDark) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
    
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      const strings = window.translations && window.translations[window.currentLang || 'en'];
      if (strings) {
        themeToggle.textContent = isDark ? strings['theme.light'] : strings['theme.dark'];
      } else {
        themeToggle.textContent = isDark ? "light mode" : "dark mode";
      }
    }
    
    const toggleWrap = document.querySelector('.theme-toggle-wrap');
    if (toggleWrap) {
      toggleWrap.style.display = "";
    }
  }

  function router() {
    const hash = window.location.hash || "#home";
    const views = [homeView, servicesView, aboutView, contactView, detailView];

    // Always clean up project detail when navigating away
    if (!hash.startsWith("#project/")) {
      cleanupProjectDetail();
    }

    views.forEach(v => { if (v) { v.style.display = "none"; v.classList.remove("active"); } });

    // Scroll window to top on view change (fixes mobile scroll state preservation bugs)
    window.scrollTo(0, 0);

    // Apply forced dark-mode for thesis, otherwise restore user preference
    if (hash === "#project/project-12") {
      document.body.classList.add("dark-mode");
      const toggleWrap = document.querySelector('.theme-toggle-wrap');
      if (toggleWrap) {
        toggleWrap.style.display = "none";
      }
    } else {
      applyUserThemePreference();
    }

    if (hash === "#home" || hash === "") {
      homeView.style.display = "block";
      homeView.classList.add("active");
      renderProjectsGrid();
    } else if (hash === "#services") {
      servicesView.style.display = "block";
      servicesView.classList.add("active");
    } else if (hash === "#about") {
      aboutView.style.display = "block";
      aboutView.classList.add("active");
    } else if (hash === "#contact") {
      contactView.style.display = "block";
      contactView.classList.add("active");
    } else if (hash.startsWith("#project/")) {
      const slug = hash.replace("#project/", "");
      if (renderProjectDetail(slug)) {
        detailView.style.display = "";
        detailView.classList.add("active");
      } else {
        window.location.hash = "home";
      }
    }
    updateActiveFilterUI();
  }

  let scrollAnimFrame = null;
  let detailAbortController = null;

  function cleanupProjectDetail() {
    // Cancel any running scroll animation
    if (scrollAnimFrame) {
      cancelAnimationFrame(scrollAnimFrame);
      scrollAnimFrame = null;
    }
    // Abort all event listeners from previous project
    if (detailAbortController) {
      try { detailAbortController.abort(); } catch (e) { /* Safari <15 fallback */ }
      detailAbortController = null;
    }
    const scroller = document.getElementById("project-scroller");
    if (scroller) {
      scroller.innerHTML = "";
      scroller.classList.remove("vertical-scroller");
      // Reset the scroll position for Safari (Safari caches scroll position)
      scroller.scrollTop = 0;
      scroller.scrollLeft = 0;
    }
  }

  function renderProjectDetail(slug) {
    const project = window.portfolioProjects[slug];
    if (!project) return false;

    // Clean up any previous project detail state
    cleanupProjectDetail();

    const scroller = document.getElementById("project-scroller");
    if (slug === "project-12") {
      scroller.classList.add("vertical-scroller");
    } else {
      scroller.classList.remove("vertical-scroller");
    }
    const isMobile = window.innerWidth <= 900;

    // Create a new AbortController for this project's listeners
    detailAbortController = new AbortController();
    const signal = detailAbortController.signal;

    // Use DocumentFragment for batch DOM insertion (reduces reflows)
    const fragment = document.createDocumentFragment();

    const sizes = window.projectPreviews?.[slug]?.sizes || {};
    project.images.forEach((name, index) => {
      const original = `projects/${slug}/${name}`;
      const wrapper = document.createElement("a");
      wrapper.className = "project-image-wrapper";
      wrapper.href = original;

      const picture = document.createElement("picture");
      const img = document.createElement("img");
      img.className = "project-detail-image";
      img.alt = `${project.title.trim()} · ${window.projectCaptions?.[original] || 'Drawing '+(index+1)}`;
      img.loading = index === 0 ? "eager" : "lazy";
      img.decoding = "async";

      if (sizes[name]) {
        const [width, height] = sizes[name];
        wrapper.style.aspectRatio = `${width} / ${height}`;
        img.width = width;
        img.height = height;
        if (width > 960) {
          const mobile = document.createElement("source");
          mobile.media = "(max-width: 900px)";
          mobile.srcset = `projects/${slug}/previews/${name}`;
          picture.appendChild(mobile);
        }
      }
      img.src = original;
      picture.appendChild(img);
      wrapper.appendChild(picture);
      fragment.appendChild(wrapper);
    });

    scroller.appendChild(fragment);
    scroller.scrollLeft = 0;
    scroller.scrollTop = 0;

    let targetScroll = 0;
    
    const stopAnim = () => {
      if (scrollAnimFrame) {
        cancelAnimationFrame(scrollAnimFrame);
        scrollAnimFrame = null;
      }
    };

    stopAnim();

    // Only attach scroll physics on desktop (not needed on mobile vertical layout)
    if (!isMobile) {
      scroller.addEventListener('mousedown', stopAnim, { signal });
      scroller.addEventListener('pointerdown', stopAnim, { signal });

      // Sync targetScroll when user scrolls natively (trackpad, drag, etc.)
      scroller.addEventListener('scroll', function() {
        if (!scrollAnimFrame) {
          targetScroll = scroller.scrollLeft;
        }
      }, { signal, passive: true });
      
      // Smooth inertial scroll translation for standard mouse wheels
      scroller.addEventListener('wheel', function(e) {
        // Bypass completely if this is a vertical-scroller (e.g. project-12 thesis)
        if (scroller.classList.contains('vertical-scroller')) {
          return;
        }

        // Bypass completely if scrolling horizontally natively (trackpads/swipes)
        if (Math.abs(e.deltaX) > 0.5) {
          stopAnim();
          return;
        }

        // Only intercept vertical scroll wheel events to translate them to horizontal
        if (Math.abs(e.deltaY) > 0.5) {
          const getLiveMaxScroll = () => scroller.scrollWidth - scroller.clientWidth;
          const maxScroll = getLiveMaxScroll();
          if (maxScroll <= 0) return;

          e.preventDefault();
          
          if (!scrollAnimFrame) {
            targetScroll = scroller.scrollLeft;
          }
          
          targetScroll += e.deltaY * 0.8;
          targetScroll = Math.max(0, Math.min(targetScroll, maxScroll));
          
          const animate = () => {
            const current = scroller.scrollLeft;
            const liveMax = getLiveMaxScroll();
            targetScroll = Math.max(0, Math.min(targetScroll, liveMax));
            const diff = targetScroll - current;
            
            if (Math.abs(diff) > 0.5) {
              scroller.scrollLeft = current + diff * 0.12;
              scrollAnimFrame = requestAnimationFrame(animate);
            } else {
              scroller.scrollLeft = targetScroll;
              scrollAnimFrame = null;
            }
          };
          
          if (!scrollAnimFrame) {
            scrollAnimFrame = requestAnimationFrame(animate);
          }
        }
      }, { signal, passive: false });
    }

    return true;
  }

  gridContainer.innerHTML = `<div style="grid-column: 1/-1; padding: 5rem 0; font-size: 11px; color: #777;">loading portfolio...</div>`;
  // ==========================================================================
  // SAFE STORAGE WORKAROUND FOR CORS / FILE:// PROTOCOLS
  // ==========================================================================
  const safeStorage = {
    getItem(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        console.warn("Antigravity SafeStorage: Access to localStorage denied in this environment.", e);
        return null;
      }
    },
    setItem(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {
        console.warn("Antigravity SafeStorage: Access to localStorage denied in this environment.", e);
      }
    }
  };

  // ==========================================================================
  // MULTI-LANGUAGE (i18n) LOGIC
  // ==========================================================================
  
  function applyLanguage(lang) {
    const strings = window.translations && window.translations[lang];
    if (!strings) return;
    servicesView.lang = lang;
    
    // Apply all data-i18n elements
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (strings[key] !== undefined) {
        el.textContent = strings[key];
      }
    });

    // Apply localized input/textarea placeholders
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (strings[key] !== undefined) {
        el.setAttribute('placeholder', strings[key]);
      }
    });

    // Special: split comma-separated skills into dynamic pills
    document.querySelectorAll('[data-skills-pills]').forEach(el => {
      const key = el.getAttribute('data-skills-pills');
      if (strings[key] !== undefined) {
        el.innerHTML = '';
        strings[key].split(',').forEach(skill => {
          const pill = document.createElement('span');
          pill.className = 'skill-pill';
          pill.textContent = skill.trim();
          el.appendChild(pill);
        });
      }
    });
    
    // Special: theme toggle depends on current dark mode state
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      const isDark = document.body.classList.contains('dark-mode');
      themeToggle.textContent = isDark ? strings['theme.light'] : strings['theme.dark'];
    }
    
    // Update active lang indicator
    document.querySelectorAll('.lang-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-lang') === lang);
    });
    
    // Persist language safely
    safeStorage.setItem('lang', lang);
    window.currentLang = lang;

    // Re-render project grid to update localized project titles
    const homeView = document.getElementById("home-view");
    if (homeView?.classList.contains("active") && gridContainer.childElementCount && window.portfolioProjectsRegistry) {
      renderProjectsGrid();
    }
  }

  // Language selector event listeners
  document.querySelectorAll('.lang-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      applyLanguage(link.getAttribute('data-lang'));
    });
  });

  // ==========================================================================
  // DARK MODE LOGIC - DEFAULT IS LIGHT (SAVED TO STORAGE ON CLICK)
  // ==========================================================================
  
  applyUserThemePreference();
  
  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", (e) => {
      e.preventDefault();
      document.body.classList.toggle("dark-mode");
      const isDark = document.body.classList.contains("dark-mode");
      if (isDark) {
        safeStorage.setItem("theme", "dark");
      } else {
        safeStorage.setItem("theme", "light");
      }
      
      const strings = window.translations && window.translations[window.currentLang || 'en'];
      if (strings) {
        themeToggle.textContent = isDark ? strings['theme.light'] : strings['theme.dark'];
      } else {
        themeToggle.textContent = isDark ? "light mode" : "dark mode";
      }
    });
  }

  // ==========================================================================
  // QUOTE / INQUIRY FORM (WEB3FORMS AJAX)
  // ==========================================================================

  document.querySelectorAll('[data-quote-focus="true"]').forEach(btn => {
    btn.addEventListener('click', () => {
      setTimeout(() => {
        document.getElementById('qf-name')?.focus();
      }, 60);
    });
  });

  const quoteForm = document.getElementById("muen-quote-form");
  const quoteSubmitBtn = document.getElementById("qf-submit");
  const quoteStatus = document.getElementById("qf-status");

  if (quoteForm && quoteSubmitBtn && quoteStatus) {
    const serviceField = quoteForm.elements.namedItem("service");
    const requested = new URLSearchParams(location.search).get("service");
    const serviceOptions = new Map([
      ["family", "Simple Revit family"],
      ["cadmodel", "CAD or PDF to Revit"],
      ["facade", "Facade drawing"],
      ["training", "Revit and AI training"],
      ["scan", "Scan-to-BIM (E57/RCP to Revit)"],
      ["hbim", "Revit & HBIM Modeling"],
      ["revit", "Technical Detailing & Studio Overflow"]
    ]);
    if (location.hash === "#contact" && serviceOptions.has(requested)) {
      serviceField.value = serviceOptions.get(requested);
      const message = quoteForm.elements.namedItem("message");
      const area = Number(new URLSearchParams(location.search).get("area"));
      if (requested === "scan" && Number.isFinite(area) && area >= 0.01 && area <= 999999999) {
        const specs = quoteForm.elements.namedItem("specs");
        if (!specs.value) specs.value = area + " m² · ";
      }
      if (["scan","hbim","revit"].includes(requested) && new URLSearchParams(location.search).get("pilot") === "1" && !message.value) {
        const scope = { scan: "one room", hbim: "one historic opening", revit: "one marked-up sheet" };
        message.placeholder = "Pilot for " + scope[requested] + " — describe the area, survey coverage or markups here.";
        const pilot = document.createElement("input");
        pilot.type = "hidden";
        pilot.name = "pilot_scope";
        pilot.value = scope[requested];
        quoteForm.append(pilot);
        serviceField.addEventListener("change", () => {
          pilot.disabled = serviceField.value !== serviceOptions.get(requested);
        });
      }
    }

    let isSubmittingQuote = false;
    quoteForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSubmittingQuote) return;
      isSubmittingQuote = true;
      const strings = (window.translations && window.translations[window.currentLang || 'en']) || {};

      quoteStatus.classList.remove("visible", "error");
      quoteSubmitBtn.disabled = true;
      quoteSubmitBtn.textContent = strings["contact.form.sending"] || "Sending...";

      const formData = new FormData(quoteForm);
      const senderName = (formData.get("name") || "").toString().trim();
      const senderStudio = (formData.get("studio") || "").toString().trim();
      const senderService = (formData.get("service") || "Inquiry").toString().trim();
      const senderEmail = (formData.get("email") || "").toString().trim();

      formData.set("subject", `[muen.studio] ${senderService} — ${senderStudio ? `${senderName} (${senderStudio})` : senderName}`);
      if (senderEmail) {
        formData.set("replyto", senderEmail);
      }

      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Accept": "application/json" },
          body: formData
        });
        const data = await res.json();

        if (res.ok && data.success) {
          if (location.hostname === "muenstudio.github.io") {
            const category = [...serviceOptions].find(([, label]) => label === senderService);
            gtag("event", "generate_lead", {
              service_type: category?.[0] || (senderService === "CAD Drafting & Survey Documentation" ? "cad" : "general")
            });
          }
          quoteForm.reset();
          quoteStatus.textContent = strings["contact.form.success"] || "Thank you — your inquiry has been delivered.";
          quoteStatus.classList.add("visible");
        } else {
          throw new Error(data.message || "Submission failed");
        }
      } catch (err) {
        console.error("Form submission error:", err);
        quoteStatus.textContent = strings["contact.form.error"] || "Could not send automatically. Please email muenstudio.office@gmail.com directly.";
        quoteStatus.classList.add("visible", "error");
      } finally {
        isSubmittingQuote = false;
        quoteSubmitBtn.disabled = false;
        quoteSubmitBtn.textContent = strings["contact.form.submit"] || "Send Project Inquiry →";
      }
    });
  }

  // Initialize language (depends on dark-mode class being set first)
  const savedLang = safeStorage.getItem('lang') || 'en';
  applyLanguage(savedLang);

  async function routeToCurrentView() {
    const hash = window.location.hash;
    if (!hash || hash === "#home" || hash.startsWith("#project/")) {
      await loadScript("projects/projects-registry.js");
      if (window.location.hash !== hash) return;
      const registry = window.portfolioProjectsRegistry || [];
      const slug = hash.slice("#project/".length);
      const projects = hash.startsWith("#project/")
        ? registry.filter(id => id === slug)
        : registry;
      await Promise.all([
        loadScript("projects/preview-sizes.js"),
        loadScript("projects/captions.js"),
        ...projects.map(id => loadScript(`projects/${id}/project-data.js`)),
      ]);
      if (window.location.hash !== hash) return;
    }
    router();
  }

  window.addEventListener("hashchange", routeToCurrentView);
  routeToCurrentView();
});

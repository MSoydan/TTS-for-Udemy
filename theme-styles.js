// Kaynak: https://github.com/WyzrdX/udemy-theme-control (MIT) - lisans: LICENSE-udemy-theme-control.txt
(function (control) {
  // CSS-module prefix selectors intentionally survive Udemy's changing generated suffixes.
  const udThemeCSS = `
        html.ud-theme-enabled {
            /* Theme colors used throughout the extension.
               Component styles use these names so palettes can change in one place. */
            --ud-theme-page-background: #0e0e0e;
            --ud-theme-surface-background: #000000;
            --ud-theme-interactive-background-hover: #222222;
            --ud-theme-text-high-contrast: white;
            --ud-theme-text-primary: #f7f9fa;
            --ud-theme-text-secondary: #d1d7dc;
            --ud-theme-text-on-light-primary: #000000;
            --ud-theme-text-on-light-secondary: #595c73;
            --ud-theme-border-subtle: #303030;
            --ud-theme-accent: #a435f0;
          }

          /* Alternate theme palettes. */
          html.ud-theme-enabled[data-ud-theme="charcoal"] {
            --ud-theme-page-background: #1c1d1f;
            --ud-theme-surface-background: #2d2f31;
            --ud-theme-interactive-background-hover: #45484a;
            --ud-theme-text-high-contrast: #f7f9fa;
            --ud-theme-text-primary: #f7f9fa;
            --ud-theme-text-secondary: #d1d7dc;
            --ud-theme-border-subtle: #595c73;
            --ud-theme-accent: #a435f0;
          }

          html.ud-theme-enabled[data-ud-theme="pitch-black"] {
            --ud-theme-page-background: #000000;
            --ud-theme-surface-background: #0a0a0a;
            --ud-theme-interactive-background-hover: #1c1c1c;
            --ud-theme-text-high-contrast: #f7f9fa;
            --ud-theme-text-primary: #f7f9fa;
            --ud-theme-text-secondary: #cfd3d7;
            --ud-theme-border-subtle: #303030;
            --ud-theme-accent: #a435f0;
          }

          html.ud-theme-enabled[data-ud-theme="midnight"] {
            --ud-theme-page-background: #0f172a;
            --ud-theme-surface-background: #162033;
            --ud-theme-interactive-background-hover: #22304a;
            --ud-theme-text-high-contrast: #f1f5f9;
            --ud-theme-text-primary: #f1f5f9;
            --ud-theme-text-secondary: #cbd5e1;
            --ud-theme-border-subtle: #334155;
            --ud-theme-accent: #a435f0;
          }

          html.ud-theme-enabled[data-ud-theme="warm-night"] {
            --ud-theme-page-background: #1e1b18;
            --ud-theme-surface-background: #28231f;
            --ud-theme-interactive-background-hover: #3a312a;
            --ud-theme-text-high-contrast: #f5efe8;
            --ud-theme-text-primary: #f5efe8;
            --ud-theme-text-secondary: #d8cec3;
            --ud-theme-border-subtle: #51473e;
            --ud-theme-accent: #a435f0;
          }

          @scope (html.ud-theme-enabled) {
          /* Shared styles used across multiple Udemy pages. */
          div.footer-section, input, textarea, form, select, option,
          [toggle-id="filter-button"], .top-container.dark-background, .dark-background,
          .edit-profile-form--social-url-prefix--xfcxX.text-input-with-addons--addon--wB52-.edit-profile-form--social-url-prefix--xfcxX,
          span.file-uploader-module--fake-input--YBzeo,
          label.app--payment-setting--checkbox--dkNA2.ud-toggle-input-container.ud-text-sm,
          .ud-btn-icon-small,
          .ud-modal.modal-module--dialog--RY4TX.modal-module--default-size--NPjkt {
            background: var(--ud-theme-surface-background) !important;
            color: var(--ud-theme-text-high-contrast) !important;
          }

          main, [role="main"], [role="tabpanel"],
          .ud-container.user-manage-classic.ud-app-loader.ud-app-loaded, .ud-main-content, .ud-main-content form,
          .ProseMirror.rt-scaffolding, .rt-menu-bar, main form, [role="main"] form, footer,
          [data-purpose="context-menu-options"],
          .dropdown-module--menu---dCM1.dropdown-module--dropdown-menu--7Qc2I, .other-options-button-module--other-options-button--ZXQ1m.other-options-button-module--other-options-bottom-border--JYBoJ,
          .other-options-button-module--other-options-button--ZXQ1m, .ud-container.teach-page__container, .teach-page__pale-container.from-instructors--container--aloM4,
          .ud-search-form-autocomplete-suggestion-block-list-item:hover {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-high-contrast) !important;
          }

          :scope.ud-theme-header-enabled :is(header, .link-bar-module--categories--iqRvl, [data-testid="popover-render-content"] > div > div, a.ud-btn.ud-btn-medium.ud-btn-ghost.ud-heading-sm.link-bar-module--nav-button--pzzmv, ul.ud-unstyled-list.link-bar-module--subcategories--S53nt, .modal-language-selector-module--modal--58pzd.ud-modal.modal-module--dialog--RY4TX.modal-module--default-size--NPjkt, form.ud-search-form-autocomplete-input-group.ud-search-form-autocomplete-input-group-reversed ul),
          :scope.ud-theme-home-enabled :is([data-purpose="learning-reminder-banner"], .alert-banner_alert-banner__lcC4_, .alert-banner-module--alert-banner--38ZcQ, .my-courses__app, [data-client-side-render-only="CSR: ub_advertisement"], .wide-hero-banner-slide-module--content-box--wPFeP),
          :scope.ud-theme-course-landing-enabled [data-client-side-render-only="CSR: purchase_section"],
          :scope.ud-theme-player-enabled :is(.ud-accordion-panel-toggler, .lecture-bookmark-v2--content-container--hoogx, .app--row-content--wQEj-, .sidebar--sidebar-header--Ohywj, .layout--progress-bar--631bd, span.playback-rate--trigger-text--l7hqr, .transcript--autoscroll-wrapper--3ac1w, .ud-tabs-nav-buttons.tabs-module--tabs-nav-buttons--R48bp),
          :scope.ud-theme-qa-enabled :is(.main-route--left--XxVOp, .thread-list--thread-list-container--Gc-a9 > div, .message-list--messages--Tr3-K) {
            background: var(--ud-theme-surface-background) !important;
            color: var(--ud-theme-text-high-contrast) !important;
          }

          :scope.ud-theme-header-enabled :is([data-testid="browse-nav-list"], .ud-header-menu > div, .panel-menu-module--footer--mjYSO, .popover-module--popover--HrSFz.popover-module--popover-bottom--1ghkR, .popover-module--popover-bottom-arrow--QQttx),
          :scope.ud-theme-player-enabled :is(.lecture-bookmark-v2--content-container--hoogx, .text-viewer--scroll-container--nJpSq, .app--row-content--wQEj-, li.curriculum-item-link--curriculum-item--OVP5S, .layout--container--n8hk-, .layout--end-alert--E6j9D, .video-bookmark--video-add-bookmark-container--Sx8Ca, .transcript--transcript-panel--JLceZ, [class*="quiz-page-layout--container--"]),
          :scope.ud-theme-qa-enabled :is(.fs-exclude.message-list--message--9o4h7, .reply-form--form-container--4oFyn) {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-high-contrast) !important;
          }

          /* Let Udemy's component-specific text colors override this inherited default.
             This preserves contrast on semantic light backgrounds such as quiz feedback. */
          body, input, textarea, select, option {
            color: var(--ud-theme-text-high-contrast) !important;
          }

          * {
            border-color: var(--ud-theme-border-subtle) !important;
          }

          a[data-purpose="submit-button"] {
            border-color: var(--ud-theme-border-subtle);
          }
          }

          /* Header, Topic Categories, and header popups. */
          @scope (html.ud-theme-enabled.ud-theme-header-enabled) {
          header > a > img {
            filter: grayscale(1) invert(1) !important;
          }

          /* Text and icons in the header. */
          header[data-testid="udemy-header"] [class*="_header-btn-text_"],
          header[data-testid="desktop-header"] [class*="desktop-header-module--dropdown-button-text--"],
          header[data-testid="desktop-header"] [class*="link-bar-module--categories--"] [class*="link-bar-module--nav-button--"] {
            color: var(--ud-theme-text-primary) !important;
          }

          header[data-testid="desktop-header"] .js-header-button:not(:hover):not(:focus-visible):not(:active):not([aria-expanded="true"]):not([aria-disabled="true"]):not(.ud-btn-disabled) {
            color: var(--ud-theme-text-primary) !important;
          }

          header[data-testid="desktop-header"] .js-header-button
            :is([class*="desktop-header_dropdown-button-text__"], .ud-icon) {
            color: inherit !important;
          }

          header[data-testid="desktop-header"] [class*="explore-menu_try-ufb-dropdown-menu__"]
            .ud-block-list-item:not(:hover):not(:focus-visible):not(:active):not([aria-disabled="true"]):not(.ud-btn-disabled) {
            color: var(--ud-theme-text-primary) !important;
          }

          header[data-testid="desktop-header"] [class*="explore-menu_try-ufb-dropdown-menu__"]
            .ud-block-list-item .ud-block-list-item-content {
            color: inherit !important;
          }

          nav[aria-label="Topic Categories navigation"] [class*="link-bar-module--nav-button--"] span.ud-text-sm {
            color: var(--ud-theme-text-primary) !important;
          }

          nav[aria-label="Topic Categories navigation"] [class*="link-bar-module--nav-button--"]:hover span.ud-text-sm {
            color: var(--ud-theme-accent) !important;
          }

          header[data-testid="udemy-header"] [data-testid="typeahead-input"],
          header[data-testid="desktop-header"] [data-testid="search-input"] {
            color: var(--ud-theme-text-primary) !important;
          }

          header[data-testid="udemy-header"] [data-testid="typeahead-input"]::placeholder,
          header[data-testid="desktop-header"] [data-testid="search-input"]::placeholder {
            color: var(--ud-theme-text-secondary) !important;
          }

          header[data-testid="udemy-header"] [data-testid="header-search-typeahead"] .ud-icon,
          header[data-testid="desktop-header"] form:has([data-testid="search-input"]) .ud-icon {
            color: var(--ud-theme-text-secondary) !important;
          }

          .ud-theme-light-popup {
            --ud-popup-primary: var(--ud-theme-text-on-light-primary);
            --ud-popup-secondary: var(--ud-theme-text-on-light-secondary);
            color: var(--ud-popup-secondary) !important;
          }

          .ud-theme-dark-popup {
            --ud-popup-primary: var(--ud-theme-text-primary);
            --ud-popup-secondary: var(--ud-theme-text-secondary);
            color: var(--ud-popup-secondary) !important;
          }

          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            [class*="user-profile-dropdown-module--user-details--"] :is(.ud-heading-sm, .ud-heading-md),
          :is(.ud-theme-light-popup, .ud-theme-dark-popup) [class*="_profile-dropdown-name_"],
          :is(.ud-theme-light-popup, .ud-theme-dark-popup) [class*="_profile-dropdown-item_"],
          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            [class*="list-menu-module--section--"] .ud-block-list-item-content:not(:has([class*="language-selector-menu-item-module--current-language--"])),
          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            [class*="list-menu-module--section--"] .ud-block-list-item-content:not(:has([class*="language-selector-menu-item-module--current-language--"])) span,
          :is(.ud-theme-light-popup, .ud-theme-dark-popup) [class*="_section-heading-title_"] {
            color: var(--ud-popup-primary) !important;
          }

          .ud-theme-dark-popup [data-testid="header-menu"] a[data-purpose="course-title"] {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-testid="popup"].ud-theme-dark-popup :is(
            a[data-purpose="course-title"],
            a[data-purpose="program-title"]
          ) {
            color: var(--ud-theme-text-primary) !important;
          }

          .ud-theme-dark-popup :is(
            [class*="compact-course-progress-card_"][class*="course-info_"],
            [class*="compact-program-progress-card_"][class*="program-info_"]
          ) {
            color: var(--ud-theme-text-secondary) !important;
          }

          .ud-theme-dark-popup :is(
            [class*="compact-course-progress-card_"][class*="start-learning_"],
            [class*="compact-program-progress-card_"][class*="start-learning_"]
          ) {
            color: var(--ud-theme-accent) !important;
          }

          .ud-theme-light-popup [data-testid="header-menu"] a[data-purpose="course-title"] {
            color: var(--ud-theme-text-on-light-primary) !important;
          }

          .ud-theme-dark-popup [data-testid="header-menu"] .ud-block-list-item:not(:hover) .ud-block-list-item-content {
            color: var(--ud-theme-text-primary) !important;
          }

          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            :is([class*="user-profile-dropdown-module--email--"], [class*="_profile-dropdown-email_"]),
          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            :is([class*="user-profile-dropdown-module--email--"], [class*="_profile-dropdown-email_"]) span,
          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            [class*="language-selector-menu-item-module--current-language--"],
          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            [class*="language-selector-menu-item-module--current-language--"] span,
          :is(.ud-theme-light-popup, .ud-theme-dark-popup) [class*="panel-menu-module--item--"],
          :is(.ud-theme-light-popup, .ud-theme-dark-popup)
            [class*="compact-course-progress-card-module--course-info--"] {
            color: var(--ud-popup-secondary) !important;
          }

          [data-testid="browse-nav"] [class*="list-menu-module--heading--"],
          [data-testid="browse-nav"] [data-testid="browse-nav-item"] .ud-block-list-item-content {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-testid="browse-nav"] [data-testid="browse-nav-item"] .ud-icon {
            color: var(--ud-theme-text-secondary) !important;
          }
          }

          @scope (html.ud-theme-enabled) {
          main .ud-heading-xs, .ud-search-form-autocomplete-suggestion-block-list-item:hover {
            color: var(--ud-theme-text-on-light-primary)!important;
          }
          }

          /* Course player. */
          @scope (html.ud-theme-enabled.ud-theme-player-enabled) {
          [class*="quiz-page-layout--container--"] [data-purpose="safely-set-inner-html:question-list:prompt-plain-text"],
          [class*="quiz-page-layout--container--"] [data-purpose="safely-set-inner-html:rich-text-viewer:html"],
          [data-purpose="item-title"], [class*="curriculum-item-link--curriculum-item--"] {
            color: var(--ud-theme-text-high-contrast) !important;
          }

          [data-purpose^="section-panel-"] [data-purpose="section-heading"] .ud-accordion-panel-title,
          [data-purpose^="section-panel-"] [data-purpose="section-heading"] .ud-icon {
            color: var(--ud-theme-text-high-contrast) !important;
          }
          }

          /* Q&A and AI Assistant. */
          @scope (html.ud-theme-enabled.ud-theme-qa-enabled) {
          [class*="banner-module--banner--"][class*="banner-module--accent--"],
          [class*="banner-module--banner--"][class*="banner-module--accent--"] .ud-heading-md,
          [class*="banner-module--banner--"][class*="banner-module--accent--"] .ud-text-sm {
            color: var(--ud-theme-text-on-light-primary) !important;
          }
          }

          /* Home page. */
          @scope (html.ud-theme-enabled.ud-theme-home-enabled) {
          /* The public Home page uses its own root instead of a main element. */
          .root-content:has(> [data-purpose="lohp-page"]),
          [data-purpose="lohp-page"] {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="user-occupation-header-module--header-wrapper--"] {
            background-color: var(--ud-theme-page-background) !important;
          }

          [class*="user-occupation-header-module--header-wrapper--"] .ud-heading-xl,
          [class*="user-occupation-header-module--header-wrapper--"] [aria-label="subheader"] {
            color: var(--ud-theme-text-high-contrast) !important;
          }

          [data-purpose="my-learning-unit-header"],
          [data-testid="my-learning-unit-header"],
          [class*="lecture-progress-card--course-title--"],
          [data-purpose="lecture-title"],
          .my-learning-wrapper [class*="lecture-progress-card_"][class*="course-title_"],
          .my-learning-wrapper [data-testid="lecture-title"],
          [class*="course-unit-module--course-card--"] [data-purpose="course-title-url"],
          [class*="course-unit-module--course-card--"] [data-purpose="course-title-url"] a,
          #course-recommendations-section > .ud-heading-serif-xxl,
          #course-recommendations-section [data-purpose^="discovery-unit-"],
          #course-recommendations-section [data-purpose="course-title-url"],
          #course-recommendations-section [data-purpose="course-title-url"] a,
          #course-recommendations-section [data-purpose="course-price-text"] {
            color: var(--ud-theme-text-high-contrast) !important;
          }

          #course-recommendations-section [class*="popular-topics-unit_topic-tag__"]:not(:hover):not(:focus-visible):not(:active) {
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="course-unit-module--course-card--"] [data-purpose="safely-set-inner-html:course-card:visible-instructors"],
          [class*="course-unit-module--course-card--"] [class*="course-card-ratings-module--reviews-text--"],
          .my-learning-wrapper [data-testid="progress-text"],
          #course-recommendations-section [data-purpose="safely-set-inner-html:course-card:visible-instructors"],
          #course-recommendations-section [data-purpose="course-description"],
          #course-recommendations-section [data-purpose="reviews"],
          #course-recommendations-section [data-purpose="course-old-price-text"] {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="take-assessment-card"] {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="take-assessment-card"] [data-purpose="title-link"],
          [class*="single-course-unit-module--course-title--"] {
            color: var(--ud-theme-text-high-contrast) !important;
          }

          [data-purpose="take-assessment-card"] [class*="take-assessment-card--info-content--"] {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="take-assessment-card"]:hover {
            background-color: var(--ud-theme-interactive-background-hover) !important;
          }

          [class*="single-course-unit-module--container--"]:hover {
            background-color: var(--ud-theme-interactive-background-hover) !important;
          }

          [class*="lecture-progress-card--lecture-progress-card--"]:hover {
            background-color: var(--ud-theme-interactive-background-hover) !important;
          }

          [class*="single-course-unit-module--course-headline--"],
          [class*="single-course-unit-module--instructor-titles--"],
          [class*="single-course-unit-module--course-meta-info--"],
          [class*="single-course-unit-module--reviews-text--"] {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-testid="course-details-content"],
          [data-testid="course-details-content"] [data-testid="quick-view-box-title"],
          [data-testid="course-details-content"] [data-testid="quick-view-box-headline"],
          [data-testid="course-details-content"] [data-testid="quick-view-box-objective"],
          [data-testid="course-details-content"] [class*="course-details-quick-view-box-module--headline--"],
          [data-testid="course-details-content"] [class*="course-details-quick-view-box-module--objectives--"] {
            color: var(--ud-theme-text-high-contrast) !important;
          }

          [data-testid="course-details-content"] [class*="course-details-quick-view-box-module--updated--"],
          [data-testid="course-details-content"] [class*="course-details-quick-view-box-module--stats--"] {
            color: var(--ud-theme-text-secondary) !important;
          }
          }

          @scope (html.ud-theme-enabled.ud-theme-course-landing-enabled) {
          /* Course landing page. */
          [class*="course-landing-page-module"][class*="layout-container"],
          [class*="course-landing-page-module"][class*="body-container"],
          [class*="course-landing-page-module"][class*="body-container"] > :has(> [class*="course-body-content-module"]),
          [class*="course-body-content-module"] {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="what-you-will-learn-module"]:has(> .ud-heading-xl) {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
          }

          [class*="what-you-will-learn-module"] :is(.ud-heading-xl, [data-purpose="objective"]) {
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="what-you-will-learn-module"] [data-purpose="objective"] .ud-icon {
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="course-body-content-module"] [class*="related-topics-module"] {
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="course-body-content-module"] [class*="related-topics-module"] + .ud-unstyled-list a {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="course-body-content-module"] [class*="related-topics-module"] + .ud-unstyled-list a:hover,
          [class*="course-body-content-module"] [class*="related-topics-module"] + .ud-unstyled-list a:focus-visible {
            color: var(--ud-theme-accent) !important;
          }

          [data-testid="course-includes"] {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-testid="course-includes"] .ud-heading-xl {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-testid="course-includes"] :is(
            .ud-block-list-item-content,
            .ud-text-sm,
            .ud-text-md,
            .ud-icon
          ) {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="enrollment-box"],
          [class*="course-landing-page-module"][class*="sidebar-container"],
          [class*="course-landing-page-module"][class*="sidebar-container"] > *,
          [class*="course-sidebar-container-module"] :is(
            [class*="collapsible-purchase-section-module--panel--"],
            [class*="collapsible-purchase-section-module"][class$="__panel"],
            [class*="collapsible-purchase-section-module--radio-controlled-content--"],
            [class*="collapsible-purchase-section-module"][class$="__radio-controlled-content"]
          ),
          [class*="course-sidebar-container-module"][class*="collapsible-container"] {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="enrollment-box"] :is(.ud-heading-xl, .ud-heading-lg, .ud-heading-md),
          [class*="course-sidebar-container-module"] [class*="collapsible-title"] {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-purpose="enrollment-box"] :is(.ud-text-sm, .ud-icon, .ud-block-list-item-content),
          [class*="course-sidebar-container-module"] :is(.ud-text-sm, .ud-icon, .ud-block-list-item-content) {
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="course-sidebar-container-module"] [class*="course-includes-module"] :is(
            .ud-block-list-item-content,
            .ud-text-sm,
            .ud-text-md,
            .ud-icon
          ) {
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="course-sidebar-container-module"] [class*="course-includes-module"] :is(
            .ud-heading-xl,
            .ud-heading-lg,
            .ud-heading-md
          ) {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-purpose="course-curriculum"] {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-primary) !important;
          }

          [data-purpose="course-curriculum"] :is(
            [data-purpose="curriculum-header"],
            .ud-accordion-panel-title,
            .ud-block-list-item-content
          ) {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-purpose="course-curriculum"] :is(
            [data-testid="curriculum-stats"],
            [data-purpose="section-content-stats"],
            [data-testid="lecture-description"],
            .ud-icon
          ) {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="course-curriculum"] .ud-accordion-panel-toggler,
          [data-purpose="course-curriculum"] .ud-accordion-panel-content {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
          }

          [data-purpose="course-curriculum"] [data-purpose="expand-toggle"] {
            color: var(--ud-theme-accent) !important;
          }

          [class*="course-body-content-module"] [data-purpose="requirements-title"] {
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="course-body-content-module"] [data-purpose="requirements-title"] ~ :is(ul, ol) {
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="course-body-content-module"] [data-purpose="course-description"] {
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="course-body-content-module"] [data-purpose="course-description"] :is(
            [data-purpose="description-title"],
            [data-purpose="safely-set-inner-html:description:description"],
            [data-purpose="target-audience"],
            p,
            li,
            strong,
            h2,
            h3
          ) {
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="course-body-content-module"] [data-purpose="course-description"] a,
          [class*="course-body-content-module"] [data-purpose="course-description"] button {
            color: var(--ud-theme-accent) !important;
          }

          [class*="students-also-bought-module"]:has(> .ud-heading-xl) {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="students-also-bought-module"] :is(.ud-heading-xl, .ud-heading-lg),
          [class*="students-also-bought-module"] a.ud-link-neutral {
            color: var(--ud-theme-text-primary) !important;
          }

          [class*="students-also-bought-module"] .ud-text-sm {
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="instructor-list-module"] {
            color: var(--ud-theme-text-primary) !important;
          }

          :is(
            [class*="instructor-card-module--instructor-card--"],
            [class*="instructor-card-module"][class*="__instructor-card"]
          ) {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
            color: var(--ud-theme-text-secondary) !important;
          }

          [class*="instructor-card-module"] [class*="instructor-name"] {
            color: var(--ud-theme-accent) !important;
          }

          [class*="instructor-card-module"] [class*="instructor-title"],
          [class*="instructor-description-module"],
          [class*="instructor-card-module"] [data-purpose="description-content"] {
            color: var(--ud-theme-text-secondary) !important;
          }

          [data-purpose="reviews"] {
            background-color: var(--ud-theme-page-background) !important;
            color: var(--ud-theme-text-primary) !important;
          }

          [data-purpose="reviews"] [class*="review-module"][class*="review-container"] {
            background-color: var(--ud-theme-page-background) !important;
            border-color: var(--ud-theme-border-subtle) !important;
          }

          [data-purpose="reviews"] :is(.ud-heading-xl, .ud-heading-md, [class*="review-content-body"]) {
            color: var(--ud-theme-text-primary) !important;
          }

          [data-purpose="reviews"] [class*="time-since"] {
            color: var(--ud-theme-text-secondary) !important;
          }
          }

          /* Course player quiz feedback. */
          @scope (html.ud-theme-enabled.ud-theme-player-enabled) {
          [class*="mc-quiz-answer--correct--"],
          [class*="mc-quiz-answer--correct--"] [data-purpose="safely-set-inner-html:rich-text-viewer:html"] {
            color: var(--ud-theme-text-on-light-primary) !important;
          }
          }

          /* Course landing purchase button. */
          @scope (html.ud-theme-enabled.ud-theme-course-landing-enabled) {
          [data-purpose="buy-this-course-button"], [data-purpose="buy-this-course-button"] span.ud-btn-label {
            background-color: var(--ud-theme-surface-background) !important;
            border: solid 1px var(--ud-theme-accent);
          }
          }

          /* Keep the course player logo in its original colors. */
          @scope (html.ud-theme-enabled.ud-theme-player-enabled) {
          .header--header--g2QGk img {
            filter: none !important;
          }
          }

          /* Keep inherited Q&A hover backgrounds from covering feedback colors. */
          @scope (html.ud-theme-enabled.ud-theme-qa-enabled) {
          .question-list-question--question-wrapper--sdKgP:hover {
            background-color: inherit !important;
          }
          }

          /* Course player hover and current-item states. */
          @scope (html.ud-theme-enabled.ud-theme-player-enabled) {
          [class*="mc-quiz-answer--answer--"]:not([class*="mc-quiz-answer--correct--"]):hover {
            background-color: var(--ud-theme-interactive-background-hover) !important;
            color: var(--ud-theme-text-high-contrast) !important;
          }

          .curriculum-item-link--curriculum-item--OVP5S > .item-link:hover,
          .curriculum-item-link--curriculum-item--OVP5S.curriculum-item-link--is-current--2mKk4 > .item-link,
          .ribbon-module--ribbon--vVul-.ud-heading-xs {
            background-color: var(--ud-theme-interactive-background-hover) !important;
          }
          }

          /* Q&A thread hover and selected states. */
          @scope (html.ud-theme-enabled.ud-theme-qa-enabled) {
          .thread-list--thread--iQxUo.thread-list--active--k-pEa,
          .thread-list--thread--iQxUo:hover {
            background-color: var(--ud-theme-interactive-background-hover) !important;
          }
          }

          /* Shared checked controls. */
          @scope (html.ud-theme-enabled) {
          .ud-real-toggle-input:checked ~ .ud-fake-toggle-checkbox {
            background-color: var(--ud-theme-accent) !important;
          }
          }

          /* Fade the course player sidebar edge into the themed surface. */
          @scope (html.ud-theme-enabled.ud-theme-player-enabled) {
            .sidebar--close-btn-container--rq9SW {
            background: linear-gradient(to left, var(--ud-theme-surface-background) 75%, rgba(255, 255, 255, 0))!important;
          }
          }
      `;

  function ensure() {
    let styleElement = document.getElementById("extension-custom-css");
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.id = "extension-custom-css";
      (document.head || document.documentElement).appendChild(styleElement);
    }
    styleElement.textContent = udThemeCSS;
  }

  control.styles = Object.freeze({ ensure });
})(globalThis.UdemyThemeControl ||= {});


/* ==========================================================================
   Various functions that we want to use within the template
   ========================================================================== */

/*jslint es6 */
'use strict';

// Constants for CDNs
const PLOTLY_URL = "https://cdn.jsdelivr.net/npm/plotly.js@3.6.0/dist/plotly.min.js";
const MERMAID_URL = "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";

/* ==========================================================================
   THEME MANAGEMENT
   ========================================================================== */

// Determine the computed theme.
// Light mode is the default across all devices.
// Dark mode is enabled only when explicitly selected.
function determineComputedTheme() {
  let themeSetting = localStorage.getItem("theme");

  if (themeSetting !== "dark" && themeSetting !== "light") {
    themeSetting = "light";
  }

  return themeSetting;
}

// Apply the selected theme.
function setTheme(theme) {
  const use_theme = theme || determineComputedTheme();

  if (use_theme === "dark") {
    $("html").attr("data-theme", "dark");
    $("#theme-icon").removeClass("fa-sun").addClass("fa-moon");
  } else {
    $("html").removeAttr("data-theme");
    $("#theme-icon").removeClass("fa-moon").addClass("fa-sun");
  }
}

// Toggle the theme manually.
function toggleTheme() {
  const current_theme = $("html").attr("data-theme");
  const new_theme = current_theme === "dark" ? "light" : "dark";

  localStorage.setItem("theme", new_theme);

  setTheme(new_theme);

  redrawPlotly();
}

/* ==========================================================================
   MERMAID INTEGRATION
   ========================================================================== */

// Load Mermaid only when Mermaid code blocks exist.
let mermaidElements = document.querySelectorAll("pre>code.language-mermaid");

if (mermaidElements.length > 0) {
  document.addEventListener("readystatechange", function() {

    if (document.readyState !== "complete") {
      return;
    }

    // Append the Mermaid module to the DOM.
    const moduleScript = document.createElement('script');

    moduleScript.type = 'module';

    moduleScript.textContent = `
      import mermaid from '${MERMAID_URL}';
      mermaid.initialize({startOnLoad:true, theme:'default'});
      await mermaid.run({querySelector:'code.language-mermaid'});
    `;

    document.body.appendChild(moduleScript);
  });
}

/* ==========================================================================
   PLOTLY INTEGRATION
   ========================================================================== */

// Read Plotly data from code blocks and render charts.
let plotlyElements = document.querySelectorAll("pre>code.language-plotly");

if (plotlyElements.length > 0) {

  document.addEventListener("readystatechange", function() {

    if (document.readyState !== "complete") {
      return;
    }

    // Load Plotly from CDN.
    const script = document.createElement('script');

    script.src = PLOTLY_URL;
    script.async = true;

    // Render charts after Plotly loads.
    script.onload = function() {

      plotlyElements.forEach(function(elem) {

        let jsonData = JSON.parse(elem.textContent);

        elem.parentElement.classList.add("hidden");

        let chartElement = document.createElement("div");

        elem.parentElement.after(chartElement);

        const theme = determineComputedTheme() === "dark"
          ? plotlyDarkLayout
          : plotlyLightLayout;

        if (jsonData.layout) {
          jsonData.layout.template =
            jsonData.layout.template
              ? { ...theme, ...jsonData.layout.template }
              : theme;
        } else {
          jsonData.layout = { template: theme };
        }

        Plotly.react(chartElement, jsonData.data, jsonData.layout);

      });
    };

    document.head.appendChild(script);

  });
}

// Redraw Plotly charts when the theme changes.
function redrawPlotly() {

  if (typeof Plotly === "undefined") {
    return;
  }

  plotlyElements.forEach(function(elem) {

    let jsonData = JSON.parse(elem.textContent);

    let chartElement = $(elem).parent().next().get(0);

    if (!chartElement) {
      return;
    }

    const theme = determineComputedTheme() === "dark"
      ? plotlyDarkLayout
      : plotlyLightLayout;

    if (jsonData.layout) {
      jsonData.layout.template =
        jsonData.layout.template
          ? { ...theme, ...jsonData.layout.template }
          : theme;
    } else {
      jsonData.layout = { template: theme };
    }

    Plotly.react(chartElement, jsonData.data, jsonData.layout);

  });
}

/* ==========================================================================
   PAGE INITIALISATION
   ========================================================================== */

$(document).ready(function () {

  // Move heading permalinks after headings.
  document.querySelectorAll(
    ":is(.page__content, .archive) :is(h1, h2, h3, h4, h5, h6)[id]"
  ).forEach(heading => {

    const link = heading.firstElementChild;

    if (
      link &&
      link.matches("a[href^='#']:empty") &&
      link.getAttribute("href") === "#" + heading.id
    ) {
      link.classList.add("heading-permalink");
      link.setAttribute("aria-label", "Permalink");
      heading.appendChild(link);
    }

  });

  // SCSS SETTINGS.
  const scssLarge = 925;
  const scssMastheadHeight = 70;

  /* ------------------------------------------------------------------------
     THEME INITIALISATION
     ------------------------------------------------------------------------ */

  // Apply saved preference or default to light mode.
  setTheme();

  // Do not automatically follow the operating system's theme.
  // Users can manually switch using the theme toggle.

  // Enable the theme toggle.
  $('#theme-toggle').on('click', toggleTheme);

  /* ------------------------------------------------------------------------
     STICKY FOOTER
     ------------------------------------------------------------------------ */

  var didResize = false;

  var bumpIt = function () {

    $("body").css("padding-bottom", "0");

    $("body").css(
      "margin-bottom",
      $(".page__footer").outerHeight(true)
    );

  };

  $(window).resize(function () {
    didResize = true;
  });

  setInterval(function () {

    if (didResize) {

      didResize = false;

      bumpIt();

    }

  }, 250);

  bumpIt();

  /* ------------------------------------------------------------------------
     FOLLOW MENU DROPDOWN
     ------------------------------------------------------------------------ */

  $(".author__urls-wrapper button").on("click", function () {

    $(".author__urls").fadeToggle("fast", function () { });

    $(".author__urls-wrapper button").toggleClass("open");

  });

  /* ------------------------------------------------------------------------
     RESTORE FOLLOW MENU ON WINDOW RESIZE
     ------------------------------------------------------------------------ */

  jQuery(window).on('resize', function () {

    if (
      $('.author__urls.social-icons').css('display') == 'none' &&
      $(window).width() >= scssLarge
    ) {

      $(".author__urls").css('display', 'block');

    }

  });

});

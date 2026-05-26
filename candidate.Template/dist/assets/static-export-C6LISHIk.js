import{ci as k,cj as x,ck as f,cl as v}from"./index-Bo9Kdv8S.js";const y={"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;","'":"&#39;"},n=t=>String(t??"").replace(/[<>&"']/g,e=>y[e]);function $(t){const e=[];for(const[a,o]of Object.entries(t)){if(o==null||o==="")continue;const r=a.replace(/[A-Z]/g,i=>"-"+i.toLowerCase());e.push(`${r}: ${typeof o=="number"?o+"px":o}`)}return e.join("; ")}function w(t,e="desktop"){return Math.max(1,Math.min(12,t.columns||12))}function S(t){return{gridColumn:`span ${w(t)}`,backgroundColor:t.backgroundGradient?void 0:t.backgroundColor,backgroundImage:t.backgroundGradient,color:t.textColor,padding:t.padding,margin:t.margin,borderRadius:t.borderRadius,fontSize:t.fontSize,fontWeight:t.fontWeight,textAlign:t.textAlign,letterSpacing:t.letterSpacing,lineHeight:t.lineHeight,textTransform:t.textTransform,maxWidth:t.maxWidth,width:t.width,height:t.type==="spacer"?t.height:void 0,minHeight:t.minHeight,opacity:t.opacity,border:t.borderWidth?`${t.borderWidth} ${t.borderStyle||"solid"} ${t.borderColor||"#e5e7eb"}`:void 0,boxShadow:t.boxShadow,whiteSpace:t.type==="heading"||t.type==="paragraph"?"pre-line":void 0,gap:t.gap}}function u(t){if(t.hidden)return"";const e=t.type,a=$(S(t)),o=t.cssClass||"";if(e==="heading"){const r=t.tag||"h2";return`<${r} style="${a}" class="${o}">${n(t.content||"Heading")}</${r}>`}if(e==="paragraph")return`<p style="${a}" class="${o}">${n(t.content||"")}</p>`;if(e==="quote")return`<blockquote style="${a}; border-left: 3px solid currentColor; padding-left: 20px; font-style: italic" class="${o}">${n(t.content||"")}</blockquote>`;if(e==="list"){const r=(t.content||"").split(`
`).filter(Boolean);return`<ul style="${a}" class="${o}">${r.map(i=>`<li>${n(i)}</li>`).join("")}</ul>`}if(e==="link")return`<a href="${n(t.href||"#")}" target="${n(t.target||"_self")}" style="${a}" class="${o}">${n(t.content||"Link")}</a>`;if(e==="button")return`<a href="${n(t.href||"#")}" target="${n(t.target||"_self")}" class="tk-btn tk-btn-${n(t.buttonVariant||"primary")} tk-btn-${n(t.buttonSize||"md")} ${o}" style="${a}">${n(t.content||"Button")}</a>`;if(e==="image"){const r=f(t.src)||t.src||"";return r?`<img src="${n(r)}" alt="${n(t.alt||"")}" style="${a}; object-fit: ${n(t.objectFit||"cover")}; object-position: ${n(t.objectPosition||"center")}; width: 100%; height: ${n(t.height||"auto")}" class="${o}" loading="lazy" />`:`<div style="${a}; min-height: 120px; background: linear-gradient(135deg, #f3f4f6, #e5e7eb)"></div>`}if(e==="video"&&t.src)return`<div style="${a}"><iframe src="${n(t.src)}" style="width: 100%; height: ${n(t.height||"400px")}; border: 0" allowfullscreen></iframe></div>`;if(e==="map"&&t.src)return`<div style="${a}"><iframe src="${n(t.src)}" style="width: 100%; height: ${n(t.height||"300px")}; border: 0"></iframe></div>`;if(e==="divider")return`<hr style="${a}; border: 0; border-top: 1px solid ${n(t.borderColor||"#e5e7eb")}; margin: 16px 0" />`;if(e==="spacer")return`<div style="height: ${n(t.height||"48px")}"></div>`;if(e==="icon")return`<span style="${a}; display: inline-block; font-size: ${n(t.fontSize||"24px")}; color: ${n(t.textColor||"currentColor")}">★</span>`;if(e==="html")return`<div style="${a}" class="${o}">${v(t.content||"")}</div>`;if(e==="tabs-block"){const r=t.children||[],i=[];for(let d=0;d<r.length;d+=2)i.push({label:r[d],content:r[d+1]});const c=Math.max(0,Math.min(t.activeIndex??0,i.length-1)),s=i.map((d,m)=>`<button type="button" class="tk-tab${m===c?" active":""}" data-tab="${m}">${d.label?u(d.label):""}</button>`).join(""),l=i.map((d,m)=>`<div class="tk-tab-panel${m===c?" active":""}" data-panel="${m}">${d.content?u(d.content):""}</div>`).join("");return`<div style="${a}" class="tk-tabs ${o}"><div class="tk-tab-list">${s}</div><div class="tk-tab-content">${l}</div></div>`}if(e==="accordion"){const r=t.children||[],i=[];for(let s=0;s<r.length;s+=2)i.push({q:r[s],a:r[s+1]});const c=i.map((s,l)=>`<details class="tk-acc-item"${l===0?" open":""}><summary>${s.q?u(s.q):""}<span class="tk-acc-icon">▾</span></summary><div class="tk-acc-body">${s.a?u(s.a):""}</div></details>`).join("");return`<div style="${a}" class="tk-accordion ${o}">${c}</div>`}if(e==="carousel"){const r=t.children||[],i=r.map(s=>`<div class="tk-slide">${u(s)}</div>`).join(""),c=r.map((s,l)=>`<button type="button" class="tk-dot${l===0?" active":""}" data-slide="${l}" aria-label="Go to slide ${l+1}"></button>`).join("");return`<div style="${a}" class="tk-carousel ${o}"><button type="button" class="tk-car-prev" aria-label="Previous">‹</button><div class="tk-car-track" style="gap: ${n(t.gap||"16px")}">${i}</div><button type="button" class="tk-car-next" aria-label="Next">›</button><div class="tk-car-dots">${c}</div></div>`}if(e==="countdown"){const r=parseInt(t.content||"24",10)||24;return`<div style="${a}" class="tk-countdown" data-hours="${r}"><div class="tk-cd-cells"><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="d">00</span><span class="tk-cd-l">Days</span></div><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="h">00</span><span class="tk-cd-l">Hours</span></div><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="m">00</span><span class="tk-cd-l">Min</span></div><div class="tk-cd-cell"><span class="tk-cd-n" data-cd="s">00</span><span class="tk-cd-l">Sec</span></div></div></div>`}if(j(e)){const r=`display: grid; grid-template-columns: repeat(12, 1fr); gap: ${n(t.gap||"16px")}`,i=(t.children||[]).map(u).join("");let c="div";return e==="section"?c="section":e==="navbar"?c="nav":e==="footer"&&(c="footer"),`<${c} style="${a}; ${r}" class="tk-${e} ${o}">${i}</${c}>`}return""}const C=new Set(["section","container","row","column","grid"]),E=new Set(["navbar","hero","card","feature","testimonial","cta","footer","pricing-card","contact-form","stats","gallery","faq","logo-cloud","team","accordion","tabs-block","timeline","steps","carousel","newsletter","breadcrumb","announcement","cookie-banner","pull-quote","product-card","product-grid","product-detail","category-grid","featured-products","promo-banner","sale-countdown","trust-badges","review-card","gift-card","cart","cart-item","checkout-form","order-summary","coupon-input","wishlist-card","product-filter","shipping-info","return-policy","payment-methods"]),j=t=>C.has(t)||E.has(t);function A(t,e){const{settings:a,theme:o}=t,r=n(e.title||a.pageTitle||a.name),i=n(e.description||a.metaDescription),c=e.ogImage?`<meta property="og:image" content="${n(f(e.ogImage))}" />`:"",s=a.favicon?`<link rel="icon" href="${n(f(a.favicon)||a.favicon)}" />`:"",l=JSON.stringify({"@context":"https://schema.org","@type":"WebPage",name:e.title||a.pageTitle,description:e.description||a.metaDescription});return`<title>${r}</title>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="description" content="${i}" />
<meta property="og:title" content="${r}" />
<meta property="og:description" content="${i}" />
${c}
<meta name="theme-color" content="${n(o.primaryColor)}" />
${s}
<script type="application/ld+json">${l}<\/script>`}function L(t){const{theme:e}=t;return`*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { font-family: ${e.fontFamily}, system-ui, -apple-system, sans-serif; font-size: ${e.baseFontSize}px; color: ${e.textColor}; background: ${e.bgColor}; line-height: 1.5; }
img { max-width: 100%; display: block; }
a { color: inherit; }
.tk-page { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; min-height: 100vh; }
.tk-btn { display: inline-block; text-decoration: none; font-weight: 600; border-radius: ${e.borderRadius}px; padding: 10px 24px; cursor: pointer; transition: all .2s; }
.tk-btn-primary { background: ${e.primaryColor}; color: white; box-shadow: 0 4px 12px ${e.primaryColor}33; }
.tk-btn-secondary { background: ${e.mutedColor}; color: ${e.textColor}; }
.tk-btn-outline { border: 2px solid currentColor; }
.tk-btn-sm { padding: 8px 16px; font-size: 13px; }
.tk-btn-lg { padding: 14px 32px; font-size: 16px; }
@media (max-width: 768px) {
  .tk-page > * { grid-column: 1 / -1 !important; }
}
[data-page] { display: none; }
[data-page].active { display: grid; grid-template-columns: repeat(12, 1fr); gap: 16px; }
.tk-nav { padding: 16px 32px; border-bottom: 1px solid rgba(0,0,0,.06); display: flex; gap: 16px; }
.tk-nav a { padding: 6px 12px; border-radius: 6px; font-size: 14px; font-weight: 500; }
.tk-nav a.active { background: ${e.primaryColor}15; color: ${e.primaryColor}; }
/* Tabs */
.tk-tabs .tk-tab-list { display: flex; gap: 4px; border-bottom: 2px solid #f3f4f6; margin-bottom: 20px; flex-wrap: wrap; }
.tk-tabs .tk-tab { padding: 10px 18px; border: none; background: transparent; font-weight: 600; font-size: 14px; color: #6b7280; cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; transition: all 0.2s; }
.tk-tabs .tk-tab.active { color: ${e.primaryColor}; border-bottom-color: ${e.primaryColor}; }
.tk-tabs .tk-tab-panel { display: none; }
.tk-tabs .tk-tab-panel.active { display: block; }
/* Accordion */
.tk-accordion .tk-acc-item { border-bottom: 1px solid #e5e7eb; padding: 14px 4px; }
.tk-accordion summary { cursor: pointer; list-style: none; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.tk-accordion summary::-webkit-details-marker { display: none; }
.tk-accordion .tk-acc-icon { color: #9ca3af; transition: transform 0.2s; }
.tk-accordion details[open] .tk-acc-icon { transform: rotate(180deg); }
.tk-accordion .tk-acc-body { padding-top: 8px; }
/* Carousel */
.tk-carousel { position: relative; }
.tk-car-track { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 12px; scroll-behavior: smooth; }
.tk-car-track::-webkit-scrollbar { display: none; }
.tk-slide { flex: 0 0 auto; min-width: 280px; scroll-snap-align: start; border-radius: 8px; }
.tk-car-prev, .tk-car-next { position: absolute; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 999px; background: rgba(255,255,255,0.9); border: 1px solid rgba(0,0,0,0.06); box-shadow: 0 2px 8px rgba(0,0,0,0.08); cursor: pointer; font-size: 18px; color: #374151; }
.tk-car-prev { left: 8px; } .tk-car-next { right: 8px; }
.tk-car-dots { display: flex; justify-content: center; gap: 6px; margin-top: 8px; }
.tk-car-dots .tk-dot { width: 8px; height: 8px; border-radius: 999px; background: #d1d5db; transition: all 0.2s; cursor: pointer; border: none; padding: 0; }
.tk-car-dots .tk-dot.active { width: 24px; background: ${e.primaryColor}; }
/* Countdown */
.tk-countdown { display: flex; justify-content: center; }
.tk-cd-cells { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }
.tk-cd-cell { min-width: 72px; padding: 12px 8px; border-radius: 12px; background: rgba(255,255,255,0.1); border: 1px solid rgba(255,255,255,0.15); text-align: center; }
.tk-cd-n { display: block; font-size: 32px; font-weight: 700; line-height: 1; font-variant-numeric: tabular-nums; }
.tk-cd-l { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: 0.15em; opacity: 0.7; margin-top: 4px; }`}function T(t,e){var o;return(((o=t.pages_data)==null?void 0:o[e.id])||t.elements||[]).map(u).join("")}function q(t){const e=t.settings.pages.filter(a=>!a.hidden);return e.length<=1?"":`<nav class="tk-nav"><strong style="margin-right: 12px">${n(t.settings.name)}</strong>${e.map((a,o)=>`<a href="#${n(a.slug.replace(/^\/+/,"")||"home")}" data-nav="${n(a.id)}"${o===0?' class="active"':""}>${n(a.name)}</a>`).join("")}</nav>`}const z=`(function () {
  var pages = document.querySelectorAll('[data-page]');
  var navs  = document.querySelectorAll('[data-nav]');
  function show(slug) {
    var matched = false;
    pages.forEach(function (p) {
      var s = p.getAttribute('data-page-slug');
      var on = (s === slug) || (slug === '' && s === 'home');
      p.classList.toggle('active', on);
      if (on) matched = true;
    });
    if (!matched && pages.length) pages[0].classList.add('active');
    navs.forEach(function (a) {
      a.classList.toggle('active', '#' + a.textContent.toLowerCase().replace(/\\s+/g, '-') === location.hash);
    });
    window.scrollTo(0, 0);
  }
  function route() { show((location.hash || '').slice(1).toLowerCase()); }
  window.addEventListener('hashchange', route);
  route();
  // Wire form submissions to optional webhook
  document.querySelectorAll('form[data-webhook]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = {}; new FormData(form).forEach(function (v, k) { data[k] = v; });
      var url = form.getAttribute('data-webhook');
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function () { form.innerHTML = '<p style="padding:24px;text-align:center;font-weight:600">Thanks — we\\'ve received your message.</p>'; })
        .catch(function () { alert('Something went wrong. Please try again.'); });
    });
  });
  // Tabs — click to switch
  document.querySelectorAll('.tk-tabs').forEach(function (root) {
    var tabs = root.querySelectorAll('.tk-tab');
    var panels = root.querySelectorAll('.tk-tab-panel');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        var idx = t.getAttribute('data-tab');
        tabs.forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-tab') === idx); });
        panels.forEach(function (x) { x.classList.toggle('active', x.getAttribute('data-panel') === idx); });
      });
    });
  });
  // Carousel — prev/next/dots
  document.querySelectorAll('.tk-carousel').forEach(function (root) {
    var track = root.querySelector('.tk-car-track');
    var slides = track ? track.children : [];
    var dots = root.querySelectorAll('.tk-dot');
    var prev = root.querySelector('.tk-car-prev');
    var next = root.querySelector('.tk-car-next');
    var idx = 0;
    function go(i) {
      idx = Math.max(0, Math.min(slides.length - 1, i));
      if (slides[idx]) slides[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      dots.forEach(function (d, di) { d.classList.toggle('active', di === idx); });
    }
    dots.forEach(function (d, di) { d.addEventListener('click', function () { go(di); }); });
    if (prev) prev.addEventListener('click', function () { go(idx - 1); });
    if (next) next.addEventListener('click', function () { go(idx + 1); });
  });
  // Countdown — real-time decrement
  document.querySelectorAll('.tk-countdown').forEach(function (root) {
    var hours = parseInt(root.getAttribute('data-hours') || '24', 10) || 24;
    var target = Date.now() + hours * 3600 * 1000;
    function tick() {
      var ms = Math.max(0, target - Date.now());
      var d = Math.floor(ms / 86400000);
      var h = Math.floor((ms % 86400000) / 3600000);
      var m = Math.floor((ms % 3600000) / 60000);
      var s = Math.floor((ms % 60000) / 1000);
      var pad = function (n) { return String(n).padStart(2, '0'); };
      var setN = function (k, n) { var el = root.querySelector('[data-cd="' + k + '"]'); if (el) el.textContent = pad(n); };
      setN('d', d); setN('h', h); setN('m', m); setN('s', s);
    }
    tick();
    setInterval(tick, 1000);
  });
})();`;function I(t,e={}){const{settings:a,theme:o}=t,r=L(t),i=q(t),c=e.pwa===!0,s=a.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""),l=a.pages.map((p,h)=>{const b=p.slug.replace(/^\/+/,"")||"home";return`<div data-page data-page-slug="${n(b)}" class="tk-page${h===0?" active":""}">${T(t,p)}</div>`}).join(""),d=a.pages.find(p=>p.id===a.activePageId)||a.pages[0],g={"index.html":`<!doctype html>
<html lang="en">
<head>
${A(t,d)}
${c?`<link rel="manifest" href="manifest.webmanifest" />
<script>if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js')<\/script>`:""}
<style>${r}</style>
</head>
<body>
${i}
${l}
<script>${z}<\/script>
</body>
</html>`};return g["sitemap.xml"]=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${a.pages.filter(p=>!p.hidden).map(p=>`  <url><loc>/${(p.slug||"").replace(/^\/+/,"")}</loc></url>`).join(`
`)}
</urlset>`,g["robots.txt"]=`User-agent: *
Allow: /
Sitemap: /sitemap.xml`,c&&(g["manifest.webmanifest"]=k({name:a.name,short_name:s.slice(0,12),theme_color:o.primaryColor,background_color:o.bgColor}),g["sw.js"]=x(s)),g["README.md"]=`# ${a.name}

This is a static site generated by Tracket Advance Builder.

## Hosting

Drop these files onto any static host:

- **Netlify Drop**: drag the folder to https://app.netlify.com/drop
- **Vercel**: \`vercel deploy\` from this folder
- **Cloudflare Pages**: connect a Git repo with these files
- **GitHub Pages**: push to a repo with Pages enabled
- **Any web server**: serve \`index.html\` as the default

## What's included

- \`index.html\` — single-file site with all ${a.pages.length} page${a.pages.length===1?"":"s"} and embedded CSS/JS
- \`sitemap.xml\`, \`robots.txt\` — SEO essentials
${c?"- `manifest.webmanifest`, `sw.js` — PWA install + offline cache\n":""}
## Customization

Set form action URLs to your webhook by replacing \`data-webhook="..."\` attributes in \`index.html\`.

Generated ${new Date().toISOString()}.
`,{files:g,entry:"index.html"}}function W(t,e,a="text/html;charset=utf-8"){const o=new Blob([e],{type:a}),r=URL.createObjectURL(o),i=document.createElement("a");i.href=r,i.download=t,document.body.appendChild(i),i.click(),setTimeout(()=>{document.body.removeChild(i),URL.revokeObjectURL(r)},100)}async function D(t,e){const a=window;if(a.showDirectoryPicker)try{const o=await a.showDirectoryPicker({mode:"readwrite"});for(const[r,i]of Object.entries(t.files)){const s=await(await o.getFileHandle(r,{create:!0})).createWritable();await s.write(i),await s.close()}return}catch{}for(const[o,r]of Object.entries(t.files)){const i=o.endsWith(".html")?"text/html":o.endsWith(".json")||o.endsWith(".webmanifest")?"application/json":o.endsWith(".xml")?"application/xml":"text/plain";W(`${e}-${o}`,r,i+";charset=utf-8")}}export{D as downloadBundle,W as downloadFile,I as exportStaticSite};

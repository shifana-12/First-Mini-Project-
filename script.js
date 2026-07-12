// Basic localStorage-based portfolio builder script
const storageKey = "portfolio_builder_data_v1";

function saveData(data) {
  localStorage.setItem(storageKey, JSON.stringify(data));
}

function loadData() {
  const raw = localStorage.getItem(storageKey);
  return raw ? JSON.parse(raw) : {};
}

function goTo(page) {
  location.href = page;
}

function gatherForm(form) {
  const data = {};
  new FormData(form).forEach((v,k) => {
    data[k] = v;
  });
  return data;
}

function addListItem(containerId, templateHtml) {
  const container = document.getElementById(containerId);
  const wrapper = document.createElement("div");
  wrapper.className = "list-item";
  wrapper.innerHTML = templateHtml;
  container.appendChild(wrapper);
}

function removeListItem(btn) {
  const item = btn.closest(".list-item");
  if (item) item.remove();
}

function saveStep(stepNum) {
  const form = document.getElementById("step-form");
  if (!form) return;
  const data = loadData();
  const formData = gatherForm(form);

  const multiContainers = document.querySelectorAll(".list-container");
  multiContainers.forEach(c => {
    const name = c.getAttribute("data-name");
    if (!name) return;
    const items = [];
    c.querySelectorAll(".list-item").forEach(it => {
      const inputs = it.querySelectorAll("input, textarea, select");
      const obj = {};
      inputs.forEach(inp => obj[inp.name] = inp.value);
      items.push(obj);
    });
    formData[name] = items;
  });

  data["step" + stepNum] = formData;
  saveData(data);
}

function loadStep(stepNum) {
  const data = loadData();
  const step = data["step" + stepNum] || {};
  const form = document.getElementById("step-form");
  if (!form) return;
  Object.keys(step).forEach(k => {
    const el = form.querySelector("[name='"+k+"']");
    if (el) el.value = step[k];
  });

  const multiContainers = document.querySelectorAll(".list-container");
  multiContainers.forEach(c => {
    const name = c.getAttribute("data-name");
    if (!name) return;
    c.innerHTML = "";
    const items = (step[name] && Array.isArray(step[name])) ? step[name] : [];
    if (items.length === 0) {
      const template = c.getAttribute("data-template");
      if (template) {
        const tpl = document.createElement("div");
        tpl.className = "list-item";
        tpl.innerHTML = template;
        c.appendChild(tpl);
      }
    } else {
      items.forEach(it => {
        const tpl = document.createElement("div");
        tpl.className = "list-item";
        const template = c.getAttribute("data-template");
        tpl.innerHTML = template;
        c.appendChild(tpl);
        Object.keys(it).forEach(k => {
          const input = tpl.querySelector("[name='"+k+"']");
          if (input) input.value = it[k];
        });
      });
    }
  });
}

function previewPortfolio() {
  const data = loadData();
  localStorage.setItem("preview_payload", JSON.stringify(data));
  goTo("preview.html");
}

function clearAll() {
  localStorage.removeItem(storageKey);
  localStorage.removeItem("preview_payload");
  location.href = "index.html";
}

function downloadPortfolio() {
  const payloadRaw = localStorage.getItem("preview_payload");
  const payload = payloadRaw ? JSON.parse(payloadRaw) : {};
  const html = generatePreviewHTML(payload);
  const blob = new Blob([html], {type: "text/html"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "portfolio.html";
  a.click();
  URL.revokeObjectURL(url);
}

function generatePreviewHTML(payload) {
  const p = payload;
  function safe(x){ return x ? x : ""; }
  function listToHtml(items, tpl){
    if(!items || items.length===0) return "";
    return items.map(it => tpl(it)).join("\n");
  }
  const personal = p.step1 || {};
  const experiences = p.step2 ? p.step2.experiences : [];
  const education = p.step3 ? p.step3.education : [];
  const skills = p.step4 ? p.step4.skills : [];
  const projects = p.step5 ? p.step5.projects : [];

  const html = '<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<title>'+ (safe(personal.fullName || "Portfolio")) +'</title>\n<style>body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:0;color:#222} .header{background:linear-gradient(90deg,#175bff,#2aa0ff);color:#fff;padding:40px;text-align:center} .container{max-width:900px;margin:30px auto;padding:20px} .section{margin-bottom:20px} h1{margin:0} .skill-pill{display:inline-block;padding:6px 10px;border-radius:20px;border:1px solid #ddd;margin:3px} </style>\n</head>\n<body>\n<div class="header">\n  <h1>'+ safe(personal.fullName) +'</h1>\n  <div>'+ safe(personal.professionalSummary) +'</div>\n</div>\n<div class="container">\n  <div class="section">\n    <h2>Contact</h2>\n    <div>Email: '+ safe(personal.email) +'</div>\n    <div>Phone: '+ safe(personal.phone) +'</div>\n    <div>Location: '+ safe(personal.location) +'</div>\n    <div>Website: '+ safe(personal.website) +'</div>\n    <div>LinkedIn: '+ safe(personal.linkedin) +'</div>\n    <div>GitHub: '+ safe(personal.github) +'</div>\n  </div>\n\n  <div class="section">\n    <h2>Experience</h2>\n    '+ listToHtml(experiences, function(it){ return '<div><strong>'+ (it.position||'') +'</strong> — '+ (it.company||'') +'<div>'+ (it.description||'') +'</div></div>'; }) +'\n  </div>\n\n  <div class="section">\n    <h2>Education</h2>\n    '+ listToHtml(education, function(it){ return '<div><strong>'+ (it.degree||'') +'</strong>, '+ (it.institution||'') +' <div>'+ (it.fieldOfStudy||'') +' — '+ (it.gpa||'') +'</div></div>'; }) +'\n  </div>\n\n  <div class="section">\n    <h2>Skills</h2>\n    '+ listToHtml(skills, function(it){ return '<span class="skill-pill">'+ (it.skillName||'') +' ('+ (it.category||'') +')</span>'; }) +'\n  </div>\n\n  <div class="section">\n    <h2>Projects</h2>\n    '+ listToHtml(projects, function(it){ return '<div><strong>'+ (it.projectName||'') +'</strong><div>'+ (it.description||'') +'</div><div>Tech: '+ (it.technologies||'') +' — <a href="'+ (it.live||'#') +'">Live</a> — <a href="'+ (it.github||'#') +'">GitHub</a></div></div>'; }) +'\n  </div>\n</div>\n</body>\n</html>';
  return html;
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-go]").forEach(btn => {
    btn.addEventListener("click", e => {
      const p = btn.getAttribute("data-go");
      goTo(p);
    });
  });

  document.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", e => {
      const target = btn.getAttribute("data-add");
      const template = document.getElementById(target + "-template");
      const container = document.getElementById(target);
      if (template && container) {
        const tpl = template.innerHTML;
        const el = document.createElement("div");
        el.className = "list-item";
        el.innerHTML = tpl;
        container.appendChild(el);
      }
    });
  });

  document.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", e => {
      removeListItem(btn);
    });
  });

  document.querySelectorAll("[data-save]").forEach(btn => {
    btn.addEventListener("click", e => {
      const step = btn.getAttribute("data-save");
      saveStep(step);
    });
  });

  const loadStepNum = document.body.getAttribute("data-load-step");
  if (loadStepNum) loadStep(loadStepNum);
});

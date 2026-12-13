const $ = selector => document.querySelector(selector);
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const escape = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const detail = $('#project');
const archive = $('#archive');

function figure([url, text, layout, link]) {
  const img = `<img loading="lazy" src="${url}" alt="${escape(text)}">`;
  return `<figure class="${layout}">
    ${link ? `<a href="${link}" target="_blank" rel="noreferrer">${img}<span>Open ${new URL(link).hostname}</span></a>` : img}
    ${text ? `<figcaption>${escape(text)}</figcaption>` : ''}
  </figure>`;
}

function open(p) {
  $('#project-type').textContent = p.cat + ' · ' + p.year;
  const images = p.gallery || p.thumbs.map(src => [src, '', 'full']);
  $('.detail').innerHTML = `
    <h2 id="project-title">${escape(p.title)}</h2>
    <p>${escape(p.strap || p.note)}</p>
    ${p.link?.[1] ? `<a class="button" href="${p.link[1]}" ${p.link[1].startsWith('https:') ? 'target="_blank" rel="noreferrer"' : ''}>${p.link[0]}</a>` : ''}
    ${p.img ? `
      <div class="cover">${figure([p.img, p.coverCap || '', 'full',p.coverLink])}</div>
      <dl><div><dt>Role</dt><dd>${p.role}</dd></div><div><dt>Tools</dt><dd>${p.stack}</dd></div></dl>
      <p>${escape(p.context)}</p>
      <ul>${p.stats.map(([value, name]) => `<li><strong>${value}</strong>${name}</li>`).join('')}</ul>` : ''}
    <div class="gallery" style="--columns:${p.cols || 2}">${images.map(figure).join('')}</div>
  `;
  detail.showModal();
  detail.scrollTop=0;
}

export function setupIndex(all) {
  const match = (p, name) => name==='All' || p.cat.split(' · ').includes(name);
  $('.filters').innerHTML = ['All','App','Web','Unity','3D','Tools'].map(name =>
    `<button data-cat="${name}" aria-pressed="${name==='All'}">${name} <small>${all.filter(p=>match(p,name)).length}</small></button>`
  ).join('');
  $('.rows').innerHTML = all.map((p,i) => `
    <button class="row" data-project="${i}"><strong>${p.title}</strong><small>${p.cat} · ${p.year}</small>${icon('plus')}</button>`).join('');
  document.addEventListener('click', event => {
    const trigger = event.target.closest('button');
    if (!trigger) return;
    if (trigger.hasAttribute('data-archive')) archive.showModal();
    if (trigger.dataset.project) open(all[trigger.dataset.project]);
    if (trigger.dataset.cat) {
      for (const el of $('.filters').children) el.setAttribute('aria-pressed',el===trigger);
      for (const el of $('.rows').children) el.hidden = !match(all[el.dataset.project],trigger.dataset.cat);
    }
  });
  for (const modal of [detail, archive]) {
    modal.addEventListener('click', event => {
      if (event.target !== modal) return;
      const r = modal.getBoundingClientRect();
      if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) modal.close();
    });
  }
}

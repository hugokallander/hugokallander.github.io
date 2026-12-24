// Lay out both end states once. On phones the two rows exchange the same
// space, so translating and clipping them avoids flex/grid layout per frame.
function animateProjects(list: Element) {
  const rows = [...list.querySelectorAll<HTMLElement>('li[data-project]')].filter(row => row.offsetHeight);
  const measure = () => rows.map(row => {
    const title = row.querySelector<HTMLElement>('.f-feature-title')!;
    const plate = row.querySelector<HTMLElement>('.f-plate')!;
    const box = row.getBoundingClientRect();
    const art = plate.getBoundingClientRect();
    return {
      top: box.top,
      height: box.height,
      title: title.getBoundingClientRect().top - box.top,
      art: art.height,
      details: row.querySelector('.f-details')!.getBoundingClientRect().top - box.top,
    };
  });
  for (const row of rows) {
    for (const effect of row.getAnimations({subtree:true})) effect.cancel();
    row.removeAttribute('data-closing');
  }
  const start = measure();
  return () => {
    const end = measure();
    const options = { duration:340, easing:'cubic-bezier(.4,0,.2,1)' };
    const animations: Animation[] = [];
    const closingRows: HTMLElement[] = [];
    rows.forEach((row,i) => {
      const before = start[i], after = end[i];
      const delta = before.top-after.top;
      if (before.height === after.height && !delta) return;
      const closing = before.height > after.height;

      const expanded = closing ? before : after;
      const title = row.querySelector('.f-feature-title')!;
      const plate = row.querySelector('.f-plate')!;
      const details = row.querySelector('.f-details')!;
      // Keep the outgoing row expanded visually while its accessible state
      // and the new row's links already reflect the selection.
      if (closing) {
        closingRows.push(row);
        row.setAttribute('data-closing','');
        row.style.setProperty('--details-y',expanded.details+'px');
        row.style.setProperty('--crop',expanded.art+'px');
        row.style.setProperty('--title-y',expanded.title+'px');
      }
      animations.push(row.animate([
        { transform:`translateY(${delta}px)`, clipPath:`inset(0 0 ${after.height-before.height}px)` },
        { transform:'translateY(0)', clipPath:'inset(0)' },
      ], options));
      if (before.height === after.height) return;
      const reveal = (el:Element, hidden:Keyframe, visible:Keyframe) =>
        animations.push(el.animate(closing ? [visible,hidden] : [hidden,visible], options));
      const offset = (closing ? after : before).title-expanded.title;
      reveal(title, {transform:`translateY(${offset}px)`}, {transform:'translateY(0)'});
      reveal(plate, {clipPath:'inset(50% 0)', transform:'translateY(-50%)'}, {clipPath:'inset(0)', transform:'translateY(0)'});
      reveal(details, {opacity:0,transform:`translateY(${offset}px)`,clipPath:'inset(0 0 100%)'}, {opacity:1,transform:'translateY(0)',clipPath:'inset(0)'});
    });
    Promise.allSettled(animations.map(a=>a.finished)).then(() => {
      if (animations.some(a => a.playState === 'idle')) return;
      for (const row of closingRows) {
        row.removeAttribute('data-closing');
        for (const prop of ['--details-y','--crop','--title-y']) row.style.removeProperty(prop);
      }
    });
  };
}

export function selectFeature(list: Element, selected: HTMLButtonElement, animate = false) {
  const transferFocus = document.activeElement === selected;
  const slide = animate && list.closest('[data-visitor] .f-project-lead') &&
    matchMedia('(max-width:740px) and (prefers-reduced-motion:no-preference)').matches
    ? animateProjects(list) : null;
  list.toggleAttribute('data-animate', animate && !slide);
  for (const button of list.querySelectorAll('.f-feature-title button')) {
    const active = String(button === selected);
    button.setAttribute('aria-expanded', active);
    button.setAttribute('aria-disabled', active);
  }
  if (transferFocus) selected.parentElement?.querySelector('a')?.focus({ preventScroll: true });
  if (slide) slide();
  else if (animate) {
    // Limit transitions to intentional changes, so resizing and swapping fonts stay instant.
    const transitions = () => list.getAnimations({ subtree: true });
    Promise.allSettled(transitions().map(animation => animation.finished)).then(() => {
      if (!transitions().length) list.removeAttribute('data-animate');
    });
  }
}

export function homeFit(panel: HTMLElement) {
  const root = document.documentElement;
  const historyList = panel.querySelector<HTMLOListElement>('.f-history ol')!;
  const projectList = panel.querySelector<HTMLOListElement>('.f-project-lead ol')!;
  const intro = panel.querySelector<HTMLElement>('.f-intro')!;
  const portrait = intro.querySelector<HTMLElement>('.f-portrait')!;
  const bio = intro.querySelector<HTMLElement>('.f-introduction')!;
  const contact = intro.querySelector<HTMLElement>('.f-contact')!;

  function fitPortrait() {
    // Measure with the portrait in place, before giving the text the entire column.
    intro.removeAttribute('data-no-portrait');
    const textHeight = contact.getBoundingClientRect().bottom - bio.getBoundingClientRect().top;
    intro.toggleAttribute('data-no-portrait', root.hasAttribute('data-hide-portrait') ||
      portrait.offsetHeight > 1.5 * textHeight);
    // The portrait sits below the fold on shorter stacked layouts. Let the
    // browser load it lazily there, and prioritize it when it is on screen.
    for (const image of portrait.querySelectorAll('img')) {
      const top = image.getBoundingClientRect().top + window.scrollY;
      image.loading = top < window.innerHeight ? 'eager' : 'lazy';
    }
  }

  function fitWorkHistory() {
    // Stacked layouts show the roles at their natural height. On a spread,
    // try the real copy at the chosen font and width before shortening it.
    const depths = matchMedia('(max-width:740px)').matches ? ['roles'] : ['full', 'brief', 'roles', 'titles'];
    for (const depth of depths) {
      historyList.dataset.depth = depth;
      if (historyList.scrollHeight <= historyList.clientHeight + 1) break;
    }
    const selected = projectList.querySelector<HTMLButtonElement>('[aria-expanded="true"]')!;
    if (!selected.closest('li')!.offsetWidth) {
      selectFeature(projectList, projectList.querySelector('button')!);
    }
  }

  return { fitPortrait, fitWorkHistory };
}

export function setupProjectIndex() {
  // Focus uses the same linked articles as the grid. Native radio buttons
  // let the reader move through the index with the arrow keys.
  const root = document.documentElement;
  const index = document.querySelector('.f-project-index');
  if (index) {
    const requestedProject = new URLSearchParams(location.search).get('project');
    const selected = Array.from(index.querySelectorAll<HTMLInputElement>('input')).find(input => input.value === requestedProject);
    if (selected) selected.checked = true;
    const area = index.parentElement!.querySelector<HTMLElement>('.f-entries')!;
    const articles = area.querySelectorAll<HTMLElement>('.f-item[data-project]');
    const selectProject = (event?: Event) => {
      const current = index.querySelector<HTMLInputElement>('input:checked')!;
      const label = current.closest('label')!;
      for (const article of articles) article.toggleAttribute('data-selected', article.dataset.project === current.value);
      // In the single-column Wrap layout, the selected story follows its own label.
      area.style.setProperty('--position', label.style.getPropertyValue('--position'));
      if (!event || root.dataset.mosaic !== 'focus') return;
      const url = new URL(location.href);
      url.searchParams.set('project',current.value);
      history.replaceState(history.state,'',url);
      if (!event.isTrusted || !root.dataset.focus) return;
      const inline = root.dataset.focus === 'wrap' && matchMedia('(max-width:740px)').matches;
      if (root.dataset.focus === 'column' || root.dataset.focus === 'accordion') return;
      const target = inline ? label : area;
      if (target.getBoundingClientRect().top < 0 || (inline && area.getBoundingClientRect().bottom > innerHeight - 70)) {
        target.scrollIntoView({ block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }
    };
    index.addEventListener('change', selectProject);
    selectProject();
  }
}

// The archives are real links. Derive page capacity from the space left after
// the masthead and nav so a resized window never cuts an entry in half.
export function setupFrontPreview() {
  const panel = document.querySelector<HTMLElement>('.front');
  if (!panel) return () => {};
  const root = document.documentElement;
  const sections = [...panel.querySelectorAll<HTMLElement>('.f-section')];
  const hover = panel.querySelector<HTMLElement>('.f-hover')!;
  const back = panel.querySelector<HTMLAnchorElement>('[data-back]')!;
  const next = panel.querySelector<HTMLAnchorElement>('[data-next]')!;
  const counter = panel.querySelector<HTMLElement>('[data-counter]')!;
  const title = document.title;
  const historyList = panel.querySelector<HTMLOListElement>('.f-history ol')!;
  const { fitPortrait, fitWorkHistory } = homeFit(panel);

  setupProjectIndex();

  function layout() {
    const { screen, design } = root.dataset;
    const archive = screen === 'projects' || screen === 'writing';
    const projectSpread = screen === 'projects' && (design === 'journal-corner-work' || design === 'journal-corner-projects');
    const home = screen === 'home';
    document.title = home ? 'Hugo Dettner Källander' : title;
    hover.replaceChildren();
    if (home && (design === 'journal-corner-work' || design === 'journal-corner-projects')) fitPortrait();
    if (home && design === 'journal-corner-projects') fitWorkHistory();
    historyList.toggleAttribute('data-roomy', home && design === 'journal-corner-work' &&
      historyList.clientHeight - historyList.clientWidth * .74 > 420);
    for (const section of sections) {
      const area = section.querySelector<HTMLElement>('.f-entries')!;
      const entries = [...area.querySelectorAll<HTMLElement>('.f-item')];
      const count = entries.length;
      entries.forEach(entry => entry.hidden = false);
      if (projectSpread && section.dataset.sectionName === 'projects') continue;
      if (!area.clientHeight || (!home && !archive)) continue;
      if (home && (design === 'gallery' || design === 'letter')) {
        const limit = design === 'letter' ? 3 : (innerWidth <= 860 ? 2 : 3);
        entries.forEach((entry,i) => entry.hidden = i >= limit);
        continue;
      }
      if (!root.hasAttribute('data-fitted')) continue;
      const limit = Number(getComputedStyle(area).getPropertyValue('--slots')) || count;
      let size = Math.min(count,limit);
      let page = 1;
      const requested = Math.max(1,Math.floor(Number(new URL(location.href).searchParams.get('page')) || 1));
      // Recheck the whole archive at each size, including longer titles on later pages.
      while (size > 1) {
        let fits = true;
        for (let first=0; first<(home ? 1 : count); first+=size) {
          entries.forEach((el,i) => el.hidden = i < first || i >= first + size);
          if (area.scrollHeight > area.clientHeight + 1) { fits = false; break; }
        }
        if (fits) break;
        size--;
      }
      if (archive) {
        const pages = Math.ceil(count / size);
        page = Math.min(requested, pages);
        const pageLink = (n: number) => {
          const url = new URL(location.href);
          url.searchParams.set('page',String(n));
          return url.toString();
        };
        back.href = page === 1 ? document.querySelector<HTMLAnchorElement>('.study-home')!.href : pageLink(page - 1);
        back.textContent = page === 1 ? '← Home' : '← Previous';
        next.hidden = page === pages;
        next.href = pageLink(page+1);
        counter.textContent = pages > 1 ? `Page ${page} of ${pages}` : `${count} ${screen === 'writing' ? 'posts' : 'projects'}`;
      }
      const start = (page - 1) * size;
      entries.forEach((el,i) => el.hidden = i < start || i >= start + size);
    }
  }

  for (const entry of panel.querySelectorAll<HTMLElement>('.f-item')) {
    const preview = () => {
      if (root.dataset.design === 'studio' && root.dataset.screen === 'home') {
        hover.replaceChildren(entry.querySelector('.f-art')!.cloneNode(true));
      }
    };
    entry.addEventListener('pointerenter',preview);
    entry.addEventListener('focus',preview);
    entry.addEventListener('pointerleave',()=>hover.replaceChildren());
    entry.addEventListener('blur',()=>hover.replaceChildren());
  }
  let frame = 0;
  function refresh() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(layout);
  }
  window.addEventListener('resize',refresh);
  document.fonts.addEventListener('loadingdone',refresh);
  return layout;
}

(() => {
  'use strict';

  const resume = document.querySelector('#resume');
  const stage = resume.querySelector('.stage');
  const frames = stage.querySelector('.frames');
  const passage = stage.querySelector('.passage');
  const directories = [...passage.querySelectorAll('.directory-group')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-width: 600px) and (orientation: portrait)');
  const namespace = 'http://www.w3.org/2000/svg';
  const thought = frames.querySelector('.frame.thoughts');
  const thoughtIndex = [...frames.querySelectorAll('.frame')].indexOf(thought);
  const thoughtWidth = thought.offsetWidth;

  const clamp = (value, low = 0, high = 1) => Math.min(Math.max(value, low), high);
  const lerp = (a, b, t) => a + (b - a) * t;
  function segment(value, start, end) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }

  function buildGrid(art) {
    const group = art.querySelector('[data-grid]');
    const { xFrom, xTo, yFrom, yTo, step } = Object.fromEntries(
      Object.entries(art.dataset).map(([key, value]) => [key, Number(value)])
    );
    const strokes = [];
    const addLine = (d, index, orientationDelay) => {
      const path = document.createElementNS(namespace, 'path');
      path.setAttribute('d', d);
      path.setAttribute('pathLength', '1');
      if (index % 4 === 0) path.classList.add('grid-major');
      group.append(path);
      strokes.push({ path, delay: orientationDelay + index % 7 * .026 });
    };
    for (let x = xFrom, i = 0; x <= xTo; x += step, i++) {
      addLine('M' + x + ' ' + yTo + 'V' + yFrom, i, .08);
    }
    for (let y = yFrom, i = 0; y <= yTo; y += step, i++) {
      addLine('M' + Math.max(xFrom - 36, 0) + ' ' + y + 'H' + xTo, i, .18);
    }
    return strokes;
  }

  // Every branch starts at a known point on its parent, including the main route.
  function lengthAtX(path, x) {
    let low = 0;
    let high = path.getTotalLength();
    for (let i = 0; i < 16; i++) {
      const mid = (low + high) / 2;
      if (path.getPointAtLength(mid).x < x) low = mid;
      else high = mid;
    }
    return (low + high) / 2;
  }

  const thoughtTimeScale = .53;
  const gridDuration = 1075;
  const gridStrokeDuration = .51;
  const branchFade = 460 * thoughtTimeScale;
  const firstArrival = 1300;
  const secondArrival = 2240;
  const directoryFinish = secondArrival + 410;
  const tailDuration = 1660;

  // Each fork is measured along its parent stroke, so the parent reaches it first.
  function lengthAtPoint(path, x, y) {
    const length = path.getTotalLength();
    const step = length / 112;
    const distance = offset => {
      const point = path.getPointAtLength(offset);
      return (point.x - x) ** 2 + (point.y - y) ** 2;
    };
    let best = 0;
    let nearest = Infinity;
    for (let i = 0; i <= 112; i++) {
      const offset = i * step;
      const candidate = distance(offset);
      if (candidate < nearest) {
        best = offset;
        nearest = candidate;
      }
    }
    let lo = Math.max(best - step, 0);
    let hi = Math.min(best + step, length);
    for (let i = 0; i < 15; i++) {
      const left = (2 * lo + hi) / 3;
      const right = (lo + 2 * hi) / 3;
      if (distance(left) < distance(right)) hi = right;
      else lo = left;
    }
    return (lo + hi) / 2;
  }

  function readBranches(container, parent, parentLength) {
    return [...container.children].filter(child => child.hasAttribute('data-trial')).map(group => {
      const [path, end] = group.children;
      const fork = path.getPointAtLength(0);
      const length = path.getTotalLength();
      return {
        group, path, end,
        forkAt: lengthAtPoint(parent, fork.x, fork.y) / parentLength,
        duration: Number(group.dataset.duration) * thoughtTimeScale,
        children: readBranches(group, path, length)
      };
    });
  }

  function branchFinish(branch) {
    return Math.max(branch.duration + branchFade, ...branch.children.map(child =>
      branch.duration * child.forkAt + branchFinish(child)));
  }

  function paintPath(path, reach) {
    path.style.strokeDashoffset = String(1 - reach);
    path.style.opacity = reach <= 0 ? '0' : '1';
  }

  function drawBranches(branches, parentTime, parentDuration) {
    for (const branch of branches) {
      const age = parentTime - parentDuration * branch.forkAt;
      const reach = clamp(age / branch.duration);
      paintPath(branch.path, reach);
      branch.end.style.opacity = String(segment(age, branch.duration, branch.duration + 145 * thoughtTimeScale));
      branch.group.style.setProperty('--trial-dull', segment(age, branch.duration, branch.duration + branchFade));
      drawBranches(branch.children, age, branch.duration);
    }
  }

  function captureArt(svg) {
    const main = svg.querySelector('[data-main]');
    const length = main.getTotalLength();
    const initialLength = lengthAtX(main, Number(svg.dataset.introX));
    const seamLength = lengthAtX(main, svg.viewBox.baseVal.width - thoughtWidth);
    const trials = readBranches(svg.querySelector('[data-trials]'), main, initialLength);
    const grid = buildGrid(svg);
    main.style.strokeDasharray = String(length);
    // Leave room for the main stroke to continue after the final twig has turned gray.
    const minimumDuration = Math.max(...trials.map(branch =>
      (branchFinish(branch) + 375 * thoughtTimeScale) / (1 - branch.forkAt)));
    return {
      main, length, initialLength, minimumDuration, trials,
      seam: (seamLength - initialLength) / (length - initialLength),
      gridStart: Number(svg.dataset.xFrom) / thoughtWidth,
      grid, gridEnd: Math.max(...grid.map(({ delay }) => delay + gridStrokeDuration)),
      junction: svg.querySelector('[data-junction]'),
      personal: svg.querySelector('[data-personal-path]'),
      internship: svg.querySelector('[data-internship-path]'),
      personalEnd: svg.querySelector('[data-personal-end]'),
      internshipEnd: svg.querySelector('[data-internship-end]')
    };
  }

  const wideArt = captureArt(stage.querySelector('.story-art--wide'));
  const portraitArt = captureArt(stage.querySelector('.story-art--portrait'));
  const trunkDuration = Math.max(5850 * thoughtTimeScale, wideArt.minimumDuration, portraitArt.minimumDuration);
  const trunkEnd = gridDuration + trunkDuration;
  const tailEnd = trunkEnd + tailDuration;
  const inkEnd = tailEnd + directoryFinish;
  let inkProgress = 0;
  let inkIsVisible = false;
  let inkTime = 0;
  let playbackRate = 1;
  let frameRequest = 0;
  let lastTick;
  let settledArt;

  function paintInk() {
    const art = portrait.matches ? portraitArt : wideArt;
    if (settledArt === art) return;
    const seamTime = trunkEnd + art.seam * tailDuration;
    const chapterTime = Math.min(inkTime, trunkEnd);
    const crossing = clamp((inkTime - trunkEnd) / tailDuration);
    const finale = Math.max(0, inkTime - tailEnd);
    const gridProgress = clamp(chapterTime / gridDuration) * art.gridEnd;
    for (const { path, delay } of art.grid) {
      paintPath(path, segment(gridProgress, delay, delay + gridStrokeDuration));
    }

    const branchTime = chapterTime - gridDuration;
    const stem = art.initialLength * clamp(branchTime / trunkDuration);
    const drawnLength = lerp(stem, art.length, crossing);
    art.main.style.strokeDashoffset = String(art.length - drawnLength);
    art.main.style.opacity = drawnLength > 0 ? '1' : '0';
    drawBranches(art.trials, branchTime, trunkDuration);

    const personalReach = segment(finale, 0, firstArrival);
    const internshipReach = segment(finale, 1240, secondArrival);
    paintPath(art.personal, personalReach);
    paintPath(art.internship, internshipReach);
    art.junction.style.opacity = String(segment(crossing, .985, 1));
    art.personalEnd.style.opacity = String(segment(finale, firstArrival, firstArrival + 110));
    art.internshipEnd.style.opacity = String(segment(finale, secondArrival, secondArrival + 110));

    const labels = segment(inkTime, seamTime, tailEnd - 290);
    const personalLight = segment(finale, firstArrival, firstArrival + 245);
    const internshipLight = segment(finale, secondArrival, secondArrival + 245);
    const personalItems = segment(finale, firstArrival + 55, firstArrival + 410);
    const internshipItems = segment(finale, secondArrival + 55, secondArrival + 410);
    passage.style.setProperty('--chapter', segment(inkTime, trunkEnd, tailEnd - 300).toFixed(4));
    passage.style.setProperty('--personal-label', labels.toFixed(4));
    passage.style.setProperty('--internship-label', labels.toFixed(4));
    passage.style.setProperty('--personal-light', personalLight.toFixed(4));
    passage.style.setProperty('--internship-light', internshipLight.toFixed(4));
    passage.style.setProperty('--personal-in', personalItems.toFixed(4));
    passage.style.setProperty('--internship-in', internshipItems.toFixed(4));
    directories[0].classList.toggle('is-ready', personalItems > .75);
    directories[1].classList.toggle('is-ready', internshipItems > .75);
    if (inkTime === inkEnd) settledArt = art;
  }

  function queueInk() {
    if (frameRequest || !inkIsVisible || reduced.matches || inkTime >= inkEnd) return;
    frameRequest = requestAnimationFrame(tickInk);
  }

  // The same drawing sequence plays faster when the viewport gets ahead of the pen.
  function catchUpRate(progress, dt) {
    const scrollCue = segment(progress, .07, .60) * trunkEnd
      + segment(progress, .16, .72) * tailDuration
      + segment(progress, .57, 1) * directoryFinish;
    const target = 1 + 3.4 * segment(scrollCue - inkTime, 150, 1900);
    playbackRate = lerp(playbackRate, target, 1 - Math.exp(-dt / 105));
    return playbackRate;
  }

  function tickInk(now) {
    frameRequest = 0;
    if (inkTime >= inkEnd || reduced.matches) { lastTick = undefined; return; }
    const dt = Math.max(0, Math.min(50, now - (lastTick ?? now - 16)));
    lastTick = now;
    const rate = catchUpRate(inkProgress, dt);
    inkTime = Math.min(inkTime + dt * rate, inkEnd);
    paintInk();

    if (inkTime < inkEnd) queueInk();
    else {
      lastTick = undefined;
      playbackRate = 1;
    }
  }

  function updateInk(framePosition) {
    if (settledArt) {
      // A completed chapter stays painted when the viewer scrolls back or changes orientation.
      paintInk();
      return;
    }
    const localProgress = framePosition - thoughtIndex;
    inkProgress = localProgress >= .998 ? 1 : clamp(localProgress);
    const art = portrait.matches ? portraitArt : wideArt;
    const stageBounds = stage.getBoundingClientRect();
    const panelBounds = thought.getBoundingClientRect();
    const gridStart = panelBounds.left + panelBounds.width * art.gridStart;
    const visible = localProgress >= -1.02 && gridStart < stageBounds.right
      && stageBounds.bottom > innerHeight * .12;
    if (!visible) {
      inkIsVisible = false;
      cancelAnimationFrame(frameRequest);
      frameRequest = 0;
      lastTick = undefined;
      playbackRate = 1;
      return;
    }
    inkIsVisible = true;
    if (reduced.matches) inkTime = inkEnd;
    paintInk();
    queueInk();
  }

  paintInk();
  window.PORTFOLIO_SCROLL_INK = updateInk;
})();

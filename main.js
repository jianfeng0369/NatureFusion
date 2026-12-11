const DATASET = { llvip: 'LLVIP', mfnet: 'MFNet' };
const HERO = ['mfnet_00689N', 'llvip_210033'];
const SCENES = ['mfnet_00689N', 'llvip_210033'];
const GROUPS = [
  ['pick.inputs', [['vi'], ['ir']]],
  ['pick.fusion', [['text_if', 'Text-IF'], ['omnifuse', 'OmniFuse'], ['hclfuse', 'HCLFuse'], ['dspfusion', 'DSPFusion'],
    ['dus_difuse', 'DuS-DiFuse'], ['ditfuse', 'DiTFuse'], ['isfuse', 'ISFuse']]],
  ['pick.lle', [['retinexformer', 'Retinexformer'], ['diffll', 'DiffLL'], ['quadprior', 'QuadPrior'], ['darkir', 'DarkIR'],
    ['hvi_cidnet', 'HVI-CIDNet'], ['diff_retinex_plus', 'Diff-Retinex++'], ['magicfuse', 'MagicFuse']]],
];
const METRICS = [
  { kicker: 'mt.pq', unit: 'mu.musiq', max: 100,
    rows: [['NatureFusion', 73.73], ['DuS-DiFuse', 58.58], ['DSPFusion', 52.77], ['ISFuse', 52.47], ['DiTFuse', 51.06], ['Text-IF', 49.08], ['HCLFuse', 47.02], ['OmniFuse', 46.57]] },
  { kicker: 'mt.det', unit: 'mu.smod', max: 50,
    rows: [['NatureFusion', 41.95], ['DSPFusion', 32.83], ['DuS-DiFuse', 32.25], ['HCLFuse', 32.24], ['Text-IF', 32.23], ['OmniFuse', 32.16], ['ISFuse', 31.46], ['DiTFuse', 25.10]] },
  { kicker: 'mt.det', unit: 'mu.llvip', max: 60,
    rows: [['NatureFusion', 50.79], ['DSPFusion', 45.68], ['ISFuse', 44.61], ['DuS-DiFuse', 44.35], ['Text-IF', 44.33], ['HCLFuse', 44.04], ['OmniFuse', 43.00], ['DiTFuse', 35.09]] },
  { kicker: 'mt.seg', unit: 'mu.mfnet', max: 80,
    rows: [['NatureFusion', 67.52], ['Text-IF', 51.82], ['DuS-DiFuse', 51.58], ['DSPFusion', 50.12], ['ISFuse', 48.66], ['OmniFuse', 42.44], ['HCLFuse', 40.77], ['DiTFuse', 39.87]] },
];

const STR = {
  en: {
    'pick.inputs': 'Inputs', 'pick.fusion': 'Multi-modal fusion', 'pick.lle': 'Single-modality enhancement',
    'mt.pq': 'Perceptual quality', 'mt.det': 'Frozen detection', 'mt.seg': 'Frozen segmentation',
    'mu.musiq': 'MUSIQ on M3FD', 'mu.smod': 'AP<sub>50:95</sub> on SMOD', 'mu.llvip': 'AP<sub>50:95</sub> on LLVIP', 'mu.mfnet': 'mIoU on MFNet',
    'm.gain': '<b>+{0}</b> over the best compared fusion method, {1}',
    'c.copied': 'Copied',
  },
  zh: {
    'nav.ov': '动机', 'nav.results': '结果', 'nav.method': '方法', 'nav.bench': '评测', 'nav.data': '数据集', 'nav.cite': '引用',
    'hero.sub': '将红外与可见光图像融合<br class="br-d">重新定义为自然互补增强',
    'aff.1': '武汉大学计算机学院，国家多媒体软件工程技术研究中心', 'aff.2': '武汉大学机器人学院',
    'aff.3': '武汉大学电子信息学院', 'aff.4': '东南大学自动化学院', 'aff.corr': '通讯作者',
    'btn.paper': '论文', 'btn.code': '代码', 'btn.model': '模型', 'btn.data': '数据集',
    'in.both': '可见光 + 红外', 'in.vi': '可见光', 'in.ir': '红外',
    'ov.title': '红外指明目标位于何处，<br class="br-d">可见光决定目标如何呈现。',
    'ov.lead': '由于缺乏融合真值，现有方法大多追求对源图像的保真，将物理意义不同的两种模态直接叠加，使红外显著目标呈现为贴附于场景之上的热辐射亮斑。NatureFusion 将融合重新定义为<strong>自然互补增强</strong>，从配准的图像对中推理出清晰且自然的可见光风格图像。',
    'ov.cap': '(a)&ndash;(b) 可见光与红外输入。(c)&ndash;(e) 退化感知融合、任务驱动融合与单模态增强，要么把骑车人变成热辐射亮斑，要么让其仍隐没在黑暗中。(f) NatureFusion 以自然的外观呈现骑车人。金色框为冻结 RetinaNet 的行人检测结果。',
    'f1.t': '自然', 'f1.p': '目标以与周围场景协调的可见光颜色和纹理呈现，而非刺眼的热辐射亮斑。',
    'f2.t': '互补', 'f2.p': '红外定位暗处的目标并提供轮廓，可见光提供场景的颜色、纹理与布局。',
    'f3.t': '增强', 'f3.p': '低光场景变得清晰明亮。在可见光图像上预训练的检测与分割模型无需重新训练，即可取得更高精度。',
    'cmp.title': '差别，一目了然。',
    'cmp.lead': '来自 MFNet 和 LLVIP 的两个夜间场景。任选 7 种多模态融合方法或 7 种单模态增强方法，拖动滑块与 NatureFusion 的结果对比。',
    'pick.scene': '场景',
    'm.title': '向生成式教师学习，<br class="br-d">由检测器进一步强化。',
    'm.lead': '生成式基础模型在可见光图像与红外目标线索的引导下，生成自然的融合示范。轻量的融合适配器以条件流匹配在 FLUX.2 [klein] 上学习这些示范，解耦的任务适配器则由冻结的检测器监督，在保持已学到的自然融合映射不变的同时提升下游任务性能。',
    'm.cap': '训练与推理流程。火焰与雪花分别表示可训练与冻结的参数。',
    'm.dl': '下载 NatureFusion 模型',
    's1.no': '第一阶段', 's1.t': '教师引导',
    's1.p': '<span class="nw">GPT-Image-2</span> 为每对可见光与红外图像离线生成自然融合示范，复原光照，借助红外线索显现行人，并保留其外观与场景布局。',
    's2.no': '第二阶段', 's2.t': '融合学习',
    's2.p': '基于 FLUX.2 [klein] Base 9B 的 LoRA 融合适配器以条件流匹配学习示范，仅以图像对为条件。单卡 RTX 3090 训练 300 步。',
    's3.no': '第三阶段', 's3.t': '任务适配',
    's3.p': '冻结融合适配器，在冻结检测器的监督下训练任务适配器。互补损失强化红外的互补贡献，锚定损失保持无红外输入时的预测不变。',
    's4.no': '推理', 's4.t': '四步采样',
    's4.p': '两个适配器在 FLUX.2 [klein] 9B（蒸馏版）上运行，只需四步采样，即可将配准的图像对转换为原始分辨率的自然 RGB 图像。',
    'b.title': '人眼看来自然，<br>模型用来更准。',
    'b.lead': '与 7 种多模态融合方法相比，NatureFusion 的无参考感知质量最优。在可见光图像上预训练且参数冻结的检测与分割模型，在其融合图像上取得最高精度。',
    'b.note': '检测指标为 7 个冻结检测器（YOLO11x、YOLO26x、Faster <span class="nw">R-CNN</span>、RetinaNet、Cascade <span class="nw">R-CNN</span>、<span class="nw">RT-DETRv2</span>、<span class="nw">D-FINE-L</span>）在行人类别上的 AP<sub>50:95</sub> 均值，其中 YOLO11x 同时用于监督第三阶段的训练。分割指标为 7 个冻结分割模型在 Car 与 Person 两个类别上的平均交并比（IoU）。此外，与 7 种单模态增强方法相比，NatureFusion 在全部四项指标上同样排名第一。',
    'b.det': '检测', 'b.detcap': '冻结 RetinaNet 在 LLVIP 上的行人检测结果。(a) 合并了可见光与红外图像各自的检测结果。',
    'b.seg': '分割', 'b.segcap': '冻结 OCRNet-HR48 在 MFNet 上的分割结果。每个局部放大图的下方为其预测。',
    'd.lead': 'VINCO 数据集为 LLVIP 中每对配准的可见光与红外图像提供三种由 <span class="nw">GPT-Image-2</span> 生成的参考图像。<strong>NatureFusion 只用其中的 Natural Fusion 图像训练</strong>。在论文 <a class="nw" href="https://arxiv.org/abs/2611.01607v1">arXiv v1</a> 中，不含另外两种参考图像的 VINCO 称为 <span class="nw">LLVIP-NCE</span>。',
    'd.cap': 'LLVIP 样本 010416 三种参考图像的生成过程。每次 <span class="nw">GPT-Image-2</span> 调用以其上方的两张图像为输入。生成自然融合图像时，红外图像只保留 LLVIP 行人框内的部分，传统融合图像则由自然融合图像与增强红外图像生成。',
    'd.n': '样本', 'd.split': '场景互不重叠的训练 / 验证 / 测试', 'd.res': '分辨率',
    'd1.h': '自然融合图像',
    'd1.p': 'NatureFusion 的训练目标。每个样本包含一对可见光与红外图像、一张由 <span class="nw">GPT-Image-2</span> 生成的自然融合图像，以及 LLVIP 的行人框。',
    'd1.a': '<b>行人显现。</b>可见光图像中难以看清的行人，在自然融合图像中清晰可辨。',
    'd1.b': '<b>自然而非热斑。</b>红外轮廓引导复原，行人呈现自然的颜色与纹理，而非热辐射亮斑。',
    'd1.c': '<b>开箱即用。</b>附带 LLVIP 行人框，以及场景互不重叠的 536 / 132 / 111 划分。',
    'd2.h': '增强红外与传统融合图像',
    'd2.p': '为推动红外增强与传统融合方向的研究，我们为每个样本特地补充了另外两种参考图像。',
    'd2.a': '<b>增强红外。</b>以可见光图像为结构引导，得到边缘更清晰、噪声更少的红外图像。',
    'd2.b': '<b>传统融合。</b>由自然融合图像与增强红外图像生成，行人保留其在红外图像中的外观。',
    'd2.c': '<b>样本与划分一致。</b>全部 779 个样本与自然融合图像共用样本 ID 和划分。',
    'd.dl1': '自然融合', 'd.dl2': '增强红外', 'd.dl3': '传统融合',
    'd.quark': '夸克网盘中的每种参考图像都要配合<a href="https://pan.quark.cn/s/5205d199ad28?pwd=R4RU">公共文件</a>（可见光与红外图像、行人框和清单）使用。<br class="br-d">也可以从 <span class="nw">Hugging Face</span> 下载<a href="https://huggingface.co/datasets/jianfeng0369/VINCO">完整数据集</a>，或从夸克网盘一次<span class="nw">下载<a href="https://pan.quark.cn/s/7c4c0871631b?pwd=UR7p">全部四个 ZIP</a>。</span>',
    'c.lead': '如果 NatureFusion 对您有帮助，或您使用了 VINCO，请引用：',
    'c.copy': '复制', 'c.copied': '已复制',
    'f.l1': '代码：Apache 2.0。权重：基于 FLUX.2 [klein]，遵循 FLUX 非商业许可证。',
    'f.l2': 'VINCO 参考图像：CC BY-NC 4.0。LLVIP 原始图像与标注遵循 LLVIP 使用条款。',
    'f.q': '联系方式：',
    'pick.inputs': '输入', 'pick.fusion': '多模态融合', 'pick.lle': '单模态增强',
    'mt.pq': '感知质量', 'mt.det': '冻结检测', 'mt.seg': '冻结分割',
    'mu.musiq': 'M3FD 上的 MUSIQ', 'mu.smod': 'SMOD 上的 AP<sub>50:95</sub>', 'mu.llvip': 'LLVIP 上的 AP<sub>50:95</sub>', 'mu.mfnet': 'MFNet 上的 mIoU',
    'm.gain': '比最优对比融合方法 {1} 高 <b>{0}</b>',
  },
};
let lang = 'en';
const t = key => STR[lang][key];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const label = scene => { const [ds, id] = scene.split('_'); return `${DATASET[ds]} ${id}`; };
const preload = src => { const im = new Image(); im.src = src; return im.decode().then(() => im); };
const NAMES = Object.fromEntries(GROUPS.flatMap(([, ms]) => ms));
const methodName = key => NAMES[key] ?? t(`in.${key}`);

function makeCompare(root) {
  const left = root.querySelector('.c-left');
  const right = root.querySelector('.c-right');
  const handle = root.querySelector('.c-handle');
  let pos = 50;
  let intro = null;
  let latest = 0;
  const set = p => {
    pos = Math.max(0, Math.min(100, p));
    root.style.setProperty('--pos', `${pos}%`);
    handle.setAttribute('aria-valuenow', Math.round(pos));
    root.classList.toggle('hide-left', pos < 18);
    root.classList.toggle('hide-right', pos > 82);
  };
  const stopIntro = () => { if (intro) { cancelAnimationFrame(intro); intro = null; } };
  const fromEvent = e => { const r = root.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
  root.addEventListener('pointerdown', e => {
    stopIntro();
    root.setPointerCapture(e.pointerId);
    root.classList.add('dragging');
    fromEvent(e);
  });
  root.addEventListener('pointermove', e => { if (root.classList.contains('dragging')) fromEvent(e); });
  const end = () => root.classList.remove('dragging');
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  handle.addEventListener('keydown', e => {
    const step = { ArrowLeft: -4, ArrowRight: 4, Home: -100, End: 100 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    stopIntro();
    set(pos + step);
  });
  set(50);
  return {
    async load(leftSrc, rightSrc) {
      const ticket = ++latest;
      root.classList.add('loading');
      const [, r] = await Promise.all([preload(leftSrc), preload(rightSrc)]);
      if (ticket !== latest) return;
      root.style.setProperty('--ar', r.naturalWidth / r.naturalHeight);
      left.src = leftSrc;
      right.src = rightSrc;
      root.classList.remove('loading');
    },
    sweep() {
      if (reduceMotion) return;
      const keys = [[0, 50], [900, 20], [2000, 80], [2900, 50]];
      const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      let t0 = null;
      const tick = now => {
        t0 ??= now;
        const dt = now - t0;
        const i = keys.findIndex(([k]) => k > dt);
        if (i === -1) { set(50); intro = null; return; }
        const [ka, va] = keys[i - 1];
        const [kb, vb] = keys[i];
        set(va + (vb - va) * ease((dt - ka) / (kb - ka)));
        intro = requestAnimationFrame(tick);
      };
      intro = requestAnimationFrame(tick);
    },
  };
}

function selectOne(container, button) {
  container.querySelectorAll('button').forEach(b => {
    b.classList.toggle('on', b === button);
    if (b.hasAttribute('aria-selected')) b.setAttribute('aria-selected', b === button);
  });
}

/* hero */
const hero = makeCompare(document.getElementById('hero-compare'));
const heroTag = document.getElementById('hero-left-tag');
const heroInput = document.getElementById('hero-input');
const heroThumbs = document.getElementById('hero-thumbs');
let heroScene = HERO[0];
let heroSide = 'both';
const tagHero = () => { heroTag.textContent = t(`in.${heroSide}`); };
const showHero = () => {
  tagHero();
  return hero.load(`images/hero/${heroScene}/${heroSide}.webp`, `images/hero/${heroScene}/ours.webp`);
};
HERO.forEach((scene, i) => {
  const b = document.createElement('button');
  b.className = i === 0 ? 'on' : '';
  b.setAttribute('aria-label', label(scene));
  b.innerHTML = `<img src="images/hero/${scene}/thumb.webp" alt="">`;
  b.addEventListener('click', () => { heroScene = scene; selectOne(heroThumbs, b); showHero(); });
  heroThumbs.append(b);
});
heroInput.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
  heroSide = b.dataset.input;
  selectOne(heroInput, b);
  showHero();
}));

/* comparison gallery */
const cmp = makeCompare(document.getElementById('cmp'));
const cmpTag = document.getElementById('cmp-left-tag');
const methodBox = document.getElementById('cmp-methods');
const sceneBox = document.getElementById('cmp-scenes');
let cmpScene = SCENES[0];
let cmpMethod = 'dspfusion';
const tagCmp = () => { cmpTag.textContent = methodName(cmpMethod); };
const showCmp = () => {
  tagCmp();
  methodBox.querySelectorAll('img').forEach(img => { img.src = `images/compare/${cmpScene}/${img.dataset.m}_t.webp`; });
  return cmp.load(`images/compare/${cmpScene}/${cmpMethod}.webp`, `images/compare/${cmpScene}/ours.webp`);
};
const methodButton = (key, name) => {
  const b = document.createElement('button');
  b.className = key === cmpMethod ? 'on' : '';
  const text = name ? `<span>${name}</span>` : `<span data-i18n="in.${key}">${document.querySelector(`[data-i18n="in.${key}"]`).innerHTML}</span>`;
  b.innerHTML = `<img data-m="${key}" alt="" loading="lazy">${text}`;
  b.addEventListener('click', () => { cmpMethod = key; selectOne(methodBox, b); showCmp(); });
  return b;
};
GROUPS.forEach(([groupKey, methods], g) => {
  const label = document.createElement('p');
  label.className = `picker-label l${g}`;
  label.dataset.i18n = groupKey;
  label.innerHTML = STR.en[groupKey];
  methodBox.append(label);
  if (g === 0) {
    methods.forEach(([key]) => { const b = methodButton(key); b.classList.add(`in-${key}`); methodBox.append(b); });
    return;
  }
  const row = document.createElement('div');
  row.className = `methods r${g}`;
  methods.forEach(([key, name]) => row.append(methodButton(key, name)));
  methodBox.append(row);
});
SCENES.forEach((scene, i) => {
  const b = document.createElement('button');
  b.className = i === 0 ? 'on' : '';
  b.innerHTML = `<img src="images/compare/${scene}/ours_t.webp" alt="" loading="lazy"><span>${label(scene)}</span>`;
  b.addEventListener('click', () => { cmpScene = scene; selectOne(sceneBox, b); showCmp(); });
  sceneBox.append(b);
});

/* metrics */
const metricBox = document.getElementById('metrics');
METRICS.forEach(m => {
  const [ours, best] = m.rows;
  const card = document.createElement('div');
  card.className = 'metric reveal';
  card.innerHTML = `
    <p class="m-kicker" data-i18n="${m.kicker}">${STR.en[m.kicker]}</p>
    <p class="m-value"><strong>${ours[1].toFixed(2)}</strong><span data-i18n="${m.unit}">${STR.en[m.unit]}</span></p>
    <p class="m-gain" data-tpl="m.gain" data-args="${(ours[1] - best[1]).toFixed(2)}|${best[0]}"></p>
    <div class="bars">${m.rows.map(([name, v], i) => `
      <div class="bar${i === 0 ? ' ours' : ''}" title="${name}: ${v.toFixed(2)}">
        <span>${name}</span>
        <div class="bar-track"><div class="bar-fill" data-w="${(v / m.max * 100).toFixed(2)}"></div></div>
        <span class="bar-val">${v.toFixed(2)}</span>
      </div>`).join('')}
    </div>`;
  metricBox.append(card);
});

/* language */
document.querySelectorAll('[data-i18n]').forEach(el => { STR.en[el.dataset.i18n] ??= el.innerHTML; });
const langBox = document.querySelector('.lang');
const applyLang = next => {
  lang = next;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = t(el.dataset.i18n); });
  document.querySelectorAll('[data-tpl]').forEach(el => {
    const args = el.dataset.args.split('|');
    el.innerHTML = t(el.dataset.tpl).replace(/\{(\d)\}/g, (_, i) => args[i]);
  });
  langBox.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  tagHero();
  tagCmp();
};
langBox.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
  localStorage.setItem('nf-lang', b.dataset.lang);
  applyLang(b.dataset.lang);
}));
applyLang(localStorage.getItem('nf-lang') ?? 'en');

showHero().then(() => setTimeout(() => hero.sweep(), 600));
new IntersectionObserver((entries, obs) => {
  if (!entries[0].isIntersecting) return;
  obs.disconnect();
  showCmp().then(() => cmp.sweep());
}, { rootMargin: '300px' }).observe(document.getElementById('cmp'));

/* citation */
const copyBtn = document.getElementById('copy-bib');
copyBtn.addEventListener('click', async () => {
  await navigator.clipboard.writeText(document.getElementById('bibtex').textContent);
  copyBtn.textContent = t('c.copied');
  setTimeout(() => { copyBtn.textContent = t('c.copy'); }, 1600);
});

/* reveal on scroll */
const revealer = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  e.target.querySelectorAll('.bar-fill').forEach(f => { f.style.width = `${f.dataset.w}%`; });
  revealer.unobserve(e.target);
}), { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealer.observe(el));

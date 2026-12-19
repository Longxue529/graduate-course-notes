/* ==========================================================================
   Graduate Course Notes — Interactive AI Tutor Sidebar (ai-tutor.js)
   Features:
   - Per-chapter pre-configured System Prompt extracted with lossless LaTeX
   - Highlight/select text (including KaTeX/MathJax formulas) -> add to sidebar
   - OpenCode Go first-class presets + live model catalog fetch + multi-protocol
     (OpenAI Chat Completions / OpenAI Responses / Anthropic Messages)
   - Real-time SSE streaming, reasoning foldout, Markdown + LaTeX rendering
   - LocalStorage persistence for API config, custom prompt, & per-chapter chat
   ========================================================================== */
(function () {
  'use strict';
  if (window.__AI_TUTOR_INIT__) return;

  // Skip non-chapter pages (course hub home, course index/catalog, 404)
  const pathLower = decodeURIComponent(location.pathname || '').toLowerCase();
  const isCatalogPage =
    !!document.getElementById('catalog') ||
    !!document.getElementById('resume') ||
    pathLower.endsWith('/index.html') ||
    pathLower.endsWith('/404.html') ||
    pathLower.includes('课程目录') ||
    !document.querySelector('main, article');
  if (isCatalogPage) return;

  window.__AI_TUTOR_INIT__ = true;

  const CFG_KEY = 'gcn-ai-tutor-config-v1';
  const UI_KEY = 'gcn-ai-tutor-ui-v1';
  const WORKER_ORIGIN = 'https://opencode-go-cors-proxy.pixel-pet-longxue.workers.dev';
  const OPENCODE_MODELS_URL = `${WORKER_ORIGIN}/inference/go/v1/models`;

  const PRESETS = {
    'opencode-go': {
      name: 'OpenCode Go（专属 Worker 反代 · 推荐全设备直连）',
      protocol: 'openai-chat',
      baseUrl: `${WORKER_ORIGIN}/inference/go/openai/v1`,
      model: 'deepseek-v4.1-flash',
      models: [
        { id: 'deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'glm-5.3', label: 'GLM-5.3 (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'glm-5.4', label: 'GLM-5.4 (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'kimi-k3.1-pro', label: 'Kimi K3.1 Pro (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'minimax-m4', label: 'MiniMax M4 (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'deepseek-v4-pro', label: 'DeepSeek V4 Pro (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'step-5', label: 'Step 5 (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'hy4-flash', label: 'Hy4 Flash (OpenAI Chat)', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'gpt-6-luna', label: 'GPT-6 Luna (Responses)', proto: 'openai-responses', path: '/inference/go/openai/v1' },
        { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (Anthropic)', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' },
        { id: 'qwen4-max', label: 'Qwen4 Max (Anthropic)', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' }
      ],
      hint: '已接入你的专属 Cloudflare Worker 反代（不保存 Key、仅限本站与本地来源、流式直通 opencode.ai），填入你的 OpenCode Go API Key 即可在电脑/手机直接问答！'
    },
    'opencode-go-anthropic': {
      name: 'OpenCode Go（专属 Worker · Anthropic 协议）',
      protocol: 'anthropic-messages',
      baseUrl: `${WORKER_ORIGIN}/inference/go/anthropic/v1`,
      model: 'claude-haiku-5-5',
      models: [
        { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' },
        { id: 'qwen4-max', label: 'Qwen4 Max', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' },
        { id: 'qwen3.8-max', label: 'Qwen3.8 Max', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' },
        { id: 'minimax-m3', label: 'MiniMax M3', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' }
      ],
      hint: '通过专属 Worker 反代调用 OpenCode Go 的 Anthropic /messages 模型（支持 Claude / Qwen4 Max / MiniMax M3）。'
    },
    'opencode-go-proxy': {
      name: 'OpenCode Go（本地代理 127.0.0.1:8787 · 备用）',
      protocol: 'openai-chat',
      baseUrl: 'http://127.0.0.1:8787/inference/go/openai/v1',
      model: 'deepseek-v4.1-flash',
      models: [
        { id: 'deepseek-v4.1-flash', label: 'DeepSeek V4.1 Flash', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'glm-5.3', label: 'GLM-5.3', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'glm-5.4', label: 'GLM-5.4', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'kimi-k3.1-pro', label: 'Kimi K3.1 Pro', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'minimax-m4', label: 'MiniMax M4', proto: 'openai-chat', path: '/inference/go/openai/v1' },
        { id: 'gpt-6-luna', label: 'GPT-6 Luna (Responses)', proto: 'openai-responses', path: '/inference/go/openai/v1' },
        { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (Anthropic)', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' },
        { id: 'qwen4-max', label: 'Qwen4 Max (Anthropic)', proto: 'anthropic-messages', path: '/inference/go/anthropic/v1' }
      ],
      hint: '离线/备用方案：配合仓库 tools/opencode_go_proxy.py 使用本机零依赖转发。'
    },
    'openrouter': {
      name: 'OpenRouter（浏览器原生直连 CORS）',
      protocol: 'openai-chat',
      baseUrl: 'https://openrouter.ai/api/v1',
      model: 'deepseek/deepseek-chat-v3-0324',
      models: [
        { id: 'deepseek/deepseek-chat-v3-0324', label: 'DeepSeek V3', proto: 'openai-chat' },
        { id: 'deepseek/deepseek-r1', label: 'DeepSeek R1', proto: 'openai-chat' },
        { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini', proto: 'openai-chat' },
        { id: 'anthropic/claude-3.7-sonnet', label: 'Claude 3.7 Sonnet', proto: 'openai-chat' }
      ],
      hint: 'OpenRouter 原生支持浏览器跨域直连，适合 GitHub Pages 与手机端零配置使用。'
    },
    'deepseek': {
      name: 'DeepSeek 官方 API',
      protocol: 'openai-chat',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
      models: [
        { id: 'deepseek-chat', label: 'deepseek-chat', proto: 'openai-chat' },
        { id: 'deepseek-reasoner', label: 'deepseek-reasoner', proto: 'openai-chat' }
      ],
      hint: '填写 DeepSeek 开放平台 API Key，支持思维链折叠展示。'
    },
    'siliconflow': {
      name: '硅基流动 SiliconFlow',
      protocol: 'openai-chat',
      baseUrl: 'https://api.siliconflow.cn/v1',
      model: 'deepseek-ai/DeepSeek-V3',
      models: [
        { id: 'deepseek-ai/DeepSeek-V3', label: 'DeepSeek-V3', proto: 'openai-chat' },
        { id: 'deepseek-ai/DeepSeek-R1', label: 'DeepSeek-R1', proto: 'openai-chat' },
        { id: 'Qwen/Qwen2.5-72B-Instruct', label: 'Qwen2.5-72B-Instruct', proto: 'openai-chat' }
      ],
      hint: '国内低延迟 OpenAI 兼容接口。'
    },
    'openai': {
      name: 'OpenAI 官方',
      protocol: 'openai-chat',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
      models: [
        { id: 'gpt-4o-mini', label: 'gpt-4o-mini', proto: 'openai-chat' },
        { id: 'gpt-4o', label: 'gpt-4o', proto: 'openai-chat' },
        { id: 'o3-mini', label: 'o3-mini', proto: 'openai-chat' }
      ],
      hint: 'OpenAI 官方标准接口。'
    },
    'ollama': {
      name: '本地 Ollama（无需 Key）',
      protocol: 'openai-chat',
      baseUrl: 'http://127.0.0.1:11434/v1',
      model: 'qwen2.5:14b',
      models: [
        { id: 'qwen2.5:14b', label: 'qwen2.5:14b', proto: 'openai-chat' },
        { id: 'deepseek-r1:14b', label: 'deepseek-r1:14b', proto: 'openai-chat' }
      ],
      hint: '本机运行 Ollama（启动时设置 OLLAMA_ORIGINS=* 允许网页访问），API Key 可留空。'
    },
    'custom': {
      name: '自定义 OpenAI / 反代 / OneAPI',
      protocol: 'openai-chat',
      baseUrl: '',
      model: '',
      models: [],
      hint: '填入任意兼容接口的 Base URL（如你的 Cloudflare Worker 反代或自建中转站）与模型名。'
    }
  };

  const CF_WORKER_SNIPPET = `export default {
  async fetch(req) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type, X-Api-Key, Anthropic-Version, Anthropic-Dangerous-Direct-Browser-Access"
    };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    const upstream = "https://opencode.ai" + url.pathname + url.search;
    const headers = new Headers(req.headers);
    headers.delete("origin"); headers.delete("referer"); headers.delete("host");
    const res = await fetch(upstream, { method: req.method, headers, body: req.method === "GET" ? undefined : req.body });
    const out = new Headers(res.headers);
    Object.entries(cors).forEach(([k, v]) => out.set(k, v));
    return new Response(res.body, { status: res.status, headers: out });
  }
};`;

  const safeStorage = {
    get(k, fallback) {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (_) {}
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (_) {}
    }
  };

  function detectCourseMeta() {
    const p = decodeURIComponent(location.pathname || '');
    const title = (document.querySelector('h1')?.textContent || document.title || '当前章节')
      .replace(/\s+/g, ' ')
      .trim();
    const docTitle = (document.title || '').trim();
    let courseKey = 'general';
    let courseName = '研究生课程讲义';
    let notation = '严格沿用本章正文中的符号、正负号与单位约定。';

    if (p.includes('/microwave/') || p.includes('高等微波网络') || docTitle.includes('高等微波网络')) {
      courseKey = 'microwave';
      courseName = '高等微波网络';
      notation = '采用时间因子 exp(+jωt)、均方根功率波（RMS power waves）与 SI 国际单位制；保持与本章 S/A/Z/Y 参数和耦合矩阵记号一致。';
    } else if (p.includes('/optimization/') || p.includes('Engineering-Optimization') || docTitle.includes('工程优化')) {
      courseKey = 'optimization';
      courseName = '工程优化方法';
      notation = '向量用粗体 \\mathbf{x}、\\mathbf{d}、\\boldsymbol{\\nabla}f，标量分量用普通字体，矩阵用大写字母，单位矩阵写为 \\mathrm{I}_n；面对工科研究生按板书风格分步推导。';
    } else if (p.includes('/electromagnetics/') || p.includes('Electromagnetic') || docTitle.includes('高等电磁场')) {
      courseKey = 'electromagnetics';
      courseName = '高等电磁场';
      notation = '采用 exp(jωt)；普通矢量使用上方箭头 \\vec{A}，单位矢量使用帽号 \\hat{x}，矢量相量同时保留波浪号与箭头，标量与张量不误加箭头。';
    }

    const fileStem = p.split('/').filter(Boolean).pop() || 'chapter';
    const chapterKey = `${courseKey}:${fileStem}`;
    return { courseKey, courseName, notation, title, chapterKey };
  }

  // Build MathJax DOM -> TeX map if MathJax 3 is loaded on this page
  function buildMathJaxMap() {
    const map = new Map();
    try {
      const list = window.MathJax?.startup?.document?.math;
      if (list) {
        for (const item of list) {
          if (item && item.typesetRoot && typeof item.math === 'string') {
            map.set(item.typesetRoot, { tex: item.math.trim(), display: !!item.display });
          }
        }
      }
    } catch (_) {}
    return map;
  }

  // Convert any DOM subtree/fragment to clean Markdown + lossless LaTeX
  function serializeNodeWithMath(node, mjxMap) {
    if (!node) return '';
    if (node.nodeType === Node.TEXT_NODE) {
      return node.nodeValue || '';
    }
    if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
      return '';
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName.toLowerCase();
      if (
        tag === 'script' || tag === 'style' || tag === 'noscript' ||
        tag === 'svg' || tag === 'canvas' || tag === 'nav' ||
        tag === 'footer' || tag === 'aside' || tag === 'button' ||
        tag === 'input' || tag === 'select'
      ) {
        return '';
      }
      if (
        node.id === 'ai-tutor-root' ||
        node.classList.contains('course-hub-nav') ||
        node.classList.contains('course-hub-back') ||
        node.classList.contains('toolbar') ||
        node.classList.contains('ai-tutor-fab') ||
        node.classList.contains('ai-tutor-sel-pop')
      ) {
        return '';
      }
      // KaTeX display or inline formula
      if (node.classList.contains('katex-display')) {
        const ann = node.querySelector('annotation[encoding="application/x-tex"]');
        if (ann && ann.textContent.trim()) {
          return `\n$$${ann.textContent.trim()}$$\n`;
        }
      }
      if (node.classList.contains('katex')) {
        const ann = node.querySelector('annotation[encoding="application/x-tex"]');
        if (ann && ann.textContent.trim()) {
          return `$${ann.textContent.trim()}$`;
        }
      }
      // MathJax 3 container
      if (tag === 'mjx-container') {
        const hit = mjxMap && mjxMap.get(node);
        if (hit && hit.tex) {
          return hit.display ? `\n$$${hit.tex}$$\n` : `$${hit.tex}$`;
        }
        const mml = node.querySelector('mjx-assistive-mml');
        if (mml) return ` ${mml.textContent.trim()} `;
        return '';
      }
      // Table row formatting
      if (tag === 'tr') {
        const cells = [...node.children]
          .filter(c => c.tagName === 'TD' || c.tagName === 'TH')
          .map(c => serializeNodeWithMath(c, mjxMap).replace(/\s+/g, ' ').trim());
        return cells.length ? `| ${cells.join(' | ')} |\n` : '';
      }
    }

    let out = '';
    for (const child of node.childNodes) {
      out += serializeNodeWithMath(child, mjxMap);
    }

    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName.toLowerCase();
      if (/^h[1-4]$/.test(tag)) {
        const lvl = Number(tag[1]);
        const clean = out.replace(/\s+/g, ' ').trim();
        return clean ? `\n\n${'#'.repeat(lvl)} ${clean}\n` : '';
      }
      if (tag === 'li') {
        const clean = out.replace(/[ \t]+/g, ' ').trim();
        return clean ? `- ${clean}\n` : '';
      }
      if (tag === 'p' || tag === 'blockquote' || tag === 'figcaption' || tag === 'section' || tag === 'div') {
        return `\n${out}\n`;
      }
      if (tag === 'br') return '\n';
    }
    return out;
  }

  function cleanText(raw) {
    return raw
      .replace(/\r/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n[ \t]+/g, '\n')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function extractChapterKnowledge(mode) {
    const mjxMap = buildMathJaxMap();
    const container = document.querySelector('main') || document.querySelector('article') || document.body;
    const full = cleanText(serializeNodeWithMath(container, mjxMap));
    const limit = mode === 'full' ? 38000 : 12000;
    if (full.length <= limit) {
      return { text: full, truncated: false, totalChars: full.length };
    }
    // Smart truncation: keep outline of all headings + prioritized blocks up to limit
    const headings = [...container.querySelectorAll('h1, h2, h3')]
      .map(h => cleanText(serializeNodeWithMath(h, mjxMap)))
      .filter(Boolean)
      .join('\n');
    const headPart = `【本章目录结构】\n${headings}\n\n【本章核心内容摘录（按 ${limit} 字标准模式自动截断，可切换“完整正文模式”加载全章）】\n`;
    const budget = Math.max(2000, limit - headPart.length - 80);
    // Keep front 75% + tail 25% (tail usually contains chapter summary & key formulas!)
    const frontLen = Math.floor(budget * 0.75);
    const tailLen = budget - frontLen;
    const excerpt =
      full.slice(0, frontLen).trim() +
      '\n\n……（中段部分已按标准模式省略，如需全章请切到“完整正文模式”）……\n\n' +
      full.slice(full.length - tailLen).trim();
    return { text: headPart + excerpt, truncated: true, totalChars: full.length };
  }

  function buildDefaultSystemPrompt(meta, mode) {
    const knowledge = extractChapterKnowledge(mode);
    const prompt = [
      `你是《${meta.courseName}》研究生课程的专属 AI 助教，正在辅导学生学习当前章节「${meta.title}」。`,
      '',
      '【教学与回答准则】',
      `1. 符号与约定：${meta.notation}`,
      '2. 忠于本章讲义：回答问题时优先结合下方提供的本章知识点、公式编号与小节标题；若学生引用了页面中选中的话语或公式，先定位它在本章中的上下文作用，再给出深入解释。',
      '3. 推导严谨且循序渐进：不跳步、不用“显然可得”敷衍，遇到关键步骤说明所用定理/恒等式与物理或几何直觉，并主动提示常见误区与适用条件。',
      '4. 公式排版：行内数学公式用 $...$，独立公式块用 $$...$$，便于前端直接渲染。',
      '',
      '【当前章节知识正文】',
      knowledge.text
    ].join('\n');
    return { prompt, knowledge };
  }

  // Extract selected text WITH lossless LaTeX for KaTeX / MathJax formulas
  function extractSelectionText(sel) {
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return '';
    const range = sel.getRangeAt(0);
    const common = range.commonAncestorContainer;
    const el = common.nodeType === Node.ELEMENT_NODE ? common : common.parentElement;
    if (!el) return '';
    // If selection is entirely inside a single KaTeX or MathJax element, grab whole formula TeX
    const katexAnc = el.closest && el.closest('.katex-display, .katex');
    if (katexAnc) {
      const ann = katexAnc.querySelector('annotation[encoding="application/x-tex"]');
      if (ann && ann.textContent.trim()) {
        return katexAnc.classList.contains('katex-display')
          ? `$$${ann.textContent.trim()}$$`
          : `$${ann.textContent.trim()}$`;
      }
    }
    const mjxAnc = el.closest && el.closest('mjx-container');
    if (mjxAnc) {
      const mjxMap = buildMathJaxMap();
      const hit = mjxMap.get(mjxAnc);
      if (hit && hit.tex) return hit.display ? `$$${hit.tex}$$` : `$${hit.tex}$`;
    }
    // General range: clone contents and serialize with KaTeX annotations / MathJax fallback
    const frag = range.cloneContents();
    // For MathJax inside cloned fragment, map via assistive-mml or original range nodes
    const mjxMap = buildMathJaxMap();
    if (mjxMap.size && frag.querySelector && frag.querySelector('mjx-container')) {
      const origMjx = [...(el.querySelectorAll ? el.querySelectorAll('mjx-container') : [])]
        .filter(n => range.intersectsNode(n));
      const clonedMjx = [...frag.querySelectorAll('mjx-container')];
      clonedMjx.forEach((cn, i) => {
        if (origMjx[i] && mjxMap.has(origMjx[i])) {
          mjxMap.set(cn, mjxMap.get(origMjx[i]));
        }
      });
    }
    const text = cleanText(serializeNodeWithMath(frag, mjxMap));
    return text || cleanText(sel.toString());
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderTexToHtml(tex, display) {
    const src = tex.trim();
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(src, {
          displayMode: display,
          throwOnError: false,
          strict: 'ignore'
        });
      } catch (_) {}
    }
    // MathJax 3 fallback: leave standard delimiters for MathJax.typesetPromise
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      return display ? `<div class="ait-mjx-block">\\[${escapeHtml(src)}\\]</div>` : `<span class="ait-mjx-inline">\\(${escapeHtml(src)}\\)</span>`;
    }
    return display ? `<pre><code>${escapeHtml(src)}</code></pre>` : `<code>${escapeHtml(src)}</code>`;
  }

  // Lightweight, safe Markdown + LaTeX renderer
  function renderMarkdownWithMath(rawText) {
    const text = String(rawText || '');
    const tokens = [];
    const hold = (html) => {
      const id = `@@AITOKEN_${tokens.length}@@`;
      tokens.push(html);
      return id;
    };

    // 1. Protect fenced code blocks
    let work = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) =>
      hold(`<pre><code class="lang-${escapeHtml(lang)}">${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`)
    );

    // 2. Protect inline code
    work = work.replace(/`([^`\n]+)`/g, (_, code) => hold(`<code>${escapeHtml(code)}</code>`));

    // 3. Protect display math: $$...$$ and \[...\]
    work = work.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => hold(renderTexToHtml(tex, true)));
    work = work.replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => hold(renderTexToHtml(tex, true)));

    // 4. Protect inline math: \(...\) and $...$ (avoid matching $100 currency)
    work = work.replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => hold(renderTexToHtml(tex, false)));
    work = work.replace(/(^|[^\\$])\$([^$\n]+?)\$/g, (m, pre, tex) => {
      if (/^\s|\s$/.test(tex) && /^\d/.test(tex.trim())) return m;
      return pre + hold(renderTexToHtml(tex, false));
    });

    // 5. Escape remaining HTML
    work = escapeHtml(work);

    // 6. Block parsing
    const lines = work.split('\n');
    const out = [];
    let i = 0;

    function fmtInline(s) {
      return s
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    }

    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }

      // Token-only block (code / display math)
      if (/^@@AITOKEN_\d+@@$/.test(line.trim())) {
        out.push(line.trim());
        i++;
        continue;
      }

      // Heading
      const hm = line.match(/^(#{1,4})\s+(.+)$/);
      if (hm) {
        const lvl = hm[1].length;
        out.push(`<h${lvl}>${fmtInline(hm[2])}</h${lvl}>`);
        i++;
        continue;
      }

      // Blockquote
      if (/^&gt;\s?/.test(line)) {
        const q = [];
        while (i < lines.length && /^&gt;\s?/.test(lines[i])) {
          q.push(fmtInline(lines[i].replace(/^&gt;\s?/, '')));
          i++;
        }
        out.push(`<blockquote>${q.join('<br>')}</blockquote>`);
        continue;
      }

      // Markdown table
      if (line.includes('|') && i + 1 < lines.length && /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1])) {
        const parseRow = (r) => r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => fmtInline(c.trim()));
        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].includes('|') && lines[i].trim()) {
          rows.push(parseRow(lines[i]));
          i++;
        }
        const th = headers.map(h => `<th>${h}</th>`).join('');
        const tb = rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
        out.push(`<table><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table>`);
        continue;
      }

      // Unordered list
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${fmtInline(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
          i++;
        }
        out.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          items.push(`<li>${fmtInline(lines[i].replace(/^\s*\d+[.)]\s+/, ''))}</li>`);
          i++;
        }
        out.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const p = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,4}\s|&gt;\s?|\s*[-*+]\s+|\s*\d+[.)]\s+|@@AITOKEN_\d+@@$)/.test(lines[i])
      ) {
        p.push(fmtInline(lines[i]));
        i++;
      }
      out.push(`<p>${p.join('<br>')}</p>`);
    }

    let html = out.join('\n');
    html = html.replace(/@@AITOKEN_(\d+)@@/g, (_, idx) => tokens[Number(idx)] || '');
    return html;
  }

  function typesetMathJaxIfNeeded(container) {
    if (!window.katex && window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      try {
        window.MathJax.typesetPromise([container]).catch(() => {});
      } catch (_) {}
    }
  }

  // Split <think>...</think> blocks from content if model embeds them in text
  function splitInlineThink(text, existingReasoning) {
    let reasoning = existingReasoning || '';
    let content = text || '';
    const openIdx = content.indexOf('<think>');
    if (openIdx !== -1) {
      const closeIdx = content.indexOf('</think>', openIdx + 7);
      if (closeIdx !== -1) {
        const inner = content.slice(openIdx + 7, closeIdx).trim();
        reasoning = reasoning ? `${reasoning}\n${inner}` : inner;
        content = (content.slice(0, openIdx) + content.slice(closeIdx + 8)).trimStart();
      } else {
        const inner = content.slice(openIdx + 7).trim();
        reasoning = reasoning ? `${reasoning}\n${inner}` : inner;
        content = content.slice(0, openIdx);
      }
    }
    return { reasoning, content };
  }

  function normalizeBaseUrl(url) {
    return String(url || '').trim().replace(/\/+$/, '');
  }

  // Unified multi-protocol streaming caller (OpenAI Chat / OpenAI Responses / Anthropic Messages)
  async function streamCompletion({ cfg, systemPrompt, history, sessionId, onChunk, signal }) {
    const base = normalizeBaseUrl(cfg.baseUrl);
    if (!base) throw new Error('请先在「⚙ API 设置」中填写 Base URL。');
    const model = String(cfg.model || '').trim();
    if (!model) throw new Error('请先在「⚙ API 设置」中选择或填写模型名称。');

    const proto = cfg.protocol || 'openai-chat';
    const apiKey = String(cfg.apiKey || '').trim();
    const needsKey = cfg.preset !== 'ollama';
    if (needsKey && !apiKey) {
      throw new Error('请先在「⚙ API 设置」中填入你的 API Key。');
    }

    let endpoint = '';
    const headers = { 'Content-Type': 'application/json' };
    if (
      sessionId &&
      (String(cfg.preset || '').startsWith('opencode-go') ||
        base.includes('opencode.ai') ||
        base.includes('opencode-go') ||
        base.includes('/inference/go/'))
    ) {
      headers['x-opencode-session'] = sessionId;
    }
    let bodyObj = {};

    if (proto === 'anthropic-messages') {
      endpoint = base.endsWith('/messages') ? base : `${base}/messages`;
      if (apiKey) {
        headers['x-api-key'] = apiKey;
        headers['Authorization'] = `Bearer ${apiKey}`;
      }
      headers['anthropic-version'] = '2023-06-01';
      headers['anthropic-dangerous-direct-browser-access'] = 'true';
      bodyObj = {
        model,
        max_tokens: 4096,
        stream: true,
        system: systemPrompt,
        messages: history.map(m => ({ role: m.role, content: m.content }))
      };
    } else if (proto === 'openai-responses') {
      endpoint = base.endsWith('/responses') ? base : `${base}/responses`;
      if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
      bodyObj = {
        model,
        stream: true,
        instructions: systemPrompt,
        input: history.map(m => ({ role: m.role, content: m.content }))
      };
    } else {
      // Standard OpenAI Chat Completions (OpenCode Go, DeepSeek, OpenRouter, SiliconFlow, Ollama, etc.)
      endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
      if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;
      if (base.includes('openrouter.ai')) {
        headers['HTTP-Referer'] = location.href;
        headers['X-Title'] = 'Graduate Course Notes AI Tutor';
      }
      bodyObj = {
        model,
        stream: true,
        temperature: typeof cfg.temperature === 'number' ? cfg.temperature : 0.4,
        messages: [
          { role: 'system', content: systemPrompt },
          ...history.map(m => ({ role: m.role, content: m.content }))
        ]
      };
    }

    let res;
    try {
      res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(bodyObj),
        signal
      });
    } catch (netErr) {
      if (netErr && netErr.name === 'AbortError') throw netErr;
      const err = new Error(netErr?.message || '网络请求失败（可能触发浏览器 CORS 跨域拦截）');
      err.isCorsLikely = true;
      err.endpoint = endpoint;
      throw err;
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      let detail = errText.slice(0, 320);
      try {
        const j = JSON.parse(errText);
        detail = j?.error?.message || j?.message || detail;
      } catch (_) {}
      throw new Error(`HTTP ${res.status}（${endpoint}）：${detail || res.statusText}`);
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    // Non-streaming JSON fallback
    if (!ct.includes('text/event-stream') && ct.includes('application/json')) {
      const data = await res.json();
      let content = '';
      let reasoning = '';
      if (proto === 'anthropic-messages') {
        const blocks = Array.isArray(data.content) ? data.content : [];
        for (const b of blocks) {
          if (b.type === 'thinking') reasoning += b.thinking || '';
          if (b.type === 'text') content += b.text || '';
        }
      } else if (proto === 'openai-responses') {
        content = data.output_text || '';
        if (!content && Array.isArray(data.output)) {
          for (const item of data.output) {
            for (const c of (item.content || [])) {
              if (c.text) content += c.text;
            }
          }
        }
      } else {
        const msg = data?.choices?.[0]?.message || {};
        content = msg.content || '';
        reasoning = msg.reasoning_content || msg.reasoning || '';
      }
      onChunk({ content, reasoning });
      return { content, reasoning };
    }

    // SSE Streaming reader
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buf = '';
    let content = '';
    let reasoning = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const parts = buf.split(/\r?\n\r?\n/);
      buf = parts.pop() || '';
      for (const block of parts) {
        const dataLines = block
          .split(/\r?\n/)
          .filter(l => l.startsWith('data:'))
          .map(l => l.slice(5).trim());
        if (!dataLines.length) continue;
        const payload = dataLines.join('\n');
        if (!payload || payload === '[DONE]') continue;
        let evt;
        try { evt = JSON.parse(payload); } catch (_) { continue; }

        if (proto === 'anthropic-messages') {
          if (evt.type === 'content_block_delta' && evt.delta) {
            if (evt.delta.type === 'text_delta' && evt.delta.text) content += evt.delta.text;
            if (evt.delta.type === 'thinking_delta' && evt.delta.thinking) reasoning += evt.delta.thinking;
          }
        } else if (proto === 'openai-responses') {
          if (evt.type === 'response.output_text.delta' && evt.delta) content += evt.delta;
          if (evt.type === 'response.reasoning_summary_text.delta' && evt.delta) reasoning += evt.delta;
          if (evt.type === 'response.completed' && evt.response?.output_text && !content) {
            content = evt.response.output_text;
          }
        } else {
          const delta = evt?.choices?.[0]?.delta;
          if (delta) {
            if (delta.reasoning_content) reasoning += delta.reasoning_content;
            else if (delta.reasoning) reasoning += delta.reasoning;
            if (delta.content) content += delta.content;
          }
        }
        onChunk({ content, reasoning });
      }
    }
    return { content, reasoning };
  }

  // =========================================================================
  // UI Construction & State Management
  // =========================================================================
  function mount() {
    const meta = detectCourseMeta();
    const historyKey = `gcn-ai-chat:${meta.chapterKey}`;
    const promptKey = `gcn-ai-prompt:${meta.chapterKey}`;
    const sessionKey = `gcn-ai-session:${meta.chapterKey}`;

    function makeSessionId() {
      const rand = (window.crypto && typeof window.crypto.randomUUID === 'function')
        ? window.crypto.randomUUID().replace(/-/g, '').slice(0, 16)
        : Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
      const safeSlug = meta.chapterKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 28);
      return `ses_gcn_${safeSlug}_${rand}`;
    }

    let sessionId = safeStorage.get(sessionKey, null);
    if (typeof sessionId !== 'string' || !sessionId.trim()) {
      sessionId = makeSessionId();
      safeStorage.set(sessionKey, sessionId);
    }

    const defaultCfg = {
      preset: 'opencode-go',
      protocol: PRESETS['opencode-go'].protocol,
      baseUrl: PRESETS['opencode-go'].baseUrl,
      model: PRESETS['opencode-go'].model,
      apiKey: '',
      temperature: 0.4,
      contextMode: 'standard'
    };
    const cfg = Object.assign({}, defaultCfg, safeStorage.get(CFG_KEY, {}));
    // Auto-migrate earlier direct opencode.ai URL to deployed Cloudflare Worker proxy
    if (cfg.baseUrl === 'https://opencode.ai/inference/go/openai/v1') {
      cfg.baseUrl = `${WORKER_ORIGIN}/inference/go/openai/v1`;
      safeStorage.set(CFG_KEY, cfg);
    } else if (cfg.baseUrl === 'https://opencode.ai/inference/go/anthropic/v1') {
      cfg.baseUrl = `${WORKER_ORIGIN}/inference/go/anthropic/v1`;
      safeStorage.set(CFG_KEY, cfg);
    }
    const uiState = Object.assign({ open: false, docked: true, width: 420 }, safeStorage.get(UI_KEY, {}));
    let messages = safeStorage.get(historyKey, []);
    if (!Array.isArray(messages)) messages = [];
    let quotes = [];
    let activeAbort = null;
    let liveModels = [];

    // Wait briefly if MathJax is still typesetting before building default system prompt
    let defaultPromptObj = buildDefaultSystemPrompt(meta, cfg.contextMode);
    let customPrompt = safeStorage.get(promptKey, null);
    let currentSystemPrompt = typeof customPrompt === 'string' && customPrompt.trim()
      ? customPrompt
      : defaultPromptObj.prompt;

    // Floating Toggle FAB
    const fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ai-tutor-fab' + (document.querySelector('.course-hub-back') ? ' has-hub-back' : '');
    fab.setAttribute('aria-label', '打开本章 AI 助教侧栏');
    fab.title = '打开本章 AI 助教（Alt + K）';
    fab.innerHTML = '<span>✦ AI 助教</span><span class="ai-tutor-fab-badge" id="ait-fab-badge"></span>';

    // Selection Floating Popover
    const selPop = document.createElement('div');
    selPop.className = 'ai-tutor-sel-pop';
    selPop.setAttribute('role', 'toolbar');
    selPop.setAttribute('aria-label', '选中文本快捷操作');
    selPop.innerHTML = `
      <button type="button" data-act="add" title="将选中的原文或公式添加到侧栏引用区">＋ 添加到侧栏</button>
      <button type="button" class="primary" data-act="ask" title="添加到侧栏并立即让 AI 结合本章内容解释">✦ 立即解释</button>
    `;

    // Main Sidebar Drawer (use <div> with role="complementary" so host <aside> styles never leak in)
    const root = document.createElement('div');
    root.id = 'ai-tutor-root';
    root.setAttribute('role', 'complementary');
    root.setAttribute('aria-label', '本章 AI 实时问答助教');
    root.innerHTML = `
      <div class="ait-resizer" id="ait-resizer" title="拖动调整侧栏宽度"></div>
      <div class="ait-header">
        <div class="ait-brand">
          <div class="ait-brand-top">
            <span>✦ AI 助教</span>
            <span class="ait-pill">${escapeHtml(meta.courseName)}</span>
          </div>
          <div class="ait-chapter-sub" title="${escapeHtml(meta.title)}">${escapeHtml(meta.title)}</div>
        </div>
        <div class="ait-header-actions">
          <button type="button" class="ait-icon-btn" id="ait-btn-prompt" title="查看/编辑预置的本章系统提示词">📋 提示词</button>
          <button type="button" class="ait-icon-btn" id="ait-btn-settings" title="配置 OpenCode Go 或其他 AI API">⚙ API</button>
          <button type="button" class="ait-icon-btn" id="ait-btn-dock" title="切换并排固定/悬浮覆盖">📌</button>
          <button type="button" class="ait-icon-btn" id="ait-btn-close" title="关闭侧栏 (Esc)">✕</button>
        </div>
      </div>

      <div class="ait-status-bar">
        <span id="ait-status-text"><span class="ait-status-dot"></span>待配置 API</span>
        <button type="button" class="ait-status-link" id="ait-btn-clear">清空本页对话</button>
      </div>

      <!-- Panel 1: API Settings -->
      <div class="ait-panel" id="ait-panel-settings">
        <div class="ait-field">
          <div class="ait-label-row">
            <label for="ait-preset">服务预设（已预留 OpenCode Go 接口）</label>
            <button type="button" class="ait-status-link" id="ait-btn-proxy-help">CORS 代理指南</button>
          </div>
          <select id="ait-preset" class="ait-select"></select>
          <div class="ait-hint" id="ait-preset-hint"></div>
        </div>

        <div class="ait-field">
          <div class="ait-label-row">
            <label for="ait-base-url">API Base URL</label>
            <select id="ait-protocol" class="ait-select" style="width:auto;padding:2px 6px;font-size:11px;">
              <option value="openai-chat">OpenAI /chat/completions</option>
              <option value="openai-responses">OpenAI /responses</option>
              <option value="anthropic-messages">Anthropic /messages</option>
            </select>
          </div>
          <input id="ait-base-url" class="ait-input" type="url" placeholder="https://opencode.ai/inference/go/openai/v1" autocomplete="off">
        </div>

        <div class="ait-field">
          <div class="ait-label-row">
            <label for="ait-model">模型 ID</label>
            <button type="button" class="ait-status-link" id="ait-btn-fetch-models">🔄 拉取 OpenCode Go 模型</button>
          </div>
          <div class="ait-row">
            <select id="ait-model-select" class="ait-select" style="max-width:52%;"></select>
            <input id="ait-model" class="ait-input" type="text" placeholder="如 deepseek-v4.1-flash">
          </div>
        </div>

        <div class="ait-field">
          <div class="ait-label-row">
            <label for="ait-api-key">API Key（仅存本机浏览器 localStorage，不上传服务器）</label>
            <button type="button" class="ait-status-link" id="ait-btn-toggle-key">显示</button>
          </div>
          <input id="ait-api-key" class="ait-input" type="password" placeholder="填入你的 OpenCode Go Key 或其他平台 Key" autocomplete="off">
        </div>

        <div class="ait-row" style="margin-top:8px;">
          <button type="button" class="ait-btn primary" id="ait-btn-save-cfg">保存配置</button>
          <button type="button" class="ait-btn" id="ait-btn-test-cfg">测试连接</button>
          <button type="button" class="ait-btn danger" id="ait-btn-wipe-key" style="margin-left:auto;">清除 Key</button>
        </div>
        <div id="ait-cfg-msg"></div>

        <div id="ait-proxy-help-box" style="display:none;">
          <div class="ait-alert warn">
            <strong>OpenCode Go 浏览器直连 CORS 解决方案：</strong><br>
            <code>opencode.ai</code> 推理接口目前未对浏览器跨域返回 <code>Access-Control-Allow-Origin</code>，直接从前端网页调用会被浏览器拦截（但模型列表可直连）。有两种 10 秒解决方案：
            <br><br>
            <strong>方案 A · 本机零依赖代理（电脑看课推荐）：</strong>
            <pre>python tools/opencode_go_proxy.py</pre>
            启动后，上方预设切到 <b>OpenCode Go（本地代理 127.0.0.1:8787）</b> 即可直接调用。
            <br><br>
            <strong>方案 B · Cloudflare Worker 免费反代（线上/手机随时用）：</strong>
            部署下方 Worker 后，将 Base URL 改为 <code>https://你的域名.workers.dev/inference/go/openai/v1</code>：
            <pre id="ait-cf-snippet"></pre>
            <button type="button" class="ait-btn" id="ait-btn-copy-cf" style="margin-top:6px;">复制 Cloudflare Worker 代码</button>
          </div>
        </div>
      </div>

      <!-- Panel 2: Pre-configured Chapter System Prompt -->
      <div class="ait-panel" id="ait-panel-prompt">
        <div class="ait-field">
          <div class="ait-label-row">
            <label for="ait-context-mode">本章预置知识上下文模式</label>
            <span class="ait-hint" id="ait-prompt-stats" style="margin:0;"></span>
          </div>
          <div class="ait-row">
            <select id="ait-context-mode" class="ait-select">
              <option value="standard">标准模式（≤12,000 字，目录+核心推导+总结）</option>
              <option value="full">完整正文模式（≤38,000 字，几乎完整章节与公式）</option>
            </select>
            <button type="button" class="ait-btn" id="ait-btn-reset-prompt">重置为本章默认</button>
          </div>
        </div>
        <div class="ait-field">
          <div class="ait-label-row">
            <label for="ait-system-prompt">当前章节系统提示词（已自动提取正文与 LaTeX 公式，可微调）</label>
          </div>
          <textarea id="ait-system-prompt" class="ait-textarea mono" rows="10"></textarea>
          <div class="ait-row" style="margin-top:6px;">
            <button type="button" class="ait-btn primary" id="ait-btn-save-prompt">保存本章提示词</button>
            <span class="ait-hint" id="ait-prompt-saved" style="margin:0;"></span>
          </div>
        </div>
      </div>

      <!-- Chat History -->
      <div class="ait-messages" id="ait-messages"></div>

      <!-- Selected Quotes Tray -->
      <div class="ait-quotes" id="ait-quotes"></div>

      <!-- Composer -->
      <div class="ait-composer">
        <div class="ait-composer-box">
          <textarea id="ait-input" placeholder="输入问题（Enter 发送，Shift+Enter 换行）…… 也可以直接划选正文或公式添加到上方引用区"></textarea>
          <div class="ait-composer-bar">
            <span class="ait-composer-tip">划选正文/公式可一键添加引用 · Alt+K 开关</span>
            <div class="ait-row">
              <button type="button" class="ait-btn danger" id="ait-btn-stop" style="display:none;">■ 停止</button>
              <button type="button" class="ait-btn primary" id="ait-btn-send">发送 ↵</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(selPop);
    document.body.appendChild(root);

    const el = (id) => document.getElementById(id);
    const refs = {
      fabBadge: el('ait-fab-badge'),
      resizer: el('ait-resizer'),
      btnPrompt: el('ait-btn-prompt'),
      btnSettings: el('ait-btn-settings'),
      btnDock: el('ait-btn-dock'),
      btnClose: el('ait-btn-close'),
      statusText: el('ait-status-text'),
      btnClear: el('ait-btn-clear'),
      panelSettings: el('ait-panel-settings'),
      panelPrompt: el('ait-panel-prompt'),
      preset: el('ait-preset'),
      presetHint: el('ait-preset-hint'),
      protocol: el('ait-protocol'),
      baseUrl: el('ait-base-url'),
      modelSelect: el('ait-model-select'),
      model: el('ait-model'),
      apiKey: el('ait-api-key'),
      btnToggleKey: el('ait-btn-toggle-key'),
      btnFetchModels: el('ait-btn-fetch-models'),
      btnProxyHelp: el('ait-btn-proxy-help'),
      proxyHelpBox: el('ait-proxy-help-box'),
      cfSnippet: el('ait-cf-snippet'),
      btnCopyCf: el('ait-btn-copy-cf'),
      btnSaveCfg: el('ait-btn-save-cfg'),
      btnTestCfg: el('ait-btn-test-cfg'),
      btnWipeKey: el('ait-btn-wipe-key'),
      cfgMsg: el('ait-cfg-msg'),
      contextMode: el('ait-context-mode'),
      promptStats: el('ait-prompt-stats'),
      systemPrompt: el('ait-system-prompt'),
      btnResetPrompt: el('ait-btn-reset-prompt'),
      btnSavePrompt: el('ait-btn-save-prompt'),
      promptSaved: el('ait-prompt-saved'),
      messages: el('ait-messages'),
      quotes: el('ait-quotes'),
      input: el('ait-input'),
      btnSend: el('ait-btn-send'),
      btnStop: el('ait-btn-stop')
    };

    refs.cfSnippet.textContent = CF_WORKER_SNIPPET;

    // Populate Preset Select
    Object.entries(PRESETS).forEach(([key, p]) => {
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = p.name;
      refs.preset.appendChild(opt);
    });

    function updatePromptStats() {
      const len = currentSystemPrompt.length;
      const approxTokens = Math.round(len * 0.65);
      const isCustom = typeof customPrompt === 'string' && customPrompt.trim().length > 0;
      refs.promptStats.textContent = `${len.toLocaleString()} 字（约 ${approxTokens.toLocaleString()} tokens）${isCustom ? ' · 已自定义' : ' · 本章自动提取'}`;
    }

    function refreshModelDropdown() {
      const p = PRESETS[cfg.preset] || PRESETS.custom;
      const list = (cfg.preset.startsWith('opencode-go') && liveModels.length) ? liveModels : (p.models || []);
      refs.modelSelect.innerHTML = '';
      if (!list.length) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = '手动输入模型名 →';
        refs.modelSelect.appendChild(opt);
        return;
      }
      const placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.textContent = `选择预设模型 (${list.length})…`;
      refs.modelSelect.appendChild(placeholder);
      list.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.label || m.id;
        if (m.id === cfg.model) opt.selected = true;
        refs.modelSelect.appendChild(opt);
      });
    }

    function syncSettingsUI() {
      const p = PRESETS[cfg.preset] || PRESETS.custom;
      refs.preset.value = PRESETS[cfg.preset] ? cfg.preset : 'custom';
      refs.presetHint.textContent = p.hint || '';
      refs.protocol.value = cfg.protocol || 'openai-chat';
      refs.baseUrl.value = cfg.baseUrl || '';
      refs.model.value = cfg.model || '';
      refs.apiKey.value = cfg.apiKey || '';
      refs.contextMode.value = cfg.contextMode || 'standard';
      refs.systemPrompt.value = currentSystemPrompt;
      refreshModelDropdown();
      updatePromptStats();
      updateStatusBar();
    }

    function updateStatusBar() {
      const ready = (cfg.preset === 'ollama' || Boolean(cfg.apiKey && cfg.apiKey.trim())) && Boolean(cfg.baseUrl && cfg.model);
      const modelShort = cfg.model || '未选模型';
      const label = ready
        ? `<span class="ait-status-dot ready"></span>已就绪 · ${escapeHtml(modelShort)}`
        : `<span class="ait-status-dot"></span>尚未填写 API Key（点击右上角 ⚙ API）`;
      refs.statusText.innerHTML = label;
    }

    function applySidebarLayout() {
      const w = Math.max(340, Math.min(700, Number(uiState.width) || 420));
      document.documentElement.style.setProperty('--ait-width', `${w}px`);
      root.classList.toggle('open', !!uiState.open);
      fab.classList.toggle('is-open', !!uiState.open);
      const canDock = window.innerWidth >= 1180;
      document.body.classList.toggle('ai-tutor-docked', !!(uiState.open && uiState.docked && canDock));
      refs.btnDock.classList.toggle('active', !!uiState.docked);
      refs.btnDock.title = uiState.docked ? '当前：宽屏并排固定（点击改为悬浮覆盖）' : '当前：悬浮覆盖（点击改为宽屏并排）';
      safeStorage.set(UI_KEY, uiState);
    }

    function openSidebar(focusInput) {
      uiState.open = true;
      applySidebarLayout();
      if (focusInput) setTimeout(() => refs.input.focus(), 160);
    }

    function closeSidebar() {
      uiState.open = false;
      applySidebarLayout();
    }

    function togglePanel(which) {
      const showSettings = which === 'settings' && !refs.panelSettings.classList.contains('open');
      const showPrompt = which === 'prompt' && !refs.panelPrompt.classList.contains('open');
      refs.panelSettings.classList.toggle('open', showSettings);
      refs.panelPrompt.classList.toggle('open', showPrompt);
      refs.btnSettings.classList.toggle('active', showSettings);
      refs.btnPrompt.classList.toggle('active', showPrompt);
    }

    function renderQuotes() {
      refs.fabBadge.textContent = quotes.length ? String(quotes.length) : '';
      if (!quotes.length) {
        refs.quotes.innerHTML = '';
        return;
      }
      refs.quotes.innerHTML = quotes.map((q, idx) => `
        <div class="ait-quote-chip">
          <div class="ait-quote-text" title="${escapeHtml(q)}"><strong>引用 ${idx + 1}：</strong>${escapeHtml(q)}</div>
          <button type="button" class="ait-quote-del" data-idx="${idx}" title="移除此引用">×</button>
        </div>
      `).join('');
    }

    function addQuote(text) {
      const t = cleanText(text);
      if (!t) return;
      if (!quotes.includes(t)) {
        quotes.push(t);
        if (quotes.length > 6) quotes.shift();
      }
      renderQuotes();
    }

    function renderMessages() {
      if (!messages.length) {
        refs.messages.innerHTML = `
          <div class="ait-empty">
            <h4>已预载「${escapeHtml(meta.title)}」全章知识</h4>
            <p>直接提问，或用鼠标在左侧讲义中<strong>划选任意话语 / 数学公式</strong>，点击浮动按钮即可添加到这里，让 AI 结合本章上下文为你分步拆解。</p>
            <div class="ait-quick-grid">
              <button type="button" class="ait-quick-chip" data-q="请用简洁结构总结本章最核心的公式、物理/数学意义与适用条件。">总结本章核心公式</button>
              <button type="button" class="ait-quick-chip" data-q="请梳理本章最容易混淆的 3 个易错点，并举例说明为什么容易错。">梳理本章易错点</button>
              <button type="button" class="ait-quick-chip" data-q="请结合本章知识点，出 2 道有代表性的研究生水平思考/计算题，先只给题目和提示，等我回答后再给完整解析。">出 2 道本章自测题</button>
              <button type="button" class="ait-quick-chip" data-q="请把本章从核心问题到关键定理/公式的逻辑主线串讲一遍，帮助我建立直觉。">串讲本章逻辑主线</button>
            </div>
          </div>
        `;
        return;
      }
      refs.messages.innerHTML = messages.map((m, idx) => {
        const isUser = m.role === 'user';
        const isErr = m.role === 'error';
        const roleLabel = isUser ? '你' : (isErr ? '连接提示' : `AI 助教${m.model ? ' · ' + m.model : ''}`);
        const split = isUser || isErr ? { reasoning: '', content: m.content } : splitInlineThink(m.content, m.reasoning);
        const thinkHtml = split.reasoning
          ? `<details class="ait-think"><summary>思考过程（${split.reasoning.length} 字）</summary><div class="ait-think-body">${escapeHtml(split.reasoning)}</div></details>`
          : '';
        const bodyHtml = isErr
          ? m.html || escapeHtml(m.content)
          : renderMarkdownWithMath(split.content || (m.streaming ? '正在思考…' : ''));
        const actions = isUser
          ? `<button type="button" data-copy="${idx}">复制</button>`
          : (isErr ? '' : `<button type="button" data-copy="${idx}">复制 Markdown</button><button type="button" data-retry="${idx}">重试</button>`);
        return `
          <div class="ait-msg ${isUser ? 'user' : (isErr ? 'error' : 'assistant')}" data-msg-idx="${idx}">
            <div class="ait-msg-meta">
              <span>${escapeHtml(roleLabel)}</span>
              <span class="ait-msg-actions">${actions}</span>
            </div>
            <div class="ait-msg-bubble">${thinkHtml}${bodyHtml}</div>
          </div>
        `;
      }).join('');
      typesetMathJaxIfNeeded(refs.messages);
      refs.messages.scrollTop = refs.messages.scrollHeight;
    }

    function persistMessages() {
      const clean = messages.filter(m => m.role === 'user' || m.role === 'assistant').slice(-40).map(m => ({
        role: m.role,
        content: m.content,
        reasoning: m.reasoning || '',
        model: m.model || ''
      }));
      safeStorage.set(historyKey, clean);
    }

    function buildCorsHelpHtml(err) {
      const ep = escapeHtml(err.endpoint || cfg.baseUrl || '');
      return `
        <p><strong>请求被网络或浏览器 CORS 策略拦截</strong>（目标：<code>${ep}</code>）</p>
        <p>${escapeHtml(err.message || '')}</p>
        <p>若你正在使用 <strong>OpenCode Go</strong>，因为 <code>opencode.ai</code> 推理接口目前未对浏览器跨域返回 <code>Access-Control-Allow-Origin</code>，请选用以下任一方式：</p>
        <ul>
          <li><strong>本地电脑最省事</strong>：运行 <code>python tools/opencode_go_proxy.py</code>，然后在 ⚙ API 中切到「OpenCode Go（本地代理 127.0.0.1:8787）」。</li>
          <li><strong>线上 / 手机端</strong>：点右上角 ⚙ API →「CORS 代理指南」，复制内置的 Cloudflare Worker 反代代码（免费）并填入你的 Worker 域名。</li>
          <li><strong>零代理直连</strong>：也可以切到支持浏览器原生 CORS 的 OpenRouter / 本地 Ollama 等接口。</li>
        </ul>
      `;
    }

    async function sendPrompt(overrideText) {
      if (activeAbort) return;
      const typed = typeof overrideText === 'string' ? overrideText.trim() : refs.input.value.trim();
      if (!typed && !quotes.length) return;

      // Check API readiness
      if (cfg.preset !== 'ollama' && (!cfg.apiKey || !cfg.apiKey.trim())) {
        openSidebar(false);
        if (!refs.panelSettings.classList.contains('open')) togglePanel('settings');
        refs.cfgMsg.innerHTML = '<div class="ait-alert warn">请先在此填入 API Key（支持 OpenCode Go / OpenRouter / DeepSeek 等），保存后即可实时提问。</div>';
        refs.apiKey.focus();
        return;
      }

      const attached = quotes.slice();
      quotes = [];
      renderQuotes();
      if (typeof overrideText !== 'string') refs.input.value = '';

      let fullUserContent = '';
      if (attached.length) {
        const quoteBlock = attached
          .map((q, i) => `> **引用原文${attached.length > 1 ? ' ' + (i + 1) : ''}**：${q.replace(/\n/g, '\n> ')}`)
          .join('\n\n');
        fullUserContent = typed
          ? `${quoteBlock}\n\n${typed}`
          : `${quoteBlock}\n\n请结合当前章节内容，详细解释以上选中内容（包括物理/数学含义、关键推导步骤与易错点）。`;
      } else {
        fullUserContent = typed;
      }

      messages.push({ role: 'user', content: fullUserContent });
      const assistantMsg = { role: 'assistant', content: '', reasoning: '', model: cfg.model, streaming: true };
      messages.push(assistantMsg);
      renderMessages();

      activeAbort = new AbortController();
      refs.btnSend.disabled = true;
      refs.btnStop.style.display = 'inline-flex';

      const historyPayload = messages
        .slice(0, -1)
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .slice(-16);

      let lastRender = 0;
      try {
        await streamCompletion({
          cfg,
          systemPrompt: currentSystemPrompt,
          history: historyPayload,
          sessionId,
          signal: activeAbort.signal,
          onChunk: ({ content, reasoning }) => {
            assistantMsg.content = content;
            assistantMsg.reasoning = reasoning;
            const now = Date.now();
            if (now - lastRender > 80) {
              lastRender = now;
              renderMessages();
            }
          }
        });
        assistantMsg.streaming = false;
        if (!assistantMsg.content && !assistantMsg.reasoning) {
          assistantMsg.content = '（接口未返回正文内容，请检查模型名与协议是否匹配。）';
        }
        persistMessages();
        renderMessages();
      } catch (err) {
        assistantMsg.streaming = false;
        if (err && err.name === 'AbortError') {
          if (!assistantMsg.content) assistantMsg.content = '（已手动停止生成）';
          persistMessages();
          renderMessages();
        } else {
          // Replace empty assistant placeholder with error card
          messages.pop();
          messages.push({
            role: 'error',
            content: err?.message || String(err),
            html: err?.isCorsLikely ? buildCorsHelpHtml(err) : `<p><strong>调用失败：</strong>${escapeHtml(err?.message || String(err))}</p>`
          });
          renderMessages();
        }
      } finally {
        activeAbort = null;
        refs.btnSend.disabled = false;
        refs.btnStop.style.display = 'none';
      }
    }

    // Event bindings: header & drawer controls
    fab.addEventListener('click', () => openSidebar(true));
    refs.btnClose.addEventListener('click', closeSidebar);
    refs.btnSettings.addEventListener('click', () => togglePanel('settings'));
    refs.btnPrompt.addEventListener('click', () => togglePanel('prompt'));
    refs.btnDock.addEventListener('click', () => {
      uiState.docked = !uiState.docked;
      applySidebarLayout();
    });
    refs.btnClear.addEventListener('click', () => {
      if (activeAbort) activeAbort.abort();
      messages = [];
      safeStorage.del(historyKey);
      sessionId = makeSessionId();
      safeStorage.set(sessionKey, sessionId);
      renderMessages();
    });

    // Settings handlers
    refs.preset.addEventListener('change', () => {
      const key = refs.preset.value;
      const p = PRESETS[key] || PRESETS.custom;
      cfg.preset = key;
      if (p.baseUrl) cfg.baseUrl = p.baseUrl;
      if (p.protocol) cfg.protocol = p.protocol;
      if (p.model) cfg.model = p.model;
      syncSettingsUI();
    });

    refs.modelSelect.addEventListener('change', () => {
      const id = refs.modelSelect.value;
      if (!id) return;
      refs.model.value = id;
      cfg.model = id;
      const p = PRESETS[cfg.preset] || PRESETS.custom;
      const pool = (cfg.preset.startsWith('opencode-go') && liveModels.length) ? liveModels : (p.models || []);
      const found = pool.find(m => m.id === id);
      if (found) {
        if (found.proto) {
          cfg.protocol = found.proto;
          refs.protocol.value = found.proto;
        }
        // Preserve proxy origin if user is using a local proxy or Cloudflare Worker for OpenCode Go
        if (found.path && cfg.preset.startsWith('opencode-go')) {
          try {
            const cur = new URL(refs.baseUrl.value || p.baseUrl);
            const nextUrl = `${cur.origin}${found.path}`;
            refs.baseUrl.value = nextUrl;
            cfg.baseUrl = nextUrl;
          } catch (_) {}
        }
      }
    });

    refs.btnToggleKey.addEventListener('click', () => {
      const show = refs.apiKey.type === 'password';
      refs.apiKey.type = show ? 'text' : 'password';
      refs.btnToggleKey.textContent = show ? '隐藏' : '显示';
    });

    refs.btnProxyHelp.addEventListener('click', () => {
      const open = refs.proxyHelpBox.style.display === 'none';
      refs.proxyHelpBox.style.display = open ? 'block' : 'none';
    });

    refs.btnCopyCf.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(CF_WORKER_SNIPPET);
        refs.btnCopyCf.textContent = '已复制 ✓';
        setTimeout(() => { refs.btnCopyCf.textContent = '复制 Cloudflare Worker 代码'; }, 1800);
      } catch (_) {}
    });

    refs.btnFetchModels.addEventListener('click', async () => {
      refs.btnFetchModels.disabled = true;
      refs.cfgMsg.innerHTML = '<div class="ait-alert">正在从 OpenCode Go 拉取最新可用模型目录…</div>';
      try {
        const res = await fetch(OPENCODE_MODELS_URL);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        const items = (json.data || []).filter(m => m && m.type === 'chat');
        liveModels = items.map(m => {
          const rec = m.recommended_api || 'chat-completions';
          let proto = 'openai-chat';
          let path = '/inference/go/openai/v1';
          if (rec === 'messages') { proto = 'anthropic-messages'; path = '/inference/go/anthropic/v1'; }
          else if (rec === 'responses') { proto = 'openai-responses'; path = '/inference/go/openai/v1'; }
          return {
            id: m.id,
            label: `${m.name || m.id} (${rec})`,
            proto,
            path
          };
        });
        refreshModelDropdown();
        refs.cfgMsg.innerHTML = `<div class="ait-alert ok">已同步 OpenCode Go 线上最新 ${liveModels.length} 个对话模型！选中模型将自动匹配协议与路径。</div>`;
      } catch (e) {
        refs.cfgMsg.innerHTML = `<div class="ait-alert err">拉取模型列表失败：${escapeHtml(e.message)}</div>`;
      } finally {
        refs.btnFetchModels.disabled = false;
      }
    });

    function saveSettingsFromInputs() {
      cfg.preset = refs.preset.value;
      cfg.protocol = refs.protocol.value;
      cfg.baseUrl = normalizeBaseUrl(refs.baseUrl.value);
      cfg.model = refs.model.value.trim();
      cfg.apiKey = refs.apiKey.value.trim();
      safeStorage.set(CFG_KEY, cfg);
      updateStatusBar();
    }

    refs.btnSaveCfg.addEventListener('click', () => {
      saveSettingsFromInputs();
      refs.cfgMsg.innerHTML = '<div class="ait-alert ok">配置已保存至本机浏览器（全站所有课程章节自动共享）。</div>';
    });

    refs.btnWipeKey.addEventListener('click', () => {
      cfg.apiKey = '';
      refs.apiKey.value = '';
      safeStorage.set(CFG_KEY, cfg);
      updateStatusBar();
      refs.cfgMsg.innerHTML = '<div class="ait-alert">已清除本地保存的 API Key。</div>';
    });

    refs.btnTestCfg.addEventListener('click', async () => {
      saveSettingsFromInputs();
      refs.btnTestCfg.disabled = true;
      refs.cfgMsg.innerHTML = '<div class="ait-alert">正在发送最小测试请求…</div>';
      try {
        let preview = '';
        await streamCompletion({
          cfg,
          systemPrompt: '只回复两个字：连通。',
          history: [{ role: 'user', content: '测试连接' }],
          sessionId,
          onChunk: ({ content }) => { preview = content; }
        });
        refs.cfgMsg.innerHTML = `<div class="ait-alert ok">连接成功！模型响应：${escapeHtml(preview.slice(0, 80) || 'OK')}</div>`;
      } catch (err) {
        refs.cfgMsg.innerHTML = `<div class="ait-alert err">${err.isCorsLikely ? buildCorsHelpHtml(err) : escapeHtml(err.message)}</div>`;
      } finally {
        refs.btnTestCfg.disabled = false;
      }
    });

    // System Prompt Panel handlers
    refs.contextMode.addEventListener('change', () => {
      cfg.contextMode = refs.contextMode.value;
      safeStorage.set(CFG_KEY, cfg);
      if (!customPrompt) {
        defaultPromptObj = buildDefaultSystemPrompt(meta, cfg.contextMode);
        currentSystemPrompt = defaultPromptObj.prompt;
        refs.systemPrompt.value = currentSystemPrompt;
        updatePromptStats();
      }
    });

    refs.btnSavePrompt.addEventListener('click', () => {
      const val = refs.systemPrompt.value.trim();
      if (!val) return;
      customPrompt = val;
      currentSystemPrompt = val;
      safeStorage.set(promptKey, val);
      updatePromptStats();
      refs.promptSaved.textContent = '已保存 ✓';
      setTimeout(() => { refs.promptSaved.textContent = ''; }, 1800);
    });

    refs.btnResetPrompt.addEventListener('click', () => {
      customPrompt = null;
      safeStorage.del(promptKey);
      defaultPromptObj = buildDefaultSystemPrompt(meta, cfg.contextMode);
      currentSystemPrompt = defaultPromptObj.prompt;
      refs.systemPrompt.value = currentSystemPrompt;
      updatePromptStats();
      refs.promptSaved.textContent = '已重置为本章默认提取内容 ✓';
      setTimeout(() => { refs.promptSaved.textContent = ''; }, 2000);
    });

    // Messages quick chips, copy, retry
    refs.messages.addEventListener('click', async (e) => {
      const chip = e.target.closest('.ait-quick-chip');
      if (chip) {
        sendPrompt(chip.dataset.q);
        return;
      }
      const copyBtn = e.target.closest('button[data-copy]');
      if (copyBtn) {
        const m = messages[Number(copyBtn.dataset.copy)];
        if (m) {
          try {
            await navigator.clipboard.writeText(m.content);
            copyBtn.textContent = '已复制 ✓';
            setTimeout(() => { copyBtn.textContent = m.role === 'user' ? '复制' : '复制 Markdown'; }, 1500);
          } catch (_) {}
        }
        return;
      }
      const retryBtn = e.target.closest('button[data-retry]');
      if (retryBtn) {
        const idx = Number(retryBtn.dataset.retry);
        if (idx > 0 && messages[idx - 1]?.role === 'user') {
          const prevUser = messages[idx - 1].content;
          messages = messages.slice(0, idx - 1);
          sendPrompt(prevUser);
        }
      }
    });

    // Quote removal
    refs.quotes.addEventListener('click', (e) => {
      const btn = e.target.closest('.ait-quote-del');
      if (!btn) return;
      quotes.splice(Number(btn.dataset.idx), 1);
      renderQuotes();
    });

    // Composer send / stop
    refs.btnSend.addEventListener('click', () => sendPrompt());
    refs.btnStop.addEventListener('click', () => { if (activeAbort) activeAbort.abort(); });
    refs.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        sendPrompt();
      }
    });

    // =======================================================================
    // Highlight / Selection -> Add to Sidebar Popover
    // =======================================================================
    let pendingSelectionText = '';

    function hideSelPop() {
      selPop.classList.remove('visible');
    }

    function updateSelPop() {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        hideSelPop();
        return;
      }
      const anchor = sel.anchorNode;
      const anchorEl = anchor && (anchor.nodeType === Node.ELEMENT_NODE ? anchor : anchor.parentElement);
      if (!anchorEl || root.contains(anchorEl) || selPop.contains(anchorEl) || fab.contains(anchorEl)) {
        hideSelPop();
        return;
      }
      const text = extractSelectionText(sel);
      if (!text || text.length < 2) {
        hideSelPop();
        return;
      }
      pendingSelectionText = text.slice(0, 2400);
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) {
        hideSelPop();
        return;
      }
      selPop.classList.add('visible');
      const popW = selPop.offsetWidth || 210;
      const popH = selPop.offsetHeight || 36;
      const maxRight = uiState.open && window.innerWidth >= 1180
        ? window.innerWidth - (Number(uiState.width) || 420)
        : window.innerWidth;
      const left = Math.max(10, Math.min(maxRight - popW - 10, rect.left + rect.width / 2 - popW / 2));
      const rawTop = rect.top > popH + 14 ? rect.top - popH - 8 : rect.bottom + 8;
      const top = Math.max(10, Math.min(window.innerHeight - popH - 10, rawTop));
      selPop.style.left = `${left}px`;
      selPop.style.top = `${top}px`;
    }

    document.addEventListener('mouseup', () => setTimeout(updateSelPop, 12));
    document.addEventListener('keyup', (e) => {
      if (e.shiftKey || e.key === 'ArrowLeft' || e.key === 'ArrowRight') setTimeout(updateSelPop, 12);
    });
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      let touchSelTimer = null;
      document.addEventListener('selectionchange', () => {
        clearTimeout(touchSelTimer);
        touchSelTimer = setTimeout(updateSelPop, 240);
      });
    }
    document.addEventListener('mousedown', (e) => {
      if (!selPop.contains(e.target)) hideSelPop();
    });
    window.addEventListener('scroll', hideSelPop, { passive: true });

    selPop.addEventListener('mousedown', (e) => e.preventDefault());
    selPop.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-act]');
      if (!btn || !pendingSelectionText) return;
      const act = btn.dataset.act;
      const picked = pendingSelectionText;
      hideSelPop();
      try { window.getSelection()?.removeAllRanges(); } catch (_) {}
      addQuote(picked);
      openSidebar(act === 'add');
      if (act === 'ask') {
        sendPrompt('请结合本章上下文，详细解释这段选中的内容（包括含义、推导思路和易错点）。');
      }
    });

    // Resizer drag
    let resizing = false;
    refs.resizer.addEventListener('mousedown', (e) => {
      resizing = true;
      refs.resizer.classList.add('dragging');
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!resizing) return;
      uiState.width = Math.max(340, Math.min(700, window.innerWidth - e.clientX));
      applySidebarLayout();
    });
    window.addEventListener('mouseup', () => {
      if (!resizing) return;
      resizing = false;
      refs.resizer.classList.remove('dragging');
    });
    window.addEventListener('resize', applySidebarLayout);

    // Keyboard shortcuts: Alt+K toggles sidebar, Esc closes
    document.addEventListener('keydown', (e) => {
      if (e.altKey && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        uiState.open ? closeSidebar() : openSidebar(true);
      } else if (e.key === 'Escape' && uiState.open) {
        closeSidebar();
      }
    });

    // If MathJax finishes typesetting asynchronously, refresh default chapter prompt once
    if (window.MathJax?.startup?.promise && !customPrompt) {
      window.MathJax.startup.promise.then(() => {
        if (!customPrompt) {
          defaultPromptObj = buildDefaultSystemPrompt(meta, cfg.contextMode);
          currentSystemPrompt = defaultPromptObj.prompt;
          refs.systemPrompt.value = currentSystemPrompt;
          updatePromptStats();
        }
      }).catch(() => {});
    }

    syncSettingsUI();
    renderQuotes();
    renderMessages();
    applySidebarLayout();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 40));
  } else {
    setTimeout(mount, 40);
  }
})();

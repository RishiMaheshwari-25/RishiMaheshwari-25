"""Generates the animated SVG panels used by README.md.

Edit the text below, then run:  python assets/build.py
"""
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).parent

BG, PANEL, CHIP = "#121015", "#1a161c", "#261d26"
LINE, PINK, ROSE = "#4a2f3e", "#f49ac1", "#e08aaa"
TITLE, TEXT, MUTED = "#f9dce8", "#e6e1e5", "#a99ca6"

SANS = "'Segoe UI', -apple-system, 'DejaVu Sans', Helvetica, Arial, sans-serif"
MONO = "'JetBrains Mono', 'SFMono-Regular', Consolas, 'DejaVu Sans Mono', Menlo, monospace"

CSS = f"""
.s{{font-family:{SANS}}} .m{{font-family:{MONO}}} .b{{font-weight:700}}
.up{{animation:up .8s cubic-bezier(.2,.7,.2,1) both}}
@keyframes up{{from{{opacity:0;transform:translateY(14px)}}to{{opacity:1;transform:translateY(0)}}}}
.tw{{animation:tw 3s ease-in-out infinite}}
@keyframes tw{{0%,100%{{opacity:.2}}50%{{opacity:1}}}}
.run{{stroke-dasharray:12 88;animation:run 7s linear infinite}}
@keyframes run{{to{{stroke-dashoffset:-100}}}}
@media (prefers-reduced-motion:reduce){{*{{animation:none!important}}}}
"""


def svg(name, w, h, body, label, css=""):
    (OUT / name).write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" '
        f'viewBox="0 0 {w} {h}" role="img" aria-label="{escape(label)}">\n'
        f"<style>{CSS}{css}</style>\n{body}\n</svg>\n",
        encoding="utf-8",
    )


def text(x, y, s, size, fill, cls="s", extra=""):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" '
            f'class="{cls}" {extra}>{escape(s)}</text>')


def up(delay, inner):
    return f'<g class="up" style="animation-delay:{delay:.2f}s">{inner}</g>'


def frame(w, h, fill=PANEL, r=16, delay=0.0):
    """Rounded panel with a soft light travelling around its border."""
    box = f'x="1.5" y="1.5" width="{w - 3}" height="{h - 3}" rx="{r}"'
    return (f'<rect {box} fill="{fill}" stroke="{LINE}" stroke-width="1.5"/>'
            f'<rect {box} fill="none" stroke="{PINK}" stroke-width="1.8" '
            f'stroke-linecap="round" pathLength="100" class="run" '
            f'style="animation-delay:-{delay}s"/>')


def chips(x, y, labels, delay, size=14):
    out = []
    for i, label in enumerate(labels):
        w = round(len(label) * size * 0.64) + 24
        out.append(up(delay + i * 0.07,
                      f'<rect x="{x}" y="{y}" width="{w}" height="31" rx="8" fill="{CHIP}" stroke="{LINE}"/>'
                      + text(x + w / 2, y + 20.5, label, size, PINK, "s b", 'text-anchor="middle"')))
        x += w + 9
    return "".join(out)


# ---------------------------------------------------------------- hero
def hero():
    w, h = 1100, 300
    stars = [(890, 46, 7), (960, 75, 5), (850, 134, 5), (1000, 174, 6), (930, 220, 5),
             (760, 58, 3), (700, 190, 3), (1055, 232, 4), (640, 34, 3), (805, 250, 3)]
    body = [
        f'<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">'
        f'<stop offset="0" stop-color="#151017"/><stop offset="1" stop-color="#3a1a2d"/></linearGradient>'
        f'<radialGradient id="glow"><stop offset="0" stop-color="{PINK}" stop-opacity=".35"/>'
        f'<stop offset="1" stop-color="{PINK}" stop-opacity="0"/></radialGradient>'
        f'<linearGradient id="tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{PINK}" stop-opacity="0"/>'
        f'<stop offset="1" stop-color="#fff"/></linearGradient>'
        f'<mask id="moon"><rect width="{w}" height="{h}" fill="#fff"/><circle cx="1038" cy="52" r="36" fill="#000"/></mask></defs>',
        frame(w, h, "url(#g)", 18),
    ]
    for i, (x, y, s) in enumerate(stars):
        body.append(f'<rect x="{x}" y="{y}" width="{s}" height="{s}" rx="1" fill="{ROSE}" '
                    f'class="tw" style="animation-delay:-{i * 0.7:.1f}s"/>')
    body += [
        '<g class="float"><circle cx="1016" cy="72" r="80" fill="url(#glow)" class="breathe"/>'
        f'<circle cx="1016" cy="72" r="40" fill="{ROSE}" mask="url(#moon)"/></g>',
        '<g transform="translate(620 30) rotate(18)"><rect class="shoot" width="90" height="2" rx="1" fill="url(#tail)"/></g>',
        up(.1, text(40, 52, "✦  RISHI MAHESHWARI", 16, PINK, "m", 'letter-spacing="1"')),
        up(.3, text(40, 108, "FULL-STACK DEVELOPER", 40, TITLE, "s b")),
        up(.5, text(40, 147, "MERN STACK  /  GENERATIVE AI", 23, PINK, "s b", 'xml:space="preserve"')),
    ]
    # typed tagline: a clip that widens one character at a time, followed by a caret
    line = "Building products, not just projects."
    cw, n = 11.4, len(line)
    body += [
        f'<clipPath id="type"><rect x="40" y="172" height="32" width="{n * cw}">'
        f'<animate attributeName="width" dur="9s" repeatCount="indefinite" calcMode="discrete" '
        f'values="{";".join(f"{i * cw:.1f}" for i in range(n + 1))}" '
        f'keyTimes="{";".join(f"{i * 0.4 / n:.4f}" for i in range(n + 1))}"/></rect></clipPath>',
        f'<g clip-path="url(#type)">{text(40, 195, line, 19, TEXT, "m", f"textLength=\"{n * cw}\" lengthAdjust=\"spacingAndGlyphs\"")}</g>',
        f'<rect y="178" width="10" height="21" fill="{PINK}" class="caret" x="{40 + n * cw + 3}">'
        f'<animate attributeName="x" dur="9s" repeatCount="indefinite" calcMode="discrete" '
        f'values="{";".join(f"{43 + i * cw:.1f}" for i in range(n + 1))}" '
        f'keyTimes="{";".join(f"{i * 0.4 / n:.4f}" for i in range(n + 1))}"/></rect>',
        up(.7, text(40, 232, "Backend engineering  ·  LLMs  ·  RAG  ·  AI agents", 16, MUTED, "s", 'xml:space="preserve"')),
        chips(40, 252, ["MERN", "LangChain", "LangGraph", "Kubernetes"], .9, 13),
    ]
    css = """
.float{animation:float 6s ease-in-out infinite}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}
.breathe{animation:tw 5s ease-in-out infinite}
.caret{animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.shoot{opacity:0;animation:shoot 6s ease-in infinite 1.5s}
@keyframes shoot{0%{opacity:0;transform:translateX(0)}4%{opacity:1}16%,100%{opacity:0;transform:translateX(260px)}}
"""
    svg("hero.svg", w, h, "".join(body),
        "Rishi Maheshwari, Full-Stack Developer. MERN Stack and Generative AI. "
        "Building products, not just projects.", css)


def heading(name, num, title):
    w, h = 1100, 56
    end = 130 + len(title) * 15
    body = (f'<rect x="1" y="6" width="{w - 2}" height="44" rx="12" fill="{BG}"/>'
            + up(.1, text(20, 36, num, 23, PINK, "m b") + text(68, 36, "—", 23, MUTED, "m")
                 + text(108, 36, title, 23, TITLE, "m", f'textLength="{len(title) * 14}"'))
            + f'<line x1="{end}" y1="28" x2="1076" y2="28" stroke="{LINE}" stroke-width="1.5"/>'
            + f'<line x1="{end}" y1="28" x2="1076" y2="28" stroke="{PINK}" stroke-width="2" pathLength="100" class="run"/>')
    svg(name, w, h, body, f"{num} {title}")


# ---------------------------------------------------------------- about
def about():
    w, h = 1100, 236
    body = [frame(w, h),
            up(.1, text(28, 50, "Hey, I'm Rishi.", 25, PINK, "s b")),
            '<g transform="translate(208 50)"><text class="wave" font-size="25">👋</text></g>']
    for i, s in enumerate(["Full-stack developer exploring the intersection of web engineering",
                           "and applied AI. I enjoy taking an idea from concept to product:",
                           "shaping interfaces, APIs, and the architecture behind them."]):
        body.append(up(.25 + i * .15, text(28, 90 + i * 29, s, 16, TEXT)))
    body.append(up(.8, text(28, 197, "B.Tech IIoT  ·  GGSIPU Delhi  ·  2028  ·  CGPA 8.31", 14.5, MUTED,
                            "s b", 'xml:space="preserve"')))
    # terminal window on the right
    body.append(f'<rect x="660" y="24" width="412" height="188" rx="12" fill="{BG}" stroke="{LINE}"/>')
    for i, c in enumerate(["#f7768e", "#e0af68", "#9ece6a"]):
        body.append(f'<circle cx="{682 + i * 18}" cy="44" r="5" fill="{c}"/>')
    body.append(text(1054, 49, "now.js", 12, MUTED, "m", 'text-anchor="end"'))
    rows = [("const now = {", TITLE), ('  building: "Lumora",', PINK),
            ('  learning: ["LangGraph", "Agents"],', PINK),
            ('  practising: "DSA in C++",', PINK),
            ('  openTo: "collaboration",', PINK), ("};", TITLE)]
    for i, (s, c) in enumerate(rows):
        body.append(up(.6 + i * .25, text(680, 80 + i * 23, s, 14, c, "m", 'xml:space="preserve"')))
    body.append(f'<rect x="704" y="183" width="8" height="16" fill="{PINK}" class="caret"/>')
    css = """
.wave{display:inline-block;animation:wave 2.6s ease-in-out infinite;transform-origin:20px -4px}
@keyframes wave{0%,60%,100%{transform:rotate(0)}10%,30%{transform:rotate(16deg)}20%,40%{transform:rotate(-8deg)}}
.caret{animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
"""
    svg("about.svg", w, h, "".join(body),
        "Hey, I'm Rishi. Full-stack developer exploring web engineering and applied AI. "
        "B.Tech IIoT, GGSIPU Delhi, 2028, CGPA 8.31. Currently building Lumora.", css)


# ---------------------------------------------------------------- stack
def stack():
    w, h = 1100, 344
    groups = [
        ("LANGUAGES & FRONTEND", ["C++", "JavaScript", "HTML", "CSS", "React", "Redux Toolkit", "Tailwind", "Sass"]),
        ("BACKEND, DATA & REAL-TIME", ["Node.js", "Express", "REST", "JWT", "Socket.IO", "MongoDB", "Mongoose", "Redis"]),
        ("AI ENGINEERING", ["LangChain", "LangGraph", "RAG", "LLMs", "Groq", "Tavily", "Pinecone"]),
        ("DEV TOOLS & INFRA", ["Git", "GitHub", "Postman", "VS Code", "Docker", "Kubernetes", "Vercel", "Render", "ImageKit"]),
    ]
    body = [frame(w, h, delay=2)]
    for i, (name, items) in enumerate(groups):
        y = 38 + i * 78
        body.append(up(i * .15, text(28, y, name, 14, PINK, "m", 'letter-spacing="1"')))
        body.append(chips(28, y + 16, items, .2 + i * .15))
    svg("stack.svg", w, h, "".join(body),
        " ".join(f"{n}: {', '.join(i)}." for n, i in groups))


# ---------------------------------------------------------------- projects
def card(name, title, sub, points, tags, offset):
    w, h = 540, 270
    body = [frame(w, h, delay=offset),
            f'<g class="up"><text x="24" y="44" font-size="19" fill="{PINK}" class="s tw">◈</text>'
            + text(52, 44, title, 20, PINK, "s b", 'letter-spacing=".5"') + "</g>",
            text(505, 45, "↗", 22, MUTED, "s nudge"),
            up(.15, text(24, 76, sub, 15, MUTED, "s b"))]
    for i, p in enumerate(points):
        body.append(up(.3 + i * .12, text(24, 118 + i * 28, f"• {p}", 14.5, TEXT)))
    body.append(chips(24, 216, tags, .7, 13.5))
    css = """
.nudge{animation:nudge 2.4s ease-in-out infinite}
@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}
"""
    svg(name, w, h, "".join(body), f"{title}: {sub}. {'. '.join(points)}.", css)


def button(name, label, mark):
    w = len(label) * 9 + 62
    body = (frame(w, 38, CHIP, 10)
            + text(20, 25, mark, 15, PINK, "s tw")
            + text(40, 24.5, label, 13.5, PINK, "s b", 'letter-spacing=".5"'))
    svg(name, w, 38, body, label)


def footer():
    w, h = 1100, 130

    def wave(y, a, color, op, dur):
        d = f"M0 {y}" + "".join(f" q137.5 {-a if i % 2 == 0 else a} 275 0" for i in range(8)) + f" V{h} H0Z"
        return (f'<path d="{d}" fill="{color}" opacity="{op}">'
                f'<animateTransform attributeName="transform" type="translate" from="0 0" to="-550 0" '
                f'dur="{dur}s" repeatCount="indefinite"/></path>')

    body = (f'<clipPath id="c"><rect width="{w}" height="{h}" rx="18"/></clipPath><g clip-path="url(#c)">'
            f'<rect width="{w}" height="{h}" fill="{BG}"/>'
            + wave(92, 34, "#3a1a2d", 1, 11) + wave(102, 28, "#6b2f4e", .7, 8) + wave(114, 22, ROSE, .45, 6)
            + up(.2, text(550, 40, "SMART INDIA HACKATHON 2026  ·  CLEARED ROUND 2", 15, PINK, "s b",
                          'text-anchor="middle" letter-spacing="1" xml:space="preserve"'))
            + up(.4, text(550, 68, "Open to learning, collaboration and opportunities. Thanks for visiting ✦",
                          14, MUTED, "s", 'text-anchor="middle"'))
            + "</g>")
    svg("footer.svg", w, h, body,
        "Smart India Hackathon 2026, cleared round 2. Open to learning, collaboration and opportunities.")


hero()
heading("h-about.svg", "01", "A LITTLE ABOUT ME")
about()
heading("h-stack.svg", "02", "WHAT I’M WORKING WITH")
stack()
heading("h-builds.svg", "03", "SELECTED BUILDS")
card("lumora.svg", "LUMORA", "Prompt-to-website sandbox platform",
     ["AI-assisted website building", "Agent orchestration + file tools", "Isolated Kubernetes sandboxes"],
     ["React", "LangChain", "Kubernetes"], 0)
card("vendra.svg", "VENDRA", "Multi-vendor MERN commerce",
     ["Buyer + seller experiences", "JWT RBAC + Redis token blacklist", "Variants, cart, wishlist, payments"],
     ["MongoDB", "Express", "Redis"], 1.7)
card("nexora.svg", "NEXORA", "AI-powered conversational search",
     ["Perplexity-inspired chatbot", "PDF ingestion + retrieval workflows", "Vector search with Pinecone"],
     ["LLMs", "RAG", "Pinecone"], 3.4)
card("more.svg", "MORE EXPERIMENTS", "Small builds & explorations",
     ["Frontend interactions", "Product interfaces", "New tools and engineering ideas"],
     ["JavaScript", "React", "Explore"], 5.1)
heading("h-activity.svg", "04", "GITHUB ACTIVITY")
button("btn-github.svg", "GITHUB", "✦")
button("btn-linkedin.svg", "LINKEDIN", "◈")
button("btn-vendra.svg", "VENDRA LIVE", "●")
button("btn-nexora.svg", "NEXORA LIVE", "●")
footer()

"""Import first-party static content. Requires Python and BeautifulSoup 4."""
from __future__ import annotations

import argparse
from datetime import date, datetime
import json
from pathlib import Path, PurePosixPath
import posixpath
import re
import shutil
import subprocess
from urllib.parse import urlsplit, urlunsplit

from bs4 import BeautifulSoup, Comment, Tag


REPO = Path(__file__).resolve().parents[1]
LEGACY_RESUME = "docs/Anubhav Yadav DS Resume Updated.pdf"
RESUME = "docs/Anubhav_Yadav_AI_Resume_Updated.pdf"
OUT = REPO / "src/content/restored"
PUBLIC = REPO / "public"
TAGS = set("""
    a abbr article aside b blockquote br button caption code dd details div dl dt em figcaption
    figure h2 h3 h4 h5 h6 hr i img input kbd label li ol p picture pre s section small source
    span strong sub summary sup table tbody td th thead time tr ul
    svg defs g line rect text circle polygon polyline path lineargradient stop title desc
""".split())
ATTRS = set("""
    class id href src srcset type rel title alt width height loading decoding for min max step value
    checked disabled tabindex role datetime colspan rowspan scope media download data-step data-stage data-cx data-cy
    viewbox d x y x1 x2 y1 y2 x2 y2 cx cy r rx ry dx dy xlink:href fill stroke stroke-width
    stroke-linecap stroke-linejoin stroke-dasharray stroke-opacity fill-opacity opacity transform
    points font-family font-size font-weight text-anchor dominant-baseline offset stop-color
    stop-opacity gradientunits gradienttransform preserveaspectratio xmlns
""".split())
SVG_TAGS = set("svg defs g line rect text circle polygon polyline path lineargradient stop title desc".split())


def text(elem):
    return " ".join(elem.get_text(" ", strip=True).split())


def write(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def data_literal(source, name):
    # Parse static literals from source with TypeScript's AST. Never execute source JavaScript.
    parse = """
      const fs = require('node:fs');
      const ts = require('typescript');
      const file = ts.createSourceFile('original.js', fs.readFileSync(0,'utf8'), ts.ScriptTarget.Latest, true);
      function literal(node) {
        if (ts.isObjectLiteralExpression(node)) return Object.fromEntries(node.properties.map(p => {
          if (!ts.isPropertyAssignment(p) || (!ts.isIdentifier(p.name) && !ts.isStringLiteral(p.name))) throw Error('Unsupported property');
          return [p.name.text, literal(p.initializer)];
        }));
        if (ts.isArrayLiteralExpression(node)) return node.elements.map(literal);
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
        if (ts.isNumericLiteral(node)) return Number(node.text);
        if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
        if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
        throw Error('Nonliteral expression');
      }
      function find(node) {
        if (ts.isVariableDeclaration(node) && node.name.getText() === process.argv[1]) return node.initializer;
        return ts.forEachChild(node, find);
      }
      const result = find(file);
      if (!result) throw Error('Missing ' + process.argv[1]);
      process.stdout.write(JSON.stringify(literal(result)));
    """
    result = subprocess.run(["node", "-e", parse, name], input=source, text=True, encoding="utf-8", capture_output=True, check=True, cwd=REPO)
    return json.loads(result.stdout)


def safe_url(value, original):
    value = value.strip()
    if value.startswith("#"):
        return value
    parsed = urlsplit(value)
    if parsed.scheme:
        return value if parsed.scheme in {"https", "http", "mailto", "tel"} else None
    if parsed.netloc or "\\" in value:
        return None
    path = posixpath.normpath(posixpath.join(posixpath.dirname(original), parsed.path)).lstrip("/")
    if path == "index.html":
        path = ""
    elif path.endswith(".html"):
        path = path.removesuffix(".html") + "/"
    elif path == LEGACY_RESUME:
        path = RESUME
    elif path.startswith("images/"):
        path = "media/" + path.removeprefix("images/")
    return urlunsplit(("", "", "/" + path, parsed.query, parsed.fragment))


def sanitize(node, original):
    # Preserve the document, semantic markup, visual diagrams and known widget hooks.
    root = BeautifulSoup(str(node), "html.parser")
    for comment in root.find_all(string=lambda entry: isinstance(entry, Comment)):
        comment.extract()
    for tag in root.find_all(["script", "style", "iframe", "template", "object", "embed", "noscript"]):
        tag.decompose()
    for tag in list(root.find_all(True)):
        if tag.name not in TAGS:
            tag.unwrap()
            continue
        for key in list(tag.attrs):
            if tag.name == "svg" and key in ("width", "height") and tag[key] == "auto":
                del tag[key]
                continue
            if tag.get("role") == "button" and key == "aria-selected":
                tag["aria-pressed"] = tag.attrs.pop(key)
                continue
            if key in ("href", "src", "xlink:href", "srcset"):
                parts = str(tag[key]).split(",") if key == "srcset" else [str(tag[key])]
                urls = []
                for part in parts:
                    val, *descriptor = part.strip().split(maxsplit=1) if key == "srcset" else [part]
                    url = safe_url(val, original)
                    if url is not None:
                        urls.append(" ".join([url, *descriptor]))
                if urls:
                    tag[key] = ", ".join(urls)
                else:
                    del tag[key]
            elif key not in ATTRS and not key.startswith("aria-"):
                if key == "style" and (
                    tag.name in SVG_TAGS
                    or re.fullmatch(r"display:\s*none;?", str(tag[key]).strip())
                ):
                    continue
                if key not in ("data-bs-target",):
                    del tag[key]

    for accordion in root.select(".accordion-item"):
        question = accordion.select_one(".accordion-button")
        answer = accordion.select_one(".accordion-body")
        if question and answer:
            block = root.new_tag("details")
            if answer.parent.get("id"):
                block["id"] = answer.parent["id"]
            summary = root.new_tag("summary")
            summary.string = text(question)
            block.append(summary)
            for child in list(answer.contents):
                block.append(child.extract())
            accordion.replace_with(block)

    if original.startswith("blog/"):
        previous_level = 1
        for heading in root.find_all(re.compile(r"^h[2-6]$")):
            level = min(int(heading.name[1]), previous_level + 1)
            heading.name = f"h{level}"
            previous_level = level

    for table in root.find_all("table"):
        wrap = root.new_tag("div", attrs={"class": "table-scroll", "role": "region", "aria-label": "Scrollable table", "tabindex": "0"})
        table.wrap(wrap)

    for tag in root.select("pre > code"):
        lang = next((token.removeprefix("language-") for token in tag.get("class", []) if token.startswith("language-")), "")
        if not lang:
            content = tag.get_text()
            lang = "python" if re.search(r"^(?:import |from |def )", content, re.M) else "text"
        if lang != "text" and not tag.find(True):
            parts = re.split(r'(#.*?$|//.*?$|"[^"\n]*"|\\x27[^\\x27\n]*\\x27|\b(?:from|import|def|class|return|for|in|if|elif|else|with|as|raise|print|True|False|None|const|let|function|async|await|try|except|SELECT|FROM|WHERE)\b|\b\d+(?:\.\d+)?\b)', tag.get_text(), flags=re.M)
            tag.clear()
            for index, part in enumerate(parts):
                if index % 2:
                    style = "comment" if part.startswith(("#","//")) else "string" if part[0] in "'\"" else "number" if part[0].isdigit() else "keyword"
                    highlight = root.new_tag("span", attrs={"class": "code-" + style})
                    highlight.string = part
                    tag.append(highlight)
                elif part:
                    tag.append(part)
        tag.parent["class"] = [*tag.parent.get("class", []), "code-block"]

    return "".join(str(child) for child in root.contents)


def import_portfolio(source):
    def read(path):
        return BeautifulSoup((source / path).read_text(encoding="utf-8"), "html.parser")

    def copy(source_path, output_path):
        target = PUBLIC / output_path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source / source_path, target)

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "articles").mkdir(exist_ok=True)
    for name in ["portrait-cutout.webp", "Gemini_4_argon.jpg"]:
        copy("images/" + name, "media/" + name)
    for image in sorted((source / "images/blog").glob("*.webp")):
        copy(f"images/blog/{image.name}", f"media/blog/{image.name}")

    home = read("index.html")
    original_js = (source / "script.js").read_text(encoding="utf-8")
    featured = []
    for card in home.select("#featured-projects .project-card"):
        featured.append({
            "slug": PurePosixPath(card.img["src"]).stem,
            "summary": text(card.find("p")),
            "status": text(card.select_one("h5 + span")) if card.select_one("h5 + span") else "",
            "metric": text(card.select_one(".metric-badge")) if card.select_one(".metric-badge") else "",
        })
    roles = data_literal(original_js, "words")
    cases = data_literal(original_js, "projectData")
    projects_page = read("projects.html")
    categories = {b["data-filter"]: text(b) for b in projects_page.select(".project-filter-btn[data-filter]")}
    projects = []
    featured_metrics = {
        "legal-hr-assistant": "0.91 RAGAs Faithfulness", "clat-oracle-ai": "Sub-second Passage RAG",
        "kaushal-ai": "92% Matching Accuracy",
    }
    for index, card in enumerate(projects_page.select(".project-card:has([data-project])")):
        slug = card.select_one("[data-project]")["data-project"]
        case = cases[slug]
        category = categories[card.parent["data-category"]]
        projects.append({
            "slug": slug, "title": text(card.h5), "summary": text(card.find("p")),
            "status": text(card.h5.find_next_sibling("span")), "category": category,
            "metric": featured_metrics.get(slug), "theme": ["ice","cobalt","lilac"][index % 3],
            "stack": [text(tag) for tag in card.select("span.badge.rounded-pill.bg-light")],
            "thumbnailStack": [text(tag) for tag in card.select(".project-img-placeholder .badge")],
            "links": [{"label": text(a), "url": a["href"]} for a in card.select("a[href]")],
            "caseStudy": {**case, "links": [{k:v for k,v in link.items() if k in ("label","url")} for link in case["links"]]},
            "assetPath": card.img["src"],
        })
    write("projects.json", projects)

    blog = read("blog.html")
    posts = []
    for card in blog.select(".project-card:has(.blog-card-title)"):
        original = card.select_one(".blog-card-title")["href"]
        slug = PurePosixPath(original).stem
        article = read(original)
        wrapper = article.select_one(".post-container")
        cover = wrapper.select_one("img.post-cover-img")
        img = cover.find_parent("picture").find("source") if cover.find_parent("picture") else None
        if img:
            cover_src = img["srcset"]
        else:
            cover_src = cover["src"]
        raw_date = text(card.select_one(".fa-calendar").parent)
        pattern = "%b %d, %Y" if "," in raw_date else "%d %b %Y"
        published = datetime.strptime(raw_date, pattern).date().isoformat()
        blog_data = next((json.loads(t.string) for t in article.select('script[type="application/ld+json"]') if t.string and '"BlogPosting"' in t.string), {})
        if re.fullmatch(r"\d{4}-\d\d-\d\d", blog_data.get("datePublished", "")):
            published = date.fromisoformat(blog_data["datePublished"]).isoformat()
        minutes = int(re.search(r"(\d+)\s+min read", text(card))[1])
        posts.append({
            "slug": slug, "title": text(wrapper.h1), "category": text(card.select_one(".badge")),
            "date": published, "dateLabel": raw_date, "minutes": minutes,
            "excerpt": text(card.select_one(".excerpt-text")), "cover": safe_url(cover_src, original),
            "alt": cover.get("alt", ""), "author": "Anubhav Yadav",
            "description": article.select_one('meta[name="description"]')["content"],
            "related": list(dict.fromkeys(PurePosixPath(a["href"]).stem for a in wrapper.select('a[href$=".html"]')
                if not a["href"].startswith(("http", "../")) and a["href"] != PurePosixPath(original).name)),
        })

        body = wrapper.select_one(".post-content")
        toc = wrapper.select_one(".toc-card")
        parts = []
        for special in wrapper.select(":scope > .notice-banner, :scope > p.lead, :scope > header > p.lead"):
            parts.append(sanitize(special, original))
        if toc and body not in toc.parents:
            parts.append(sanitize(toc, original))
        parts.append(sanitize(body, original))
        sources = wrapper.find(lambda t: t.name in ("h2", "h3", "h4", "h5", "h6") and "Sources & References" in text(t))
        if sources and body not in sources.parents:
            parts.append(sanitize(sources.parent, original))
        for extra in wrapper.select(':scope > div:has(.btn[href="../contact.html"]), :scope > div:has(.btn[href="../services.html"])'):
            if extra is not body and body not in extra.parents:
                parts.append(sanitize(extra, original))
        (OUT / "articles" / (slug + ".html")).write_text("\n".join(parts), encoding="utf-8")
    write("posts.json", posts)

    qualifications = read("qualifications.html")
    education, experience = [], []
    for item in qualifications.select(".timeline-item"):
        title = text(item.h5)
        org, period = text(item.p).split(" • ",1)
        entry = {"title":title, "organization":org,"period":period,
                 "paragraphs":[text(t) for t in item.select("p")[1:]],
                 "responsibilities":[text(t) for t in item.select("li")]}
        (experience if entry["responsibilities"] else education).append(entry)
    groups_root = qualifications.find(string="Technical Expertise").parent.parent.parent
    skills = [{"title":text(h),"tools":[text(tag) for tag in h.parent.select(".badge")]} for h in groups_root.select("h6")]
    credentials = []
    for category in qualifications.select(".cert-group"):
        heading = category.find(re.compile(r"^h[2-6]$"))
        for card in category.select(".cert-item-card"):
            title = text(card.select_one(".fw-bold"))
            issuer, issued = text(card.select_one(".text-secondary")).removeprefix("Issued by ").split(" • ")
            credentials.append({"title":title,"issuer":issuer,"date":issued,"credential":card["href"],"group":text(heading)})
    # The original repository README lists this eighth credential separately from the seven HTML cards.
    assert "Career Essentials in Generative AI" in (source / "README.md").read_text(encoding="utf-8")
    credentials.append({"title":"Career Essentials in Generative AI","issuer":"LinkedIn Learning","date":"2023","credential":None,"group":"GenAI & Computer Vision"})

    achievement_page = read("achievements.html")
    achievements = []
    for card in achievement_page.select(".achievement-card"):
        card_visual = card.find(class_=re.compile(r"achievement-img-container"))
        heading = card.find("h3") or [t for t in card.select("h6") if card_visual not in t.parents][0]
        content = [text(el) for el in card.select("p,li") if card_visual not in el.parents]
        credential = card.find("a",href=True)
        achievements.append({"title":text(heading),"details":content,
            "context":text(heading.find_next_sibling()) if heading.find_next_sibling() and heading.find_next_sibling().name in ("span","h4","h5") else "",
            "credential":credential["href"] if credential else None,"assetPath":card.img["src"]})
    achievement_stats = [{"value":t["data-target"],"label":re.sub(r"^0\s*", "", text(t.parent))}
        for t in achievement_page.select(".stat-number")]

    about = read("about.html")
    about_main = about.select_one("#main-content")
    for item in about_main.select(".portrait-fallback"):
        item.decompose()
    intro = about_main.h1.parent
    intro_parts = [sanitize(t, "about.html") for t in intro.find_all(["p", "div"], recursive=False)
        if t.name == "p" or t.select_one("h6")]
    about_sections = []
    for sec in about.select("body > section"):
        if sec.get("id") == "main-content":
            continue
        heading = sec.find("h2")
        if heading:
            title=text(heading)
            if title == "4+":
                title="Highlights"
            else:
                heading.decompose()
            about_sections.append({"title":title, "html":sanitize(sec, "about.html")})

    services = read("services.html")
    pricing = data_literal("\n".join(t.get_text() for t in services.find_all("script") if "const pricingData" in t.get_text()),"pricingData")
    pricing_info = services.select_one("#pricing")
    price_groups = []
    for key,group in pricing.items():
        wrapper = services.select_one(f"#{key}-pricing-container").parent
        price_groups.append({"title":text(wrapper.h3),"items":group,"context":[sanitize(t, "services.html") for t in wrapper.find_all("a", href=True)]})
    assert pricing_info
    questions = []
    for name in ("goal","timeline","assets"):
        choices=services.select(f'.quiz-option-btn[data-question="{name}"]')
        questions.append({"name":name,"title":re.sub(r"^\d+\s*", "",text(choices[0].parent.parent.parent.h5)),
            "options":[{"value":t["data-value"],"label":text(t)} for t in choices]})
    service_sections=[]
    for title in ("How I Work","Why Work With Me?","Frequently Asked Questions"):
        heading=services.find(lambda tag: tag.name=="h2" and text(tag)==title)
        sec=heading.find_parent("section")
        heading.decompose()
        service_sections.append({"title":title,"html":sanitize(sec,"services.html")})
    contact = read("contact.html")
    steps = [{"title":text(t.h6),"description":text(t.p)} for t in contact.select(".step-card")]
    mission = text(services.select_one("#main-content p"))
    write("profile.json", {"roles":roles,"featuredProjects":featured,"education":education,"experience":experience,"skills":skills,
        "credentials":credentials,"achievements":achievements,"achievementStats":achievement_stats,
        "about":{"title":text(about_main.h1),"intro":intro_parts,"sections":about_sections},
        "serviceIntro":mission,"prices":price_groups,"pricingIntro":text(pricing_info.find("p")),
        "serviceSections":service_sections,"quiz":questions,"contactSteps":steps})

    widgets_dir = PUBLIC / "article-widgets"
    widgets_dir.mkdir(exist_ok=True)
    llm = (source / "blog/assets/open-vs-closed/widgets.js").read_text(encoding="utf-8")
    llm = re.sub(r"document\.addEventListener\('DOMContentLoaded', \(\) => \{.*?\}\);", "", llm, count=1, flags=re.S)
    llm = llm.replace("document.getElementById(", "getById(")
    llm = llm.replace('<h4 class="fw-bold fs-5 mb-2">${q.title}', '<h4 id="q-title-${currentStep}" class="fw-bold fs-5 mb-2">${q.title}')
    llm = llm.replace('                        <input type="radio" class="wizard-option-radio" name="${q.id}" ${isSelected ? \'checked\' : \'\'} tabindex="-1">\n', "")
    llm = llm.replace("                renderStep();\n            });", "                renderStep();\n                getById('wizard-next-btn')?.focus();\n            });", 1)
    llm = llm.replace("                    renderStep();\n                }", "                    renderStep();\n                    container.querySelector('h4, button')?.focus();\n                }")
    llm = llm.replace('id="q-title-${currentStep}" class=', 'id="q-title-${currentStep}" tabindex="-1" class=')
    llm = llm.replace("inp.addEventListener('input', recalculate);", "inp.addEventListener('input', recalculate, { signal });")
    (widgets_dir / "llm-widgets.js").write_text(
        "export function init(root, signal) {\nconst getById = id => root.querySelector('#' + id);\n" + llm
        + "\ninitDecisionHelper();\ninitCostCalculator();\n}\n", encoding="utf-8")

    workflow = (source / "blog/assets/local-rag/workflow.js").read_text(encoding="utf-8")
    workflow = workflow.replace("(function() {", "export function init(root, signal) {\n    const getById = id => root.querySelector('#' + id);", 1)
    workflow = workflow.replace("document.getElementById(", "getById(")
    workflow = workflow.replace("'aria-selected'", "'aria-pressed'")
    workflow = workflow[:workflow.index("    if (document.readyState")] + "    return initWorkflow();\n}\n"
    workflow = workflow.replace("let isPlaying = true;", "let isPlaying = false;")
    workflow = workflow.replace("isPlaying = true;", "isPlaying = true;\n            container.classList.add('is-playing');")
    workflow = workflow.replace("            isPlaying = false;", "            isPlaying = false;\n            container.classList.remove('is-playing');")
    workflow = workflow.replace("        // IntersectionObserver auto-play / auto-pause", "        let observer;\n        // Suspend playback when the diagram leaves the viewport.")
    workflow = workflow.replace("const observer = new IntersectionObserver", "observer = new IntersectionObserver")
    workflow = workflow.replace("        if (!prefersReduced) {\n            play();\n        } else {\n            pause();\n        }",
        "        pause();\n        if (prefersReduced && playBtn) playBtn.hidden = true;\n        return () => {\n            clearInterval(timer);\n            observer?.disconnect();\n        };")
    workflow = re.sub(r"(addEventListener\('(click|keydown|visibilitychange)', .*?\n)(\s*)\}\);",
        r"\1\3}, { signal });", workflow, flags=re.S)
    (widgets_dir / "workflow.js").write_text(workflow, encoding="utf-8")
    copy("blog/assets/open-vs-closed/widgets.css", "article-widgets/llm-widgets.css")
    copy("blog/assets/local-rag/workflow.css", "article-widgets/workflow.css")
    print(f"Imported {len(projects)} projects, {len(posts)} articles, {len(credentials)} credentials and {len(achievements)} achievements.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="Original first-party portfolio checkout")
    import_portfolio(parser.parse_args().source.resolve())

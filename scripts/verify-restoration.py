"""Compare the original pages to the built export. Requires BeautifulSoup 4."""
import argparse
import json
from pathlib import Path
import re

from bs4 import BeautifulSoup


def read(path):
    return BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")


def plain(node):
    # Whitespace in source formatting and inline syntax highlighting is immaterial.
    return re.sub(r"\s+", "", node.get_text()).casefold()


def compare(source, output):
    projects = read(source / "projects.html").select(".project-card:has([data-project])")
    project_archive = plain(read(output / "projects/index.html").main)
    for card in projects:
        slug = card.select_one("[data-project]")["data-project"]
        assert plain(card.h5) in project_archive, slug
        assert plain(card.p) in project_archive, slug
        detail = read(output / "projects" / slug / "index.html")
        for title in ("Overview", "Objectives", "Approach", "Results", "Technology"):
            assert title in [h.get_text() for h in detail.select("main h2")], (slug, title)

    posts = sorted((source / "blog").glob("*.html"))
    for item in posts:
        original = read(item).select_one(".post-content")
        published = read(output / "blog" / item.stem / "index.html")
        body = published.select_one(".article-body")
        assert body and published.h1.get_text(strip=True) == read(item).h1.get_text(strip=True), item.name
        raw = plain(body)
        for fragment in original.select("p,td,li,pre,h2,h3"):
            if fragment.find_parent("noscript") or not plain(fragment):
                continue
            assert plain(fragment) in raw, (item.name, fragment.get_text(" ", strip=True)[:90])
        assert len(original.select("pre")) == len(body.select("pre")), item.name
        assert len(original.select("svg")) == len(body.select("svg")), item.name
        assert (output / "blog" / item.name).is_file(), item.name

    qualifications = read(source / "qualifications.html")
    new_qualifications = plain(read(output / "qualifications/index.html").main)
    for item in qualifications.select(".timeline-item :is(h5,p,li), .cert-item-card .fw-bold"):
        for segment in plain(item).split("•"):
            if segment:
                assert segment in new_qualifications, item.get_text()
    assert "careeressentialsingenerativeai" in new_qualifications

    awards = read(source / "achievements.html").select(".achievement-card")
    new_awards = plain(read(output / "achievements/index.html").main)
    for card in awards:
        assert all(plain(fragment) in new_awards for fragment in card.select("p,li")), card.get_text()[:150]

    resume = Path("docs/Anubhav_Yadav_AI_Resume_Updated.pdf")
    public = Path(__file__).resolve().parents[1] / "public"
    assert (public / resume).read_bytes() == (output / resume).read_bytes()
    assert not (output / "docs/Anubhav Yadav DS Resume Updated.pdf").exists()
    print(f"Compared {len(projects)} published projects, {len(posts)} article bodies, "
          f"{len(awards)} achievement cards, all source qualification items, and exact résumé bytes.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", type=Path, default=Path("out"))
    arguments = parser.parse_args()
    compare(arguments.source, arguments.output)

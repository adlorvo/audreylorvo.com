"""Build the public content file for audreylorvo.com.

Reads the private YAML content file (kept OUTSIDE this repo) and writes
content.js, which holds only what is meant to be public. Anything marked
publish: false is dropped, and private fields (todo, note, source, gpa,
contact, and so on) are never copied, because only whitelisted fields are
read.

Usage (from the repo root):
    python3 tools/build_content.py ~/Documents/website-private/audrey-lorvo-website-content.yaml

Requires PyYAML:  pip3 install pyyaml
"""
import json
import sys
from pathlib import Path

import yaml

# Filter types: every timeline entry falls into exactly one.
TYPES = {
    "experience": "experience",
    "education": "experience",
    "talks": "talks-media",
    "press": "talks-media",
    "publications": "projects-publications",
    "projects": "projects-publications",
}

SECTIONS = {
    "experience": "Work",
    "education": "Education",
    "publications": "Writing",
    "talks": "Talk",
    "press": "Press",
    "projects": "Project",
}


def visible(item):
    return isinstance(item, dict) and item.get("publish") is not False


# Label for an item's single `url`/`link` when the YAML does not give one.
DEFAULT_LABELS = {
    "publications": "Read the full article",
    "press": "Read the full article",
    "talks": "Watch the talk",
    "projects": "Learn more",
}


def clean_links(item, section=None):
    links = []
    for link in item.get("links") or []:
        if visible(link) and link.get("url"):
            links.append({"label": str(link.get("label") or "Link"), "url": str(link["url"])})
    label = str(item.get("link_label") or DEFAULT_LABELS.get(section, "Learn more"))
    for key in ("url", "link"):
        if item.get(key) and not any(l["url"] == item[key] for l in links):
            links.append({"label": label, "url": str(item[key])})
    return links


def title_and_org(section, item):
    if section == "experience":
        return item.get("role"), item.get("organization")
    if section == "education":
        return item.get("degree"), item.get("institution")
    if section == "publications":
        return item.get("title"), item.get("publisher")
    if section == "talks":
        return item.get("title"), item.get("event")
    if section == "press":
        return item.get("title"), item.get("outlet")
    return item.get("title"), item.get("context")


def highlights(section, item):
    out = list(item.get("highlights") or [])
    out += list(item.get("honors_and_roles") or [])
    out += list(item.get("honors") or [])
    if section == "publications" and item.get("authors"):
        others = [a for a in item["authors"] if a != "Audrey Lorvo"]
        if others:
            names = others[0] if len(others) == 1 else ", ".join(others[:-1]) + (", and " if len(others) > 2 else " and ") + others[-1]
            out.insert(0, f"Co-authored with {names}.")
    return [str(h) for h in out]


def main(src):
    data = yaml.safe_load(Path(src).read_text(encoding="utf-8"))
    ident = data["identity"]
    bios = data["bios"]

    all_items = {}
    for section, kind in SECTIONS.items():
        for item in data.get(section) or []:
            if not visible(item) or not item.get("id"):
                continue
            title, org = title_and_org(section, item)
            all_items[item["id"]] = {
                "id": item["id"],
                "kind": kind,
                "label": str(item.get("label") or kind),
                "type": TYPES[section],
                "onTimeline": bool(item.get("on_timeline")),
                "title": str(title or ""),
                "org": str(org or ""),
                "date": str(item.get("date_display") or ""),
                "sort": str(item.get("date_sort") or ""),
                "location": str(item.get("location") or ""),
                "categories": list(item.get("categories") or []),
                "summary": str(item.get("summary") or ""),
                "details": str(item.get("details") or ""),
                "citation": str(item.get("citation") or ""),
                "highlights": highlights(section, item),
                "links": clean_links(item, section),
                "photos": [str(p) for p in (item.get("photos") or []) if p],
                "featured": bool(item.get("featured")),
                "related": list(item.get("related") or []),
            }

    for item in all_items.values():
        item["related"] = [
            {"id": r, "title": all_items[r]["title"], "onTimeline": all_items[r]["onTimeline"],
             "links": all_items[r]["links"]}
            for r in item["related"] if r in all_items
        ]

    timeline = sorted((i for i in all_items.values() if i["onTimeline"]),
                      key=lambda i: i["sort"], reverse=True)

    # "Work" page: everything you made, said, or were featured in,
    # including items that are not on the timeline.
    works = sorted((i for i in all_items.values() if i["kind"] in ("Writing", "Talk", "Project", "Press")),
                   key=lambda i: i["sort"] or "0000", reverse=True)

    headshot = ident.get("headshot") or {}
    site = {
        "name": ident["name"],
        "location": ident.get("location", ""),
        "bioShort": " ".join(bios["short_first_person"].split()),
        "bioMedium": " ".join(bios["medium_first_person"].split()),
        "links": [{"label": "LinkedIn", "url": ident["links"]["linkedin"]}],
        "headshot": headshot.get("file") if isinstance(headshot, dict) else None,
        "headshotCredit": headshot.get("credit") if isinstance(headshot, dict) else None,
        "resume": ident.get("resume_pdf"),
        "categories": [{"id": c["id"], "label": c["label"], "description": c.get("description", "")}
                       for c in data["categories"]],
        "timeline": timeline,
        "works": works,
        "funFacts": [{"text": f["text"], "url": f.get("url")}
                     for f in data.get("fun_facts") or [] if visible(f)],
        "languages": ident.get("languages", {}),
    }

    out = Path(__file__).resolve().parent.parent / "content.js"
    out.write_text("// Generated by tools/build_content.py. Edit the private YAML file, not this.\n"
                   "window.SITE = " + json.dumps(site, ensure_ascii=False, indent=1) + ";\n",
                   encoding="utf-8")
    print(f"Wrote {out} with {len(timeline)} timeline entries.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python3 tools/build_content.py PATH_TO_PRIVATE_YAML")
    main(sys.argv[1])

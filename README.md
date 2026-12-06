# audreylorvo.com

Personal website of Audrey Lorvo. Plain HTML, CSS, and JavaScript, hosted on GitHub Pages. No build step.

## Files

- `index.html`: home page (header, filters, timeline, "Beyond work")
- `work.html`: "Work" page (publications, talks, projects, media)
- `styles.css`: design for both pages (forest green, Public Sans)
- `app.js`: renders the home page from `content.js`
- `work.js`: renders the Selected work page from `content.js`
- `content.js`: the public content. **Generated, do not edit by hand.**
- `tools/build_content.py`: turns the private YAML content file into `content.js`
- `assets/`: photos, headshot, resume PDF

## Updating content

The full content file (with notes and to-dos) lives **outside** this repo, for example
`~/Documents/website-private/audrey-lorvo-website-content.yaml`. After editing it:

```
pip3 install pyyaml          # first time only
python3 tools/build_content.py ~/Documents/website-private/audrey-lorvo-website-content.yaml
```

Only whitelisted fields are copied, and anything marked `publish: false` is dropped.

To add photos: put them in `assets/` (compress to a few hundred KB) and list them under an entry's
`photos:` in the YAML, for example `photos: ["assets/india-summit.jpg"]`. For the headshot, set
`identity.headshot.file: "assets/headshot.jpg"`. For a resume, add `identity.resume_pdf: "assets/audrey-lorvo-resume.pdf"`.

## Previewing locally

```
python3 -m http.server
```

Then open http://localhost:8000. Deep links like `/#ai-evidence-playbook` open that entry.

"""Remove scripts that TeachBooks' extensions put on a page twice.

Sphinx 7.4 includes an inline script twice when an extension adds it after the
builder starts (TeachBooks' dual button and Live Code translations), so the
second copy's `let` declarations throw. jupyterbook_patches also loads
mathjax_patch.js twice, which loads MathJax twice. Each duplicate is a console
error on every page.
"""


def dedupe_scripts(app, pagename, templatename, context, doctree):
    scripts = context.get("script_files")
    if not scripts:
        return

    keys = [js.attributes.get("body") or str(js.filename or "") for js in scripts]
    first, last = {}, {}
    for i, k in enumerate(keys):
        first.setdefault(k, i)
        last[k] = i

    # Inline scripts keep their first copy: the scripts that read them follow it.
    # Files keep their last copy: for MathJax that is the deferred one Sphinx
    # places after the MathJax config.
    context["script_files"] = [
        js for i, (js, k) in enumerate(zip(scripts, keys))
        if i == (first if js.attributes.get("body") else last)[k]
    ]


def setup(app):
    # Run after sphinx.ext.mathjax, which adds its script in this event.
    app.connect("html-page-context", dedupe_scripts, priority=900)
    return {"parallel_read_safe": True, "parallel_write_safe": True}

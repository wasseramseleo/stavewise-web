#!/usr/bin/env python3
"""Builds website-preorder.html from website-preorder.src.html; run from the root of the worktree."""
import base64, pathlib, re

d = pathlib.Path('docs/drawing/website-preorder')
b64 = lambda p: base64.b64encode(pathlib.Path(p).read_bytes()).decode()
s = (d / 'website-preorder.src.html').read_text()
s = re.sub(r'__FONT:([\w.-]+?)__', lambda m: b64('public/fonts/' + m.group(1)), s)
s = re.sub(r'__B64:([\w./-]+?)__', lambda m: b64(m.group(1)), s)
s = re.sub(r'__PART:([\w.-]+?)__', lambda m: (d / m.group(1)).read_text(), s)
(d / 'website-preorder.html').write_text(s)

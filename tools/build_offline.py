"""Create a single-file offline edition from the modular project."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
modules = ['grid','ai','engine','render','input','sound','main']
code = '\n'.join('// '+name+'\n'+re.sub(r'^import .*?;\s*$', '', (root/'src'/f'{name}.js').read_text(), flags=re.M).replace('export ', '') for name in modules)
html = (root/'index.html').read_text().replace('<link rel="stylesheet" href="styles.css">','<style>\n'+(root/'styles.css').read_text()+'\n</style>').replace('<script type="module" src="src/main.js"></script>', '<script type="module">\n'+code+'\n</script>')
(root/'PLAY_OFFLINE.html').write_text(html)

# v.sh <root> <flags> <v> <out>
node run.mjs $1 "tst/index.html?debug=1&nodynres=1&nodefer=1&blankfacade=0&$2&v=$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$3")" $4 0 view.js

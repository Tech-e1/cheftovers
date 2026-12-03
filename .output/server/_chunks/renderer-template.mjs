import { HTTPResponse } from "../_libs/h3+rou3+srvx.mjs";
// #nitro/virtual/renderer-template
var rendererTemplate = () => new HTTPResponse("<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n    <meta charset=\"UTF-8\">\n    <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no\">\n    <meta name=\"theme-color\" content=\"#f0fdf4\">\n    <title>Cheftovers</title>\n    <style>body{margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Oxygen,Ubuntu,Cantarell,sans-serif}#root{max-width:100%;margin:0;padding:0}</style>\n  <script type=\"module\" crossorigin src=\"./assets/index-Dc6CZyr0.js\"><\/script>\n  <link rel=\"stylesheet\" crossorigin href=\"./assets/index-9v2pn_H6.css\">\n</head>\n<body>\n    <div id=\"root\"></div>\n</body>\n</html>", { headers: { "content-type": "text/html; charset=utf-8" } });
// node_modules/.pnpm/nitro@3.0.260903-beta/node_modules/nitro/dist/runtime/internal/routes/renderer-template.mjs
function renderIndexHTML(event) {
	return rendererTemplate(event.req);
}
export { renderIndexHTML as default };

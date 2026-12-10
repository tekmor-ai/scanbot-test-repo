const Handlebars = require("handlebars");
const request = require("request");
const _ = require("underscore");
const http = require("http");

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/render") {
      const template = Handlebars.compile(url.searchParams.get("template"));
      res.end(template({ user: url.searchParams.get("user") }));
      return;
    }
    if (url.pathname === "/fetch") {
      request(url.searchParams.get("target")).pipe(res);
      return;
    }
    if (url.pathname === "/template") {
      const compiled = _.template(url.searchParams.get("body"), { variable: url.searchParams.get("variable") });
      res.end(compiled({}));
      return;
    }
    res.statusCode = 404;
    res.end();
  })
  .listen(8081);

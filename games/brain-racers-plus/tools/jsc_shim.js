// Minimal browser stand-ins so the data/logic files can run in JavaScriptCore (macOS) with no DOM.
// Used by tools/validate.sh — not loaded by the game.
var window = this;
var console = { log: print, error: print, table: function (rows) { rows.forEach(function (r) { print(JSON.stringify(r)); }); } };
var document = { getElementById: function () { return null; } };
var localStorage = { _s: {}, getItem: function (k) { return this._s[k] || null; }, setItem: function (k, v) { this._s[k] = v; } };
var URLSearchParams = function () { return { get: function (k) { return k === "debug" || k === "sim" ? "1" : null; } }; };
window.location = { search: "?debug=1&sim=1" };

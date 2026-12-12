/**
 * Stand-in for the window pywebview injects into the page.
 *
 * The real app runs inside pywebview, which supplies `window.pywebview.api`
 * (the Python bridge object as JS methods) and `window.pywebview.state` (the
 * shared-state channel that carries subscription frames). This file provides
 * the same two things over HTTP, so the built bundle can be rendered and
 * screenshotted on a machine without GTK/Qt/WebView2 — against the real
 * Python procedures, not against fixtures.
 *
 * It is a development tool: the app itself never loads it.
 */
(function () {
  "use strict";

  var values = {};
  var target = new EventTarget();

  var state = new Proxy(target, {
    get: function (t, prop) {
      if (typeof prop !== "string") return Reflect.get(t, prop);
      if (prop in t) {
        var member = Reflect.get(t, prop, t);
        return typeof member === "function" ? member.bind(t) : member;
      }
      return values[prop];
    },
    set: function (t, prop, value) {
      if (typeof prop === "string") values[prop] = value;
      return true;
    },
    has: function (t, prop) {
      return typeof prop === "string" || prop in t;
    },
  });

  // Chrome's --virtual-time-budget screenshots as soon as the budget is spent
  // and does not wait for a pending fetch, so the harness can ask for a
  // blocking call instead: the load event then cannot beat the answer.
  function postSync(name, args) {
    var request = new XMLHttpRequest();
    request.open("POST", "/__call", false);
    request.setRequestHeader("content-type", "application/json");
    request.send(JSON.stringify({ name: name, args: args }));
    var payload = JSON.parse(request.responseText);
    if (!payload.ok) throw new Error(payload.error || "bridge call failed");
    return payload.result;
  }

  function post(name, args) {
    if (window.__PHARMA_TRACK_SYNC_BRIDGE__ === true) {
      try {
        return Promise.resolve(postSync(name, args));
      } catch (error) {
        return Promise.reject(error);
      }
    }
    return fetch("/__call", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: name, args: args }),
    }).then(function (response) {
      return response.json();
    }).then(function (payload) {
      if (!payload.ok) throw new Error(payload.error || "bridge call failed");
      return payload.result;
    });
  }

  // The real window.pywebview.api only carries the procedures pywebview
  // exposed, so this one is built from the same list: a proxy that answers
  // every name would also answer `then`, and every await on it would hang.
  function procedureNames() {
    var request = new XMLHttpRequest();
    request.open("GET", "/__names", false);
    request.send();
    return JSON.parse(request.responseText).names;
  }

  var api = {};
  procedureNames().forEach(function (name) {
    api[name] = function () {
      return post(name, Array.prototype.slice.call(arguments));
    };
  });

  var cursor = 0;
  function pump() {
    fetch("/__state?since=" + cursor)
      .then(function (response) {
        return response.json();
      })
      .then(function (data) {
        cursor = data.cursor;
        data.events.forEach(function (event) {
          var previous = values[event.key];
          values[event.key] = event.value;
          if (JSON.stringify(previous) === JSON.stringify(event.value)) return;
          target.dispatchEvent(
            new CustomEvent("change", { detail: { key: event.key, value: event.value } }),
          );
        });
      })
      .catch(function () {
        /* the server is gone; stop pumping */
        return;
      })
      .then(function () {
        window.setTimeout(pump, 40);
      });
  }

  window.pywebview = { api: api, state: state, platform: "linux", token: "stand-in" };
  pump();
  window.setTimeout(function () {
    window.dispatchEvent(new Event("pywebviewready"));
  }, 0);
})();

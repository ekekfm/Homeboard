/* 알림 센터: 기한 지난 할 일을 한곳에 모은다(읽음 표시).
   폰 푸시는 쓰지 않는다. 알림은 홈보드를 열었을 때 이 화면과 위쪽 "알림" 숫자로만 보인다. */
(function () {
  "use strict";
  var W, ready = false;
  var HOUR = 3600000, DAY = 86400000;
  function S() { return W.state(); }
  function readMap() { var c = S().config; return c.read || (c.read = {}); }
  function at(dateStr, hh, mm) { var p = dateStr.split("-"); return new Date(+p[0], +p[1] - 1, +p[2], hh || 0, mm || 0).getTime(); }
  function when(ms) { var d = new Date(ms); return W.nice(W.ymd(d)) + " " + W.pad(d.getHours()) + ":" + W.pad(d.getMinutes()); }

  /* ---------- 알림 센터 ---------- */
  function alerts() {
    var out = [], td = W.today(), now = Date.now(), key = W.nowKey();
    (S().tasks || []).forEach(function (t) {
      if (!t.done && t.due && t.due < td) out.push({ id: "od-" + t.id, t: at(t.due, 9, 0), kind: "할 일", tone: "crit", title: "기한 지남: " + (t.text || t.title), body: W.nice(t.due) + "까지였습니다", href: "#plan" });
    });
    out.sort(function (a, b) { return b.t - a.t; });
    return out;
  }

  function setup() {
    W = window.WB; ready = true;
    var $ = W.$;
    $("#inbox-all").addEventListener("click", function () {
      var r = readMap(), td = W.today(); alerts().forEach(function (a) { r[a.id] = td; }); W.save(); W.draw();
    });
  }
  function render() {
    if (!window.WB) return;
    if (!ready) setup();
    var h = W.h, $ = W.$, list = alerts(), r = readMap(), unread = list.filter(function (a) { return !r[a.id]; }).length;
    /* 오래된 읽음 기록 정리 */
    var cut = W.ymd(new Date(Date.now() - 60 * DAY)), dirty = false;
    Object.keys(r).forEach(function (k) { if (r[k] < cut) { delete r[k]; dirty = true; } });
    if (dirty) setTimeout(W.save, 0);
    var bell = $("#bell");
    bell.textContent = unread ? "알림 " + unread : "알림";
    bell.classList.toggle("has", !!unread);
    bell.setAttribute("aria-label", unread ? "알림 " + unread + "개 안 읽음" : "알림 센터");
    if ($("#v-inbox").classList.contains("on")) {
      W.fill($("#inbox-list"), list.map(function (a) {
        var isRead = !!r[a.id];
        return h("li", { class: isRead ? "read" : "unread" },
          h("span", { class: "pill " + a.tone }, a.kind),
          h("a", { class: "main", href: a.href, onclick: function () { r[a.id] = W.today(); W.save(); } },
            h("b", null, a.title), h("div", { class: "sub" }, a.body + " · " + when(a.t))),
          isRead ? null : h("button", { class: "btn ghost sm", type: "button", onclick: function () { r[a.id] = W.today(); W.save(); W.draw(); } }, "읽음"));
      }), "알림이 없습니다.");
    }
  }
  (window.WBViews = window.WBViews || []).push(render);
})();

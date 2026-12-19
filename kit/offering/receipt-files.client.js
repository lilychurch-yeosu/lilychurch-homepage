/** 발급 → 한글·PDF 파일을 드라이브 폴더에 저장하고 이 컴퓨터에도 내려받는다. */
function saveReceiptFiles(nd) {
  var css = Array.prototype.map.call(document.querySelectorAll('style'), function (s) { return s.textContent; }).join('\n');
  var html = '<html><head><meta charset="utf-8"><style>' + css + '</style></head><body><div id="print" style="display:block">' + receiptHtml(nd) + '</div></body></html>';
  return run('한글·PDF 파일을 만드는 중…', api('apiSaveReceiptFiles', nd.donor.id, nd.year, html)).then(function (r) {
    r.files.forEach(function (f, i) {
      setTimeout(function () {
        var bin = atob(f.base64), arr = new Uint8Array(bin.length);
        for (var k = 0; k < bin.length; k++) arr[k] = bin.charCodeAt(k);
        var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([arr], { type: f.mime })); a.download = f.name;
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
      }, i * 600);
    });
    S.rc.folderUrl = r.folderUrl;
    return r;
  });
}

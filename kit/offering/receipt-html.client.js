function receiptHtml(d) {
  // 정부 서식(별지 제45호의2) 한글 파일과 같은 배치: 가로줄 위주, 칸 이름은 칸 왼쪽 위에 작게, 값은 그 아래.
  var c = S.boot.church, y = d.year, iss = (d.issuedAt || S.boot.today).split('-');
  var dateLine = iss[0] + '년&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + (+iss[1]) + '월&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + (+iss[2]) + '일';
  var B = 'border-bottom:1px solid #000;', V = 'border-left:1px solid #000;', D = 'border-bottom:1px dotted #777;';
  var cell = function (label, value, style, span) {
    return '<td' + (span ? ' colspan="' + span + '"' : '') + ' style="vertical-align:top;padding:1mm 1.5mm;' + (style || '') + '"><div style="font-size:8.5pt">' + label + '</div>' +
      '<div style="font-size:10.5pt;padding:0.8mm 0 0.8mm 3mm;min-height:4.5mm">' + (value || '') + '</div></td>';
  };
  var sect = function (t) { return '<tr><td colspan="12" style="border-top:2px solid #000;' + B + 'font-weight:bold;font-size:10.5pt;padding:1.6mm 1.5mm">' + t + '</td></tr>'; };
  var gap = '<tr><td colspan="12" style="height:2.5mm;' + B + '"></td></tr>';
  var th = function (t, more) { return '<td ' + (more || '') + ' style="text-align:center;font-size:9pt;padding:1.2mm;' + B + V + '">' + t + '</td>'; };
  var lines = d.rows.filter(function (r) { return r.amount > 0; }).slice(0, 6);
  var rows = '';
  for (var i = 0; i < 6; i++) {
    var r = lines[i], td = function (v, al, sp) { return '<td' + (sp ? ' colspan="' + sp + '"' : '') + ' style="height:6.5mm;font-size:9.5pt;text-align:' + (al || 'center') + ';padding:0 1.5mm;' + B + V + '">' + (v || '') + '</td>'; };
    rows += '<tr>' + td(r ? '41' : '', 'center').replace(V, '') + td(r ? '금전' : '', 'center', 3) + td(r ? '<span style="font-size:8.5pt">' + y + '.1.1~12.31</span>' : '', 'center', 2) +
      td(r ? (r.group === '십일조' ? '십일조' : r.group + '헌금') : '') + td('', 'center', 3) + td('') + td(r ? won(r.amount) : '', 'right') + '</tr>';
  }
  var cols = ''; for (var k = 0; k < 12; k++) cols += '<col style="width:' + [15.58,  5.62,  5.62,  5.62,  7.16,  7.16,  11.19,  5.43,  5.43,  5.43,  12.89,  12.84][k] + '%">';
  return '<div class="pg" style="font-family:\'Batang\',\'Malgun Gothic\',serif;color:#000">' +
    '<div style="font-size:8.5pt">■ 소득세법 시행규칙 [별지 제45호의2서식] &lt;개정 2026. 1. 2.&gt;</div>' +
    '<table style="width:100%;border-collapse:collapse;margin-top:3mm"><tr>' +
    '<td style="width:15mm;border:1px solid #000;font-size:8.5pt;text-align:center;padding:2mm 1mm">일련번호</td>' +
    '<td style="width:25mm;border:1px solid #000;font-size:10pt;text-align:center">' + esc(d.serial) + '</td>' +
    '<td style="text-align:center;font-size:20pt;font-weight:bold;letter-spacing:4mm">기 부 금 영 수 증</td></tr></table>' +
    '<table style="width:100%;font-size:8.5pt;margin:1.5mm 0 0.5mm"><tr><td>※ 뒤쪽의 작성방법을 읽고 작성하여 주시기 바랍니다.</td><td style="text-align:right">(앞쪽)</td></tr></table>' +
    '<table style="width:100%;border-collapse:collapse;table-layout:fixed">' + cols +
    sect('❶ 기부자') +
    '<tr>' + cell('성명(법인명)', esc(d.donor.name), B, 5) + cell('주민등록번호<br>(사업자등록번호)', '', B + V, 7) + '</tr>' +
    '<tr>' + cell('주소(소재지)', esc(d.donor.addr), B, 12) + '</tr>' + gap +
    sect('❷ 기부금 단체') +
    '<tr>' + cell('단 체 명', esc(c.name), D, 7) + cell('사업자등록번호(고유번호)', esc(c.regNo), D + V, 5) + '</tr>' +
    '<tr>' + cell('(지점명)', '', B, 7) + cell('(지점 사업자등록번호 등)', '', B + V, 5) + '</tr>' +
    '<tr>' + cell('소 재 지', esc(c.addr), D, 7) + cell('기부금공제대상<br>기부금단체 근거법령', esc(c.law), B + V, 5) + '</tr>' +
    '<tr>' + cell('(지점 소재지)', '', B, 7) + '<td colspan="5" style="' + B + V + '"></td></tr>' +
    '<tr><td colspan="12" style="font-size:8.5pt;padding:1.2mm 1.5mm;' + B + '">* 기부금 단체의 지점(분사무소)이 기부받은 경우, 지점명 등을 추가로 기재할 수 있습니다.</td></tr>' +
    sect('❸ 기부금 모집처(언론기관 등)') +
    '<tr>' + cell('단 체 명', '', B, 5) + cell('사업자등록번호', '', B + V, 7) + '</tr>' +
    '<tr>' + cell('소 재 지', '', B, 12) + '</tr>' + gap +
    sect('❹ 기부내용') +
    '<tr>' + th('코&nbsp;&nbsp;드', 'rowspan="2"').replace(V, '') + th('구&nbsp;&nbsp;&nbsp;분<br><span style="font-size:8pt">(금전 또는 현물)</span>', 'rowspan="2" colspan="3"') +
      th('연월일', 'rowspan="2" colspan="2"') + th('내&nbsp;&nbsp;용', 'colspan="5"') + th('금&nbsp;&nbsp;액', 'rowspan="2"') + '</tr>' +
    '<tr>' + th('품명') + th('수량', 'colspan="3"') + th('단가') + '</tr>' + rows +
    '<tr><td colspan="12" style="font-size:10.5pt;text-align:right;padding:1.5mm 2mm;' + B + '">총 액&nbsp;&nbsp;' + won(d.total) + '원</td></tr>' +
    '<tr><td colspan="12" style="font-size:10pt;line-height:1.7;padding:3mm 2mm 1mm;text-indent:8mm">「소득세법」 제34조, 「조세특례제한법」 제58조ㆍ제76조ㆍ제88조의4 및 「법인세법」 제24조에 따른 기부금을 위와 같이 기부하였음을 증명하여 주시기 바랍니다.</td></tr>' +
    '<tr><td colspan="12" style="text-align:right;font-size:10pt;padding:2mm 6mm">' + dateLine + '</td></tr>' +
    '<tr><td colspan="6" style="text-align:right;font-size:10.5pt;padding:3mm 2mm;' + B + '">신청인</td><td colspan="6" style="text-align:right;font-size:10.5pt;padding:3mm 3mm;' + B + '">' + esc(d.donor.name) + '&nbsp;&nbsp;&nbsp;<span style="font-size:8.5pt">(서명 또는 인)</span></td></tr>' +
    '<tr><td colspan="12" style="font-size:10pt;padding:3mm 2mm 1mm;text-indent:8mm">위와 같이 기부금을 기부받았음을 증명합니다.</td></tr>' +
    '<tr><td colspan="12" style="text-align:right;font-size:10pt;padding:2mm 6mm">' + dateLine + '</td></tr>' +
    '<tr><td colspan="6" style="text-align:right;font-size:10.5pt;padding:3mm 2mm;border-bottom:2px solid #000">기부금 수령인</td><td colspan="6" style="text-align:right;font-size:10.5pt;padding:3mm 3mm;border-bottom:2px solid #000">' + esc(c.receiver) + '&nbsp;&nbsp;&nbsp;<span style="font-size:8.5pt">(서명 또는 인)</span></td></tr>' +
    '</table><div style="text-align:right;font-size:8pt;margin-top:1mm">210mm×297mm[백상지 80g/㎡ 또는 중질지 80g/㎡]</div></div>';
}

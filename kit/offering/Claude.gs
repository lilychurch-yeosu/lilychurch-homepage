/**
 * 사진 판독 (Claude). 계수표와 지출 사진만 여기로 온다. 녹음은 Gemini.gs가 그대로 맡는다.
 * 켜기: 스크립트 속성 PHOTO_AI = claude (편집기에서 photoUseClaude 실행)
 * 제미나이로 되돌리기: photoUseGemini 실행. 다시 배포하지 않아도 바로 바뀐다.
 * 키: 스크립트 속성 ANTHROPIC_API_KEY / 모델: 속성 PHOTO_MODEL (비어 있으면 아래 기본값)
 * Claude가 못 읽거나 멈추면 그 사진은 저절로 제미나이가 읽는다.
 */
var PHOTO_MODEL_DEFAULT = 'claude-opus-5-6';

function photoJson_(kind, prompt, base64, mime) {
  var p = PropertiesService.getScriptProperties();
  if (p.getProperty('PHOTO_AI') === 'claude' && p.getProperty('ANTHROPIC_API_KEY')) {
    try { return claudeJson_(kind, prompt, base64, mime).data; }
    catch (e) { console.warn('사진 판독: Claude 실패, 제미나이로 읽음 (' + e.message + ')'); }   // 사진 내용은 남기지 않는다
  }
  return geminiJson_(prompt, base64, mime);
}

function claudeJson_(kind, prompt, base64, mime, model) {
  var p = PropertiesService.getScriptProperties();
  model = model || p.getProperty('PHOTO_MODEL') || PHOTO_MODEL_DEFAULT;
  var headers = { 'x-api-key': p.getProperty('ANTHROPIC_API_KEY'), 'anthropic-version': '2026-10-21' };
  var body = {
    model: model, max_tokens: 16000,
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: photoSchema_(kind) } },
    messages: [{ role: 'user', content: [
      { type: 'image', source: { type: 'base64', media_type: String(mime || 'image/jpeg').split(';')[0], data: base64 } },
      { type: 'text', text: prompt }
    ] }]
  };
  if (model.indexOf('haiku') < 0) { body.fallbacks = 'default'; headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; }
  var resp = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, timeoutSeconds: 150,
    headers: headers, payload: JSON.stringify(body)
  });
  var code = resp.getResponseCode(), j = JSON.parse(resp.getContentText());
  if (code !== 200) throw new Error(code + ' ' + ((j.error || {}).type || ''));
  if (j.stop_reason !== 'end_turn') throw new Error(String(j.stop_reason));
  var text = (j.content || []).filter(function (b) { return b.type === 'text'; }).pop();
  return { data: JSON.parse(text.text), usage: j.usage || {} };
}

function photoSchema_(kind) {
  var str = { type: 'string' }, int = { type: 'integer' }, yes = { type: 'boolean' }, maybe = { type: ['integer', 'null'] };
  var obj = function (props) { return { type: 'object', properties: props, required: Object.keys(props), additionalProperties: false }; };
  var list = function (x) { return { type: 'array', items: x }; };
  if (kind === 'expense') return obj({
    date: str, total: maybe, unclear: list(str),
    items: list(obj({ item: str, written_item: str, date: str, desc: str, requester: str, amount: int, method: str, account: str }))
  });
  return obj({
    date: str, total: maybe,
    expenses: list(obj({ item: str, written_item: str, desc: str, amount: int, method: str })),
    sections: list(obj({ category: str, subtotal: maybe,
      lines: list(obj({ name: str, amount: int, bank: yes, unclear: yes, purpose: str, account: str })) }))
  });
}

/** 아래 둘은 편집기에서 주인만 실행한다. */
function photoUseClaude() { photoSwitch_('claude'); }
function photoUseGemini() { photoSwitch_('gemini'); }
function photoSwitch_(to) {
  var a = Session.getActiveUser().getEmail();
  if (!a || a !== Session.getEffectiveUser().getEmail()) throw new Error('편집기에서만 실행할 수 있습니다.');
  var p = PropertiesService.getScriptProperties();
  if (to === 'claude' && !p.getProperty('ANTHROPIC_API_KEY')) throw new Error('ANTHROPIC_API_KEY가 아직 없습니다.');
  p.setProperty('PHOTO_AI', to);
  console.log('사진 판독: ' + to);
}

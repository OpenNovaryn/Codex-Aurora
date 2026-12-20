// Static syntax palette only; never writes files or reads Codex settings.
export function cliThemeXml(name, palette) {
  if (typeof name !== 'string' || !name.trim() || name.length > 64 ||
      /[\u0000-\u001f\u007f-\u009f\ud800-\udfff\ufffe\uffff]/u.test(name) ||
      !Array.isArray(palette) || palette.length !== 4 ||
      !Array.from(palette).every(color => typeof color === 'string' && /^#[a-f0-9]{6}$/iu.test(color))) {
    throw new TypeError('Invalid static palette.');
  }
  const safe = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const [background,,accent] = palette;
  const [r,g,b] = background.slice(1).match(/../g).map(hex => Number.parseInt(hex,16)/255)
    .map(x => x<=0.04045 ? x/12.92 : ((x+0.055)/1.055)**2.4);
  const lum = .2126*r + .7152*g + .0722*b;
  const foreground = lum > 0.179 ? '#101020' : '#F1F0FF';
  const scopes = ['comment', 'string', 'constant.numeric', 'keyword', 'entity.name.function'];
  const local = (scope, fg) => '<dict><key>scope</key><string>'+scope+
      '</string><key>settings</key><dict><key>foreground</key><string>'+fg+'</string></dict></dict>';
  return '<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n'+
    '<plist version="1.0"><dict><key>name</key><string>'+safe(name)+
    '</string><key>settings</key><array><dict><key>settings</key><dict>'+
    '<key>background</key><string>'+background+'</string><key>foreground</key><string>'+foreground+
    '</string></dict></dict>'+scopes.map((scope,i)=>local(scope, i>=3 ? accent : foreground)).join('')+
    '</array></dict></plist>\n';
}

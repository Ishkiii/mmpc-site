// MM PC Servis - prima upite s obrazaca na mmpc.info i šalje ih na mail (zamjena za FormSubmit).
// Postavljanje: UPUTE.md u istoj mapi. Ovdje nema lozinki ni ključeva.
var TO = 'info@mmpc.info';   // kamo stižu upiti (isto kao dosad)
var MAX_10_MIN = 10;         // zaštita od zatrpavanja: najviše toliko mailova u 10 minuta ...
var MAX_DAN = 80;            // ... i toliko na dan (Googleov limit za obični račun je 100 primatelja na dan)

// polja koja obrasci šalju, redom kojim stoje u mailu; sve ostalo se odbacuje
var POLJA = [
  ['name', 'Ime i prezime', 100], ['cafe', 'Igraonica', 120], ['igraonica', 'Igraonica', 120], ['city', 'Grad', 80], ['grad', 'Grad', 80],
  ['pcs', 'Broj računala', 6], ['racunala', 'Broj računala', 6], ['email', 'Email', 150], ['phone', 'Telefon', 40],
  ['device', 'Uređaj', 60], ['problem', 'Kvar', 80], ['model', 'Marka i model', 100], ['message', 'Poruka', 3000]
];

function doPost(e) {
  var brava = LockService.getScriptLock();
  try {
    var tekst = e && e.postData && e.postData.contents || '';
    if (!tekst || tekst.length > 20000) return odgovor(false, 'prazno ili predugo');
    var d = JSON.parse(tekst);
    if (!d || typeof d !== 'object') return odgovor(false, 'krivi oblik');
    if (d._honey) return odgovor(false, 'odbijeno');
    var ime = jedanRed(d.name, 100), mail = jedanRed(d.email, 150), tel = jedanRed(d.phone, 40);
    if (!ime || !/^[^\s@<>",;:]+@[^\s@<>",;:]+\.[^\s@<>",;:]+$/.test(mail) || (tel.match(/\d/g) || []).length < 6) return odgovor(false, 'nedostaju podaci');

    brava.waitLock(15000);
    var kes = CacheService.getScriptCache(), id = 'id-' + jedanRed(d._id, 40).replace(/[^\w-]/g, '');
    if (id !== 'id-' && kes.get(id)) return odgovor(true, 'već poslano'); // isti upit poslan dvaput: samo jedan mail
    if (!smije(kes)) return odgovor(false, 'previše upita');
    if (MailApp.getRemainingDailyQuota() < 1) return odgovor(false, 'dnevni limit');

    var proba = d._kind === 'trial', en = d._lang === 'en';
    var naslov = proba
      ? ['CafeOS TRIAL (' + (en ? 'EN' : 'HR') + ')', jedanRed(d.cafe || d.igraonica, 120), jedanRed(d.city || d.grad, 80)].filter(String).join(' - ')
      : 'Novi upit s mmpc.info' + (en ? ' (EN)' : '') + ' - ' + ime;
    var redovi = [];
    if (proba) redovi.push(['ZAHTJEV', 'CafeOS TRIAL - 10 dana besplatne probe']);
    POLJA.forEach(function (p) {
      var v = p[0] === 'message' ? String(d[p[0]] == null ? '' : d[p[0]]).trim().slice(0, p[2]) : jedanRed(d[p[0]], p[2]);
      if (v) redovi.push([p[1], v]);
    });
    MailApp.sendEmail({
      to: TO, replyTo: mail, name: 'mmpc.info', subject: naslov.slice(0, 240),
      body: redovi.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\n\nOdgovori na ovaj mail i odgovor ide kupcu.',
      htmlBody: '<table cellpadding="8" style="border-collapse:collapse;font:15px Arial,sans-serif">' + redovi.map(function (r) {
        return '<tr><td style="border:1px solid #ddd;color:#555;vertical-align:top">' + cisto(r[0]) + '</td><td style="border:1px solid #ddd">' + cisto(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
      }).join('') + '</table><p style="font:13px Arial,sans-serif;color:#555">Odgovori na ovaj mail i odgovor ide kupcu.</p>'
    });
    if (id !== 'id-') kes.put(id, '1', 21600);
    return odgovor(true, 'poslano');
  } catch (err) {
    console.error(err);
    return odgovor(false, 'greška');
  } finally {
    try { brava.releaseLock(); } catch (x) {}
  }
}

// otvori adresu skripte u pregledniku: ako ovo piše, objavljena je kako treba
function doGet() { return ContentService.createTextOutput('mmpc.info upiti: radi'); }

// pokreni jednom iz uređivača: Google traži dopuštenje za slanje maila i stiže probni upit
function proba() {
  var r = doPost({ postData: { contents: JSON.stringify({ name: 'Proba', email: TO, phone: '063 000 000', device: 'Laptop', problem: 'Proba', message: 'Ovo je probni upit iz skripte.' }) } });
  console.log(r.getContent());
}

function smije(kes) {
  var sad = new Date(), k1 = 'm' + Math.floor(sad.getTime() / 600000), k2 = 'd' + sad.toISOString().slice(0, 10);
  var a = +(kes.get(k1) || 0), b = +(kes.get(k2) || 0);
  if (a >= MAX_10_MIN || b >= MAX_DAN) return false;
  kes.put(k1, String(a + 1), 900); kes.put(k2, String(b + 1), 21600);
  return true;
}
function jedanRed(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').trim().slice(0, n); }
function cisto(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function odgovor(ok, poruka) { return ContentService.createTextOutput(JSON.stringify({ success: String(ok), message: poruka })).setMimeType(ContentService.MimeType.JSON); }

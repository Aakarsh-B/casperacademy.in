/**
 * Casper Academy: level test reports.
 *
 * Also receives finished mock tests from /mock-exam (d.kind === 'mock'). For those, the student HAS seen
 * their Listening and Reading bands (not the answers), and the Writing needs marking by a trainer.
 *
 * Receives a finished level test from https://www.casperacademy.in/ielts-level-test, turns the
 * report into a PDF (every answer marked right or wrong), emails it to Casper Academy, and adds the
 * student to the Leads tab of the "Casper Academy Leads" sheet. The student never sees the score:
 * they are told a trainer will message them on WhatsApp, and (if they gave an email) get a short
 * thank-you email without the score.
 *
 * Set up once (about 5 minutes):
 *  1. Open the "Casper Academy Leads" Google Sheet, then Extensions > Apps Script.
 *  2. Delete what is in Code.gs, paste this whole file, and click Save.
 *  3. Check CASPER_EMAIL below.
 *  4. Click Deploy > New deployment > the gear icon > Web app.
 *     Execute as: Me. Who has access: Anyone. Click Deploy, then Authorize access and allow it.
 *  5. Copy the Web app URL (ends in /exec) and send it to whoever updates the website. It goes in
 *     $report_endpoint at the top of ielts-level-test.php.
 * After changing this code later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
 * The URL stays the same.
 *
 * Emails are sent from the Google account that deploys the script.
 */

var CASPER_EMAIL = 'casperacademy006@gmail.com'; // where reports go
var EMAIL_STUDENT = true;                         // also send the student a short thank-you email (no score), if they gave an email
var LEADS_TAB = 'Leads';                          // tab to add the student to ('' to turn off)

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (!d || !d.name || !d.phone || !d.html) return json({ ok: false, error: 'missing fields' });
    var name = clean(d.name, 80), test = clean(d.test, 60);
    if (d.kind === 'mock') return mockReport(d, name, test);
    var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HHmm');

    var pdf = Utilities.newBlob(String(d.html), 'text/html', 'report.html')
      .getAs('application/pdf')
      .setName('Level test - ' + name + ' - ' + test + ' - ' + stamp + '.pdf');

    var digits = String(d.phone).replace(/\D/g, '');
    if (digits.length === 10) digits = '91' + digits;
    var lines = [
      ['Name', esc(name)],
      ['WhatsApp', '<a href="https://wa.me/' + digits + '">' + esc(d.phone) + '</a>'],
      ['Email', d.email ? esc(d.email) : '(not given)'],
      ['Preparing for', esc(d.course)],
      ['Test', esc(test) + ' (' + esc(d.when) + ')'],
      ['Score', '<b>' + Number(d.score) + ' / ' + Number(d.total) + '</b>, estimated band <b>' + esc(d.band) + '</b> (CEFR ' + esc(d.cefr) + ')'],
      ['Sections', esc((d.sections || []).join(' · '))],
      ['Writing', d.writingWords ? 'Summary of ' + Number(d.writingWords) + ' words, in the PDF' : 'Skipped']
    ];
    if (d.ref) lines.push(['Referred by', esc(d.ref)]);
    var body = '<p>New free level test from the website. The full report, with every answer marked right or wrong, is attached as a PDF.</p>' +
      '<p><b>The student has not seen their score.</b> They were told a trainer will message them on WhatsApp with their result.</p><table cellpadding="4">' +
      lines.map(function (l) { return '<tr><td style="color:#666">' + l[0] + '</td><td>' + l[1] + '</td></tr>'; }).join('') +
      '</table><p><a href="https://wa.me/' + digits + '">Message ' + esc(name) + ' on WhatsApp</a></p>';

    MailApp.sendEmail({
      to: CASPER_EMAIL,
      subject: 'Level test: ' + name + ' · ' + test + ' · ' + d.score + '/' + d.total + ' (band ' + d.band + ')',
      htmlBody: body,
      attachments: [pdf],
      replyTo: d.email && /^\S+@\S+\.\S+$/.test(d.email) ? d.email : CASPER_EMAIL,
      name: 'Casper Academy level test'
    });

    if (EMAIL_STUDENT && d.email && /^\S+@\S+\.\S+$/.test(d.email)) {
      MailApp.sendEmail({
        to: d.email,
        subject: 'We have your IELTS ' + test + ' level test',
        htmlBody: '<p>Hi ' + esc(name) + ',</p><p>Thank you for taking the free IELTS ' + esc(test) + ' level test. A Casper Academy trainer will check your answers ' +
          'and message you on WhatsApp with your level and what to work on next.</p><p>If you have a test date or a target band, just reply to this email ' +
          'or message us on WhatsApp at +91 81 36 835 444.</p><p>Casper Academy<br>www.casperacademy.in</p>',
        replyTo: CASPER_EMAIL,
        name: 'Casper Academy'
      });
    }

    if (LEADS_TAB) logLead(d, name, test);
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: String(err && err.message || err) });
  }
}

// Columns A–L: Date, Name, Phone, Source, Course, Target score, Test date, Stage, Trial date, Next follow-up, Fee paid, Notes
function logLead(d, name, test) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss && ss.getSheetByName(LEADS_TAB);
  if (!sheet) return;
  var courses = ['IELTS Academic', 'IELTS General', 'IELTS (not sure)', 'PTE'];
  var notes = test + ' level test: ' + d.score + '/' + d.total + ', band ' + d.band + '. ' + (d.sections || []).join(', ') + '.' +
    (d.email ? ' Email: ' + d.email + '.' : '') + (d.ref ? ' Referred by: ' + d.ref + '.' : '') +
    ' Writing ' + (d.writingWords ? d.writingWords + ' words' : 'skipped') + '. Student has not seen the score.';
  sheet.appendRow([
    new Date(), name, "'" + clean(d.phone, 20), d.ref ? 'Referral' : 'Website: level test',
    courses.indexOf(d.course) > -1 ? d.course : 'IELTS (not sure)', '', '', 'New enquiry', '', '', '', notes
  ]);
}

// ---------- Mock tests (/mock-exam) ----------
function mockReport(d, name, test) {
  var stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HHmm');
  var pdf = Utilities.newBlob(String(d.html), 'text/html', 'report.html').getAs('application/pdf')
    .setName('Mock test - ' + name + ' - ' + test + ' - ' + stamp + '.pdf');
  var digits = String(d.phone).replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  var lines = [
    ['Name', esc(name)],
    ['WhatsApp', '<a href="https://wa.me/' + digits + '">' + esc(d.phone) + '</a>'],
    ['Email', d.email ? esc(d.email) : '(not given)'],
    ['Test', esc(test) + ' (' + esc(d.when) + ')'],
    ['Results', esc((d.sections || []).join(' · '))]
  ];
  if (d.ref) lines.push(['Referred by', esc(d.ref)]);
  var body = '<p>New mock test from the website. The full report (every Listening and Reading answer marked, plus the Writing) is attached as a PDF.</p>' +
    '<p><b>The student has seen their Listening and Reading bands, but not the correct answers.</b>' +
    (d.writingWords ? ' <b>Their Writing needs marking:</b> please send their Writing band and feedback on WhatsApp.' : '') + '</p><table cellpadding="4">' +
    lines.map(function (l) { return '<tr><td style="color:#666">' + l[0] + '</td><td>' + l[1] + '</td></tr>'; }).join('') +
    '</table><p><a href="https://wa.me/' + digits + '">Message ' + esc(name) + ' on WhatsApp</a></p>';
  MailApp.sendEmail({
    to: CASPER_EMAIL,
    subject: 'Mock test: ' + name + ' · ' + test + ' · ' + d.band,
    htmlBody: body, attachments: [pdf],
    replyTo: d.email && /^\S+@\S+\.\S+$/.test(d.email) ? d.email : CASPER_EMAIL,
    name: 'Casper Academy mock test'
  });
  if (EMAIL_STUDENT && d.email && /^\S+@\S+\.\S+$/.test(d.email)) {
    MailApp.sendEmail({
      to: d.email,
      subject: 'Your ' + test + ' results',
      htmlBody: '<p>Hi ' + esc(name) + ',</p><p>Thank you for taking the ' + esc(test) + '. Your estimated results: ' + esc((d.sections || []).join(', ')) + '.</p>' +
        (d.writingWords ? '<p>A Casper Academy trainer will mark your Writing and message you on WhatsApp with your band and feedback.</p>' : '') +
        '<p>Questions? Reply to this email or message us on WhatsApp at +91 81 36 835 444.</p><p>Casper Academy<br>www.casperacademy.in</p>',
      replyTo: CASPER_EMAIL, name: 'Casper Academy'
    });
  }
  if (LEADS_TAB) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet() && SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LEADS_TAB);
    if (sheet) sheet.appendRow([
      new Date(), name, "'" + clean(d.phone, 20), d.ref ? 'Referral' : 'Website: mock test',
      d.course === 'IELTS Academic' || d.course === 'IELTS General' ? d.course : 'IELTS (not sure)', '', '', 'New enquiry', '', '', '',
      test + ': ' + (d.sections || []).join(', ') + '.' + (d.email ? ' Email: ' + d.email + '.' : '') + (d.ref ? ' Referred by: ' + d.ref + '.' : '') +
      ' Student has seen L/R bands.' + (d.writingWords ? ' Writing to mark.' : '')
    ]);
  }
  return json({ ok: true });
}

// Lets you check the deployment in a browser: opening the /exec URL should show {"ok":true,"ready":true}
function doGet() { return json({ ok: true, ready: true }); }

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function clean(s, n) { return String(s || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

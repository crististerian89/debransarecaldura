<?php
// Primește cererea din formularul de contact și o trimite pe email.
// Rulează doar pe găzduirea cu PHP (cPanel), nu și pe GitHub Pages.

const DESTINATAR = 'contact@debransaricaldura.ro';
const MAX_CERERI = 5;      // de la aceeași conexiune...
const INTERVAL   = 600;    // ...în 10 minute

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

function raspunde($cod, $succes, $mesaj)
{
    http_response_code($cod);
    echo json_encode(array('success' => $succes, 'message' => $mesaj), JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    raspunde(405, false, 'Metodă nepermisă.');
}
// JSON obligatoriu: un alt site nu poate trimite cereri din browserul vizitatorului
$tip = isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : '';
if (stripos($tip, 'application/json') !== 0) {
    raspunde(415, false, 'Format greșit.');
}
$date = json_decode((string) file_get_contents('php://input', false, null, 0, 20000), true);
if (!is_array($date)) {
    raspunde(400, false, 'Date greșite.');
}

// Text curat, pe un singur rând (sau pe mai multe pentru mesaj), cu lungime limitată
function camp($date, $nume, $max, $randuri = false)
{
    $v = isset($date[$nume]) && is_scalar($date[$nume]) ? (string) $date[$nume] : '';
    if (!preg_match('//u', $v)) {
        return '';
    }
    $v = str_replace(array("\r\n", "\r"), "\n", $v);
    $v = preg_replace($randuri ? '/[^\P{C}\n]/u' : '/\p{C}+/u', ' ', $v);
    $v = trim($v);
    return preg_match('/^.{0,' . $max . '}/us', $v, $m) ? $m[0] : '';
}

if (camp($date, '_honey', 100) !== '') {
    raspunde(200, true, 'ok'); // robot: nu trimitem nimic
}

$nume    = camp($date, 'nume', 100);
$telefon = camp($date, 'telefon', 30);
$email   = camp($date, 'email', 150);
$sector  = camp($date, 'sector', 40);
$calor   = camp($date, 'calorifere', 5);
$mesaj   = camp($date, 'mesaj', 3000, true);
$acord   = !empty($date['gdpr']);

if ($nume === '' || $sector === '' || !$acord || strlen(preg_replace('/\D/', '', $telefon)) < 9) {
    raspunde(422, false, 'Completează câmpurile obligatorii.');
}
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    raspunde(422, false, 'Adresa de email nu este corectă.');
}

// Limită simplă împotriva trimiterilor automate
$ip     = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
$fisier = sys_get_temp_dir() . '/interlinks-' . hash('sha256', $ip . __DIR__);
$recente = array();
if (is_file($fisier)) {
    foreach (explode(',', (string) @file_get_contents($fisier)) as $t) {
        if ((int) $t > time() - INTERVAL) {
            $recente[] = (int) $t;
        }
    }
}
if (count($recente) >= MAX_CERERI) {
    raspunde(429, false, 'Prea multe cereri. Încearcă mai târziu.');
}
$recente[] = time();
@file_put_contents($fisier, implode(',', $recente), LOCK_EX);

$text = "Cerere nouă de pe debransariradet.ro\n\n"
    . "Nume: $nume\n"
    . "Telefon: $telefon\n"
    . 'Email: ' . ($email !== '' ? $email : '-') . "\n"
    . "Sector: $sector\n"
    . 'Număr calorifere: ' . ($calor !== '' ? $calor : '-') . "\n"
    . 'Interesat și de centrală pe gaz: ' . (!empty($date['centrala']) ? 'da' : 'nu') . "\n\n"
    . "Mesaj:\n" . ($mesaj !== '' ? $mesaj : '-') . "\n";

// Subiect fără numele clientului: rămâne scurt și corect codat
$subiect = '=?UTF-8?B?' . base64_encode('Cerere ofertă debranșare') . '?=';
$antet = array(
    'From: Site Interlinks <' . DESTINATAR . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
);
if ($email !== '') {
    $antet[] = 'Reply-To: ' . $email;
}

$trimis = @mail(DESTINATAR, $subiect, chunk_split(base64_encode($text)), implode("\r\n", $antet), '-f' . DESTINATAR);
if (!$trimis) {
    raspunde(500, false, 'Emailul nu a putut fi trimis.');
}
raspunde(200, true, 'Cererea a fost trimisă.');

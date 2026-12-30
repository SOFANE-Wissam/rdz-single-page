<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: https://rdz-aerosol.com');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);

$name    = htmlspecialchars(trim($data['name']    ?? ''));
$email   = htmlspecialchars(trim($data['email']   ?? ''));
$phone   = htmlspecialchars(trim($data['phone']   ?? ''));
$product = htmlspecialchars(trim($data['product'] ?? '-'));
$role    = htmlspecialchars(trim($data['role']    ?? ''));
$message = htmlspecialchars(trim($data['message'] ?? ''));
$type    = htmlspecialchars(trim($data['type']    ?? ''));
$lang    = strtolower(trim($data['lang']          ?? 'en'));

if (!$name || !$email || !$message) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Missing required fields']);
    exit;
}

// Helper: encode subject for email headers (handles Arabic, accents, special chars)
function encodeSubject($text) {
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

// ── Email routing logic ──────────────────────────────────────────────────────

if ($type === 'floating') {
    $to = 'info@rdz-aerosol.com';
} else {
    switch (strtolower($role)) {
        case 'client':   $to = 'safia@rdz-aerosol.com';   break;
        case 'supplier': $to = 'said@rdz-aerosol.com';    break;
        case 'employee': $to = 'mohamed@rdz-aerosol.com'; break;
        default:         $to = 'info@rdz-aerosol.com';    break;
    }
}

// ── 1. Internal notification email (to the team) ─────────────────────────────

$subject = $type === 'floating'
    ? encodeSubject("Quick Inquiry from $name")
    : encodeSubject("Contact Form Submission from $name");

$body = $type === 'floating'
    ? "New quick inquiry from your website:\n\nName:    $name\nEmail:   $email\n\nMessage:\n$message\n"
    : "New message from your website contact form:\n\nName:    $name\nEmail:   $email\nPhone:   $phone\nProduct: $product\nRole:    $role\nMessage:\n$message\n";

$headers  = "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "From: info@rdz-aerosol.com\r\n";
$headers .= "Reply-To: $email\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

$sent = mail($to, $subject, $body, $headers);

// ── 2. Auto-reply translations ────────────────────────────────────────────────

if ($lang === 'fr') {

    $autoReplySubject = encodeSubject("Nous avons bien recu votre message - Reine des Zibans");
    $autoReplyBody    = "Bonjour $name,\n\n"
                      . "Merci de nous avoir contactes chez Reine des Zibans.\n\n"
                      . "Nous avons bien recu votre message et notre equipe vous repondra dans les plus brefs delais.\n\n"
                      . "En attendant, n'hesitez pas a visiter notre site : https://rdz-aerosol.com\n\n"
                      . "Cordialement,\n"
                      . "L'equipe Reine des Zibans\n"
                      . "--------------------------------------------\n"
                      . "Email : info@rdz-aerosol.com\n"
                      . "Web   : https://rdz-aerosol.com\n"
                      . "--------------------------------------------\n\n"
                      . "--- Votre message original ---\n"
                      . "$message\n";

} else {

    $autoReplySubject = encodeSubject("We received your message - Reine des Zibans");
    $autoReplyBody    = "Hello $name,\n\n"
                      . "Thank you for reaching out to Reine des Zibans.\n\n"
                      . "We have received your message and our team will get back to you as soon as possible.\n\n"
                      . "In the meantime, feel free to visit our website at https://rdz-aerosol.com\n\n"
                      . "Best regards,\n"
                      . "The Reine des Zibans Team\n"
                      . "--------------------------------------------\n"
                      . "Email : info@rdz-aerosol.com\n"
                      . "Web   : https://rdz-aerosol.com\n"
                      . "--------------------------------------------\n\n"
                      . "--- Your original message ---\n"
                      . "$message\n";
}

// ── 3. Send auto-reply ────────────────────────────────────────────────────────

$autoReplyHeaders  = "MIME-Version: 1.0\r\n";
$autoReplyHeaders .= "Content-Type: text/plain; charset=UTF-8\r\n";
$autoReplyHeaders .= "From: =?UTF-8?B?" . base64_encode("Reine des Zibans") . "?= <info@rdz-aerosol.com>\r\n";
$autoReplyHeaders .= "Reply-To: info@rdz-aerosol.com\r\n";
$autoReplyHeaders .= "X-Mailer: PHP/" . phpversion();

$autoSent = mail($email, $autoReplySubject, $autoReplyBody, $autoReplyHeaders);

// ── 4. Return result ──────────────────────────────────────────────────────────

if ($sent) {
    echo json_encode([
        'success'       => true,
        'sent_to'       => $to,
        'auto_reply_to' => $email,
        'auto_reply_ok' => $autoSent,
        'lang_used'     => $lang,
    ]);
} else {
    http_response_code(500);
    echo json_encode([
        'success'       => false,
        'message'       => 'Internal mail failed',
        'auto_reply_ok' => $autoSent,
    ]);
}
?>
<?php
require_once __DIR__ . '/helpers/temp-storage.php';
declare(strict_types=1);

ini_set('display_errors', '0');
error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);
ini_set('log_errors', '1');

ob_start();
header('X-Content-Type-Options: nosniff');

function pdfPptJsonError(string $message, int $status = 400): never
{
    if (ob_get_level()) {
        ob_end_clean();
    }

    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => false,
        'message' => $message
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    pdfPptJsonError('Only POST requests are allowed.', 405);
}

$config = require __DIR__ . '/config/settings.php';
require_once __DIR__ . '/lib/pdfPpt.php';

$tempPath = null;

try {
    if (!isset($_FILES['pdf']) || !is_array($_FILES['pdf'])) {
        throw new RuntimeException('Please select a PDF file.');
    }

    $file = $_FILES['pdf'];

    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException('PDF upload failed. PHP upload error: ' . ($file['error'] ?? 'unknown'));
    }

    $maxBytes = (int)($config['max_upload_mb'] ?? 512) * 1024 * 1024;

    if (($file['size'] ?? 0) <= 0 || $file['size'] > $maxBytes) {
        throw new RuntimeException(
            'PDF must be smaller than ' . ($config['max_upload_mb'] ?? 512) . ' MB.'
        );
    }

    if (
        empty($file['tmp_name']) ||
        !is_uploaded_file($file['tmp_name'])
    ) {
        throw new RuntimeException('Invalid uploaded PDF.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);

    if ($mime !== 'application/pdf') {
        throw new RuntimeException('Only PDF files are supported.');
    }

    $handle = fopen($file['tmp_name'], 'rb');
    $signature = $handle ? fread($handle, 5) : '';

    if ($handle) {
        fclose($handle);
    }

    if ($signature !== '%PDF-') {
        throw new RuntimeException('Invalid PDF file signature.');
    }

    $tempPath = tempnam(sys_get_temp_dir(), 'pdfppt_');
    if ($tempPath === false) {
        throw new RuntimeException('Unable to create temporary PDF.');
    }

    if (!copy($file['tmp_name'], $tempPath)) {
        throw new RuntimeException('Unable to stage the uploaded PDF.');
    }

    $converter = new PdfPpt($config);
    $pptxContent = $converter->convert($tempPath);

    if (!is_string($pptxContent) || strlen($pptxContent) < 100) {
        throw new RuntimeException('The PDF-to-PPTX conversion returned an empty file.');
    }

    $originalName = pathinfo((string)$file['name'], PATHINFO_FILENAME);
    $safeName = preg_replace('/[^A-Za-z0-9_-]/', '_', $originalName);
    $downloadName = ($safeName ?: 'converted_document') . '.pptx';

    if (ob_get_level()) {
        ob_end_clean();
    }

    header('Content-Type: application/vnd.openxmlformats-officedocument.presentationml.presentation');
    header('Content-Disposition: attachment; filename="' . $downloadName . '"');
    header('Content-Length: ' . strlen($pptxContent));
    header('Cache-Control: no-store');

    echo $pptxContent;
    exit;

} catch (Throwable $e) {
    error_log(
        'PDF-to-PowerPoint error: ' . get_class($e) . ': ' .
        $e->getMessage() . "\n" . $e->getTraceAsString()
    );

    pdfPptJsonError($e->getMessage(), 500);

} finally {
    if ($tempPath && is_file($tempPath)) {
        @unlink($tempPath);
    }
}

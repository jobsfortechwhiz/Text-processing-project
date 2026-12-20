<?php
declare(strict_types=1);

header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'Only POST requests are allowed.'
    ]);
    exit;
}

$config = require __DIR__ . '/config/settings.php';
require_once __DIR__ . '/lib/pdfWord.php';

$tempPath = null;

try {
    if (!isset($_FILES['pdf'])) {
        throw new RuntimeException('Please select a PDF file.');
    }

    $file = $_FILES['pdf'];

    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException('PDF upload failed.');
    }

    $maxBytes = (int)$config['max_upload_mb'] * 1024 * 1024;

    if ($file['size'] <= 0 || $file['size'] > $maxBytes) {
        throw new RuntimeException(
            'PDF file must be smaller than ' .
            $config['max_upload_mb'] . ' MB.'
        );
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
        throw new RuntimeException('Invalid PDF file.');
    }

    $tempPath = tempnam(sys_get_temp_dir(), 'pdfword_');

    if ($tempPath === false) {
        throw new RuntimeException('Could not create temporary file.');
    }

    if (!move_uploaded_file($file['tmp_name'], $tempPath)) {
        throw new RuntimeException('Could not save uploaded PDF.');
    }

    $converter = new PdfWord($config);

    $docxContent = $converter->convert($tempPath);

    $originalName = pathinfo(
        $file['name'],
        PATHINFO_FILENAME
    );

    $safeName = preg_replace(
        '/[^A-Za-z0-9_-]/',
        '_',
        $originalName
    );

    $downloadName = ($safeName ?: 'converted_document') . '.docx';

    header(
        'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );

    header(
        'Content-Disposition: attachment; filename="' .
        $downloadName . '"'
    );

    header('Content-Length: ' . strlen($docxContent));
    header('Cache-Control: no-store');

    echo $docxContent;
    exit;

} catch (Throwable $e) {
    error_log('Aspose PDF to Word error: ' . $e->getMessage());

    http_response_code(500);
    header('Content-Type: application/json');

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);

} finally {
    if ($tempPath && is_file($tempPath)) {
        @unlink($tempPath);
    }
}
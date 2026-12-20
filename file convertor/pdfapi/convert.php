<?php
declare(strict_types=1);

ob_start();

ini_set('display_errors', '0');
ini_set('log_errors', '1');

header('X-Content-Type-Options: nosniff');

$tempPath = null;

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new RuntimeException('Only POST requests are allowed.', 405);
    }

    $config = require __DIR__ . '/config/settings.php';
    require_once __DIR__ . '/lib/pdfWord.php';

    if (!isset($_FILES['pdf']) || !is_array($_FILES['pdf'])) {
        throw new RuntimeException('Please select a PDF file.');
    }

    $file = $_FILES['pdf'];

    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        throw new RuntimeException(
            'PDF upload failed. PHP upload error: ' .
            ($file['error'] ?? 'unknown')
        );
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

    if (
        !is_string($docxContent) ||
        strlen($docxContent) < 100
    ) {
        throw new RuntimeException('Aspose returned an invalid DOCX.');
    }

    // Log the actual bytes returned by Aspose.
    error_log(
        'PDFWORD RETURN FIRST 16: ' .
        bin2hex(substr($docxContent, 0, 16))
    );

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

    // Remove output from included files before sending binary data.
    while (ob_get_level() > 0) {
        ob_end_clean();
    }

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

} catch (Throwable $e) {

    error_log(
        'Aspose PDF-to-Word error: ' .
        get_class($e) . ': ' . $e->getMessage()
    );

    while (ob_get_level() > 0) {
        ob_end_clean();
    }

    $status = $e->getCode();

    if ($status < 400 || $status > 599) {
        $status = 500;
    }

    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);

} finally {

    if ($tempPath && is_file($tempPath)) {
        @unlink($tempPath);
    }
}

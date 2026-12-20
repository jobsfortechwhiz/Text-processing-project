<?php
// declare(strict_types=1);
/*
|--------------------------------------------------------------------------
| Word / PowerPoint -> PDF
|--------------------------------------------------------------------------
| DOC, DOCX -> Aspose.Words Cloud
| PPT, PPTX -> Aspose.Slides Cloud
|--------------------------------------------------------------------------
*/

ini_set('display_errors', '0');
error_reporting(E_ALL);

header('X-Content-Type-Options: nosniff');

function sendJsonError(string $message, int $status = 400): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => false,
        'error' => $message
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

    exit;
}

function getConvertedFilePath($result): string
{
    if ($result instanceof SplFileObject) {
        $path = $result->getRealPath();

        if ($path === false) {
            $path = $result->getPathname();
        }

        if (is_file($path)) {
            return $path;
        }
    }

    if (is_string($result) && is_file($result)) {
        return $result;
    }

    throw new RuntimeException(
        'Aspose did not return a downloadable converted file.'
    );
}

function createSlidesTempCopy(string $sourcePath, string $extension): string
{
    $extension = strtolower(preg_replace('/[^a-z0-9]/i', '', $extension));
    if ($extension === '') {
        throw new RuntimeException('PowerPoint file extension is missing.');
    }

    $tempBase = tempnam(sys_get_temp_dir(), 'aspose_slides_');
    if ($tempBase === false) {
        throw new RuntimeException('Could not create a temporary PowerPoint file.');
    }

    @unlink($tempBase);
    $targetPath = $tempBase . '.' . $extension;

    if (!copy($sourcePath, $targetPath)) {
        throw new RuntimeException('Could not stage the uploaded PowerPoint file.');
    }

    if (!is_file($targetPath) || filesize($targetPath) <= 0) {
        @unlink($targetPath);
        throw new RuntimeException('The staged PowerPoint file is empty.');
    }

    return $targetPath;
}

try {

    // 1. Request validation

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        sendJsonError('Only POST requests are allowed.', 405);
    }

    if (
        !isset($_FILES['file']) ||
        !is_array($_FILES['file'])
    ) {
        sendJsonError('Please upload a file.');
    }

    $file = $_FILES['file'];

    if ($file['error'] !== UPLOAD_ERR_OK) {

        $message = match ($file['error']) {
            UPLOAD_ERR_INI_SIZE,
            UPLOAD_ERR_FORM_SIZE =>
                'Uploaded file is too large.',

            UPLOAD_ERR_PARTIAL =>
                'File upload was incomplete.',

            UPLOAD_ERR_NO_FILE =>
                'No file was uploaded.',

            default =>
                'File upload failed.'
        };

        sendJsonError($message);
    }

    if (
        !isset($file['tmp_name']) ||
        !is_uploaded_file($file['tmp_name'])
    ) {
        sendJsonError('Invalid uploaded file.');
    }

    // 2. Extension validation

    $originalName = basename((string) $file['name']);

    $extension = strtolower(
        pathinfo($originalName, PATHINFO_EXTENSION)
    );

    $wordExtensions = ['doc', 'docx'];
    $pptExtensions  = ['ppt', 'pptx'];

    if (
        !in_array($extension, $wordExtensions, true) &&
        !in_array($extension, $pptExtensions, true)
    ) {
        sendJsonError(
            'Only DOC, DOCX, PPT and PPTX files are supported.'
        );
    }

    // 3. File size validation

  $maxSize = 512 * 1024 * 1024;

    if (
        !is_file($file['tmp_name']) ||
        filesize($file['tmp_name']) <= 0
    ) {
        sendJsonError('Uploaded file is empty.');
    }

    if (filesize($file['tmp_name']) > $maxSize) {
       sendJsonError('Maximum upload size is 512 MB.');
    }

    // 4. Load Composer and credentials

    require_once dirname(__DIR__) . '/vendor2/autoload.php';
    require_once dirname(__DIR__) . '/pdfapi/lib/PptxSanitizer.php';

    $configFile =
        dirname(__DIR__) .
        '/pdfapi/config/settings.php';

    if (!is_file($configFile)) {
        throw new RuntimeException(
            'Aspose settings file was not found.'
        );
    }

    $config = require $configFile;

    $clientId = $config['client_id'] ?? '';
    $clientSecret = $config['client_secret'] ?? '';

    if ($clientId === '' || $clientSecret === '') {
        throw new RuntimeException(
            'Aspose Client ID or Client Secret is missing.'
        );
    }

    // 5. Perform conversion

    if (in_array($extension, $wordExtensions, true)) {

        /*
         * WORD -> PDF
         */

        if (
            !class_exists(\Aspose\Words\WordsApi::class) ||
            !class_exists(
                \Aspose\Words\Model\Requests\ConvertDocumentRequest::class
            )
        ) {
            throw new RuntimeException(
                'Aspose.Words SDK classes were not found. ' .
                'Check your Composer installation.'
            );
        }

        $api = new \Aspose\Words\WordsApi(
            $clientId,
            $clientSecret
        );

        $request =
            new \Aspose\Words\Model\Requests\ConvertDocumentRequest(
                $file['tmp_name'],
                'pdf',
                null,
                null,
                null,
                null
            );

        $result = $api->convertDocument($request);

    } else {

        /*
         * POWERPOINT -> PDF
         */

        if (
            !class_exists(
                \Aspose\Slides\Cloud\Sdk\Api\SlidesApi::class
            )
        ) {
            throw new RuntimeException(
                'Aspose.Slides SDK classes were not found.'
            );
        }

        $slidesConfig =
            new \Aspose\Slides\Cloud\Sdk\Api\Configuration();

        $slidesConfig->setAppSid($clientId);
        $slidesConfig->setAppKey($clientSecret);

        $api =
            new \Aspose\Slides\Cloud\Sdk\Api\SlidesApi(
                null,
                $slidesConfig
            );

        /*
         * IMPORTANT: PHP stores uploads under temporary names such as
         * phpA1B2.tmp. Aspose Slides receives a multipart file stream and
         * uses the uploaded filename while detecting the presentation type.
         * Stage the upload with its real extension before opening the stream.
         */
        $slidesTempPath = createSlidesTempCopy(
            $file['tmp_name'],
            $extension
        );

        // Normalize PPTX files generated by our PDF import and other sources.
        // Remove only embedded font payloads; slide content remains unchanged.
        if ($extension === 'pptx') {
            PptxSanitizer::removeEmbeddedFonts($slidesTempPath);
        }

        $inputStream = fopen($slidesTempPath, 'rb');

        if ($inputStream === false) {
            @unlink($slidesTempPath);
            throw new RuntimeException(
                'Unable to open the staged PowerPoint file.'
            );
        }

        try {
            // Ensure the stream starts at byte zero before multipart upload.
            rewind($inputStream);

            $result = $api->convert(
                $inputStream,
                \Aspose\Slides\Cloud\Sdk\Model\ExportFormat::PDF
            );
        } finally {
            if (is_resource($inputStream)) {
                fclose($inputStream);
            }
            if (is_file($slidesTempPath)) {
                @unlink($slidesTempPath);
            }
        }

        // if ($inputStream === false) {
        //     throw new RuntimeException(
        //         'Unable to read uploaded PowerPoint file.'
        //     );
        // }

        // try {

        //     $result = $api->convert(
        //         $inputStream,
        //         \Aspose\Slides\Cloud\Sdk\Model\ExportFormat::PDF
        //     );

        // } finally {

        //     fclose($inputStream);
        // }
    }

    // 6. Locate converted PDF

    $pdfPath = getConvertedFilePath($result);

    if (
        !is_file($pdfPath) ||
        filesize($pdfPath) <= 0
    ) {
        throw new RuntimeException(
            'Aspose returned an empty PDF.'
        );
    }

    // Verify that Aspose actually returned a PDF.
    $pdfHandle = fopen($pdfPath, 'rb');

    if ($pdfHandle === false) {
        throw new RuntimeException(
            'Could not read the converted PDF.'
        );
    }

    $pdfSignature = fread($pdfHandle, 5);
    fclose($pdfHandle);

    if ($pdfSignature !== '%PDF-') {
        throw new RuntimeException(
            'Aspose returned a file that is not a valid PDF.'
        );
    }
    // 7. Return PDF

    if (ob_get_length()) {
        ob_clean();
    }

    header('Content-Type: application/pdf');

    header(
        'Content-Disposition: attachment; filename="' .
        rawurlencode(
            pathinfo($originalName, PATHINFO_FILENAME) . '.pdf'
        ) .
        '"'
    );

    header('Content-Length: ' . filesize($pdfPath));
    header('Cache-Control: no-store');

    readfile($pdfPath);
    exit;

} catch (Throwable $e) {

    error_log("========== OFFICE CONVERSION ERROR ==========");
    error_log("Exception: " . get_class($e));
    error_log("Message: " . $e->getMessage());
    error_log("File: " . $e->getFile());
    error_log("Line: " . $e->getLine());
    error_log("Trace: " . $e->getTraceAsString());

    if ($e->getPrevious()) {
        error_log(
            "Previous exception: " .
            $e->getPrevious()->getMessage()
        );
    }

    if (method_exists($e, 'getResponseBody')) {
        $responseBody = $e->getResponseBody();
        if (is_string($responseBody) && $responseBody !== '') {
            error_log('Aspose response body: ' . $responseBody);
        }
    }

    error_log("=============================================");

    // During local development, return the actual exception message so the
    // frontend does not hide the Aspose/API failure behind a generic message.
    // Do not include configuration values or credentials in this response.
    $detail = $e->getMessage();
    if ($e->getPrevious()) {
        $detail .= ' | Previous: ' . $e->getPrevious()->getMessage();
    }

    sendJsonError(
        'Conversion failed: ' . mb_substr($detail, 0, 1800, 'UTF-8'),
        500
    );
}

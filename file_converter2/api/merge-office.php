<?php

error_reporting(E_ALL & ~E_DEPRECATED & ~E_USER_DEPRECATED);
ini_set('display_errors', '0');
ini_set('log_errors', '1');

ob_start();

/*
|--------------------------------------------------------------------------
| Paths and SDK
|--------------------------------------------------------------------------
*/

$projectRoot = dirname(__DIR__);

require_once $projectRoot . '/vendor2/autoload.php';
require_once $projectRoot . '/pdfapi/lib/PptxSanitizer.php';

$config = require $projectRoot . '/pdfapi/config/settings.php';

/*
|--------------------------------------------------------------------------
| CORS
|--------------------------------------------------------------------------
*/

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

$allowedOrigins = [
    'http://localhost:8081',
    'http://127.0.0.1:8081',
    'http://localhost:8000',
    'http://127.0.0.1:8000'
];

if (!empty($config['allowed_origin'])) {
    $allowedOrigins[] = $config['allowed_origin'];
}

if ($origin && in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
}

header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Max-Age: 86400');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    ob_end_clean();
    http_response_code(204);
    exit;
}

/*
|--------------------------------------------------------------------------
| JSON error response
|--------------------------------------------------------------------------
*/

function jsonError($message, $status = 400)
{
    if (ob_get_level()) {
        ob_end_clean();
    }

    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');

    echo json_encode([
        'success' => false,
        'error' => $message
    ]);

    exit;
}

/*
|--------------------------------------------------------------------------
| Validate uploaded files
|--------------------------------------------------------------------------
*/

function getUploadedFiles($kind)
{
    if (!isset($_FILES['files'])) {
        jsonError('Please select files to merge.');
    }

    $upload = $_FILES['files'];

    if (!is_array($upload['name'])) {
        jsonError('Invalid upload format.');
    }

    $count = count($upload['name']);

    if ($count < 2) {
        jsonError('Please select at least two files.');
    }

    if ($count > 20) {
        jsonError('You can merge a maximum of 20 files at a time.');
    }

    $allowedExtensions = $kind === 'word'
        ? ['doc', 'docx']
        : ['ppt', 'pptx'];

    $files = [];

    $totalSize = 0;

    foreach ($upload['name'] as $i => $originalName) {

        $error = $upload['error'][$i] ?? UPLOAD_ERR_NO_FILE;

        if ($error !== UPLOAD_ERR_OK) {
            jsonError(
                'Upload failed for ' . basename($originalName) .
                '. PHP upload error: ' . $error
            );
        }

        $tmpName = $upload['tmp_name'][$i] ?? '';

        if (!$tmpName || !is_uploaded_file($tmpName)) {
            jsonError('Invalid uploaded file: ' . basename($originalName));
        }

        $extension = strtolower(
            pathinfo($originalName, PATHINFO_EXTENSION)
        );

        if (!in_array($extension, $allowedExtensions, true)) {
            jsonError(
                'Unsupported file type: ' . basename($originalName)
            );
        }

        $size = filesize($tmpName);

        if ($size === false || $size <= 0) {
            jsonError('Empty or invalid file: ' . basename($originalName));
        }

        $totalSize += $size;

        $files[] = [
            'name' => basename($originalName),
            'extension' => $extension,
            'tmp_name' => $tmpName,
            'size' => $size
        ];
    }

    // Application-level total upload limit: 600 MB.
    if ($totalSize > 600 * 1024 * 1024) {
        jsonError('The total upload size cannot exceed 600 MB.');
    }

    return $files;
}

/*
|--------------------------------------------------------------------------
| Send a generated file to the browser
|--------------------------------------------------------------------------
*/

function sendGeneratedFile(
    SplFileObject $fileObject,
    $downloadName,
    $contentType
) {
    $sourcePath = $fileObject->getPathname();

    if (!is_file($sourcePath) || !is_readable($sourcePath)) {
        jsonError('Aspose returned a file that cannot be read.', 500);
    }

    $fileSize = filesize($sourcePath);

    if ($fileSize === false || $fileSize <= 0) {
        jsonError('The merged file is empty.', 500);
    }

    // Validate the actual Office Open XML package before sending it.
    // This prevents an SDK error response or non-Office payload from being
    // downloaded with a .docx/.pptx extension.
    $extension = strtolower(pathinfo($downloadName, PATHINFO_EXTENSION));
    $requiredEntry = match ($extension) {
        'docx' => 'word/document.xml',
        'pptx' => 'ppt/presentation.xml',
        default => null
    };

    if ($requiredEntry !== null) {
        if (!class_exists(ZipArchive::class)) {
            jsonError('PHP ZipArchive is required to validate merged Office files.', 500);
        }

        $package = new ZipArchive();
        $opened = $package->open($sourcePath, ZipArchive::RDONLY);

        if ($opened !== true) {
            jsonError('Aspose returned an invalid Office ZIP package.', 500);
        }

        $hasRequiredPart = $package->locateName($requiredEntry) !== false;
        $closeOk = $package->close();

        if (!$closeOk || !$hasRequiredPart) {
            jsonError(
                'The merged ' . strtoupper($extension) .
                ' is missing a required Office package component: ' . $requiredEntry,
                500
            );
        }
    }

    if (ob_get_level()) {
        ob_end_clean();
    }

    header('Content-Type: ' . $contentType);

    header(
        'Content-Disposition: attachment; filename="' .
        $downloadName . '"'
    );

    header('Content-Length: ' . $fileSize);
    header('Cache-Control: no-store');

    readfile($sourcePath);
    exit;
}

/*
|--------------------------------------------------------------------------
| Word native merge
|--------------------------------------------------------------------------
*/

function mergeWordFiles(array $files, array $config)
{
    $clientId = $config['client_id'] ?? '';
    $clientSecret = $config['client_secret'] ?? '';

    if (!$clientId || !$clientSecret) {
        throw new RuntimeException(
            'Aspose Words credentials are missing.'
        );
    }

    $wordsApi = new \Aspose\Words\WordsApi(
        $clientId,
        $clientSecret
    );

    /*
     * First file is the base document.
     */

    $baseDocument = $files[0]['tmp_name'];

    /*
     * Remaining files are appended in selected order.
     */

    $documentEntries = [];

    for ($i = 1; $i < count($files); $i++) {

        // IMPORTANT: In the Aspose Words PHP SDK, despite the method name,
        // fromLocalFileContent() is passed the LOCAL FILE PATH. The SDK opens
        // this path while building the multipart request. Do not pass binary
        // DOCX bytes here; they contain null bytes and cause fopen() to fail.
        $fileReference =
            \Aspose\Words\Model\FileReference::fromLocalFileContent(
                $files[$i]['tmp_name']
            );

        $documentEntries[] =
            new \Aspose\Words\Model\DocumentEntry([
                'file_reference' => $fileReference,
                'import_format_mode' => 'KeepSourceFormatting'
            ]);
    }

    $documentList =
        new \Aspose\Words\Model\DocumentEntryList([
            'append_all_entries_to_one_section' => false,
            'apply_base_document_headers_and_footers_to_appending_documents' => true,
            'document_entries' => $documentEntries
        ]);

    /*
     * Constructor parameters are based on your installed SDK.
     */

    $request =
        new \Aspose\Words\Model\Requests\AppendDocumentOnlineRequest(
            $baseDocument,
            $documentList,
            null, // load encoding
            null, // password
            null, // encrypted password
            null, // open type support
            null, // destination filename
            null, // revision author
            null  // revision date/time
        );

    $response = $wordsApi->appendDocumentOnline($request);

    /*
     * getdocument() returns a FILES_COLLECTION:
     * filename => SplFileObject
     */

    $generatedFiles = $response->getdocument();

    if (!is_array($generatedFiles) || empty($generatedFiles)) {
        throw new RuntimeException(
            'Aspose Words did not return the merged document.'
        );
    }

    $generatedFile = reset($generatedFiles);

    if (!$generatedFile instanceof SplFileObject) {
        throw new RuntimeException(
            'Unexpected Word merge response format.'
        );
    }

    return $generatedFile;
}

/*
|--------------------------------------------------------------------------
| PowerPoint native merge
|--------------------------------------------------------------------------
*/

function mergePowerPointFiles(array $files, array $config)
{
    $clientId = $config['client_id'] ?? '';
    $clientSecret = $config['client_secret'] ?? '';

    if (!$clientId || !$clientSecret) {
        throw new RuntimeException('Aspose Slides credentials are missing.');
    }

    $configuration = new \Aspose\Slides\Cloud\Sdk\Api\Configuration();
    $configuration->setAppSid($clientId);
    $configuration->setAppKey($clientSecret);

    $slidesApi = new \Aspose\Slides\Cloud\Sdk\Api\SlidesApi(null, $configuration);
    $streams = [];
    $stagedPaths = [];

    try {
        foreach ($files as $file) {
            /*
             * PHP upload tmp names end in .tmp. Preserve each real extension
             * in a staged local filename because the Slides SDK builds its
             * multipart filename from the stream URI. This lets Aspose detect
             * PPT/PPTX reliably instead of receiving phpXXXX.tmp.
             */
            $extension = strtolower($file['extension']);
            $tempBase = tempnam(sys_get_temp_dir(), 'aspose_merge_');
            if ($tempBase === false) {
                throw new RuntimeException('Could not create a temporary file for ' . $file['name']);
            }

            @unlink($tempBase);
            $stagedPath = $tempBase . '.' . $extension;

            if (!copy($file['tmp_name'], $stagedPath)) {
                throw new RuntimeException('Could not stage ' . $file['name'] . ' for Aspose.');
            }

            if (!is_file($stagedPath) || filesize($stagedPath) !== (int)$file['size']) {
                @unlink($stagedPath);
                throw new RuntimeException('Staged file size does not match the uploaded file: ' . $file['name']);
            }

            // Remove embedded font parts before uploading PPTX files to
            // Aspose. The imported PDF sample contained font payloads that
            // triggered Office repair and Aspose PresentationLoadFailed.
            if ($extension === 'pptx') {
                PptxSanitizer::removeEmbeddedFonts($stagedPath);
            }

            $stagedPaths[] = $stagedPath;
            $stream = fopen($stagedPath, 'rb');
            if ($stream === false) {
                throw new RuntimeException('Could not open ' . $file['name']);
            }
            rewind($stream);
            $streams[] = $stream;
        }

        // The installed SDK's MergeTest.php uses mergeOnline() for local streams.
        $mergedFile = $slidesApi->mergeOnline($streams);

        if (!$mergedFile instanceof SplFileObject) {
            throw new RuntimeException('Aspose Slides did not return a merged PPTX file.');
        }

        $mergedPath = $mergedFile->getPathname();
        if (!is_file($mergedPath) || !is_readable($mergedPath) || filesize($mergedPath) <= 0) {
            throw new RuntimeException('Aspose returned an unreadable or empty merged presentation.');
        }

        // Keep merged PPTX files compatible with Office versions that reject
        // embedded font parts from the Aspose Cloud export.
        PptxSanitizer::removeEmbeddedFonts($mergedPath);

        return $mergedFile;
    } finally {
        foreach ($streams as $stream) {
            if (is_resource($stream)) {
                fclose($stream);
            }
        }
        foreach ($stagedPaths as $stagedPath) {
            if (is_file($stagedPath)) {
                @unlink($stagedPath);
            }
        }
    }
}

/*
|--------------------------------------------------------------------------
| Main request
|--------------------------------------------------------------------------
*/

try {

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        jsonError('Only POST requests are allowed.', 405);
    }

    // PHP clears $_POST and $_FILES when the complete multipart request
    // exceeds post_max_size. Report that cause instead of a missing kind.
    $contentLength = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    $postLimitText = trim((string)ini_get('post_max_size'));
    $postUnit = strtolower(substr($postLimitText, -1));
    $postNumber = (float)$postLimitText;
    $postLimitBytes = match ($postUnit) {
        'g' => (int)($postNumber * 1024 * 1024 * 1024),
        'm' => (int)($postNumber * 1024 * 1024),
        'k' => (int)($postNumber * 1024),
        default => (int)$postNumber
    };

    if ($contentLength > 0 && $postLimitBytes > 0 && $contentLength > $postLimitBytes && empty($_FILES)) {
        jsonError(
            'The total upload exceeds PHP post_max_size (' . ini_get('post_max_size') . '). Increase post_max_size and restart the PHP server.',
            413
        );
    }

    $kind = strtolower(trim($_POST['kind'] ?? ''));

    if (!in_array($kind, ['word', 'powerpoint'], true)) {
        jsonError('Invalid merge type. Use word or powerpoint.');
    }

    $files = getUploadedFiles($kind);

    if ($kind === 'word') {
        $output = mergeWordFiles($files, $config);
        sendGeneratedFile(
            $output,
            'merged-document.docx',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        );
    }

    if ($kind === 'powerpoint') {
        $output = mergePowerPointFiles($files, $config);
        sendGeneratedFile(
            $output,
            'merged-presentation.pptx',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation'
        );
    }

} catch (Throwable $e) {

    error_log(
        'Office merge error: ' .
        $e->getMessage() .
        "\n" .
        $e->getTraceAsString()
    );

    if (method_exists($e, 'getResponseBody')) {
        $responseBody = $e->getResponseBody();
        if (is_string($responseBody) && $responseBody !== '') {
            error_log('Aspose Slides response body: ' . $responseBody);
        }
    }

    jsonError(
        'Merge failed: ' . $e->getMessage(),
        500
    );
}

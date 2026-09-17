<?php

declare(strict_types=1);

/*
|--------------------------------------------------------------------------
| Office -> PDF Converter API
|--------------------------------------------------------------------------
| Supports:
|   DOC
|   DOCX
|   ODT
|   RTF
|   XLS
|   XLSX
|   CSV
|   ODS
|   PPT
|   PPTX
|   ODP
|
| Requires:
|   LibreOffice / soffice installed on the server.
|
| Expected frontend request:
|   POST multipart/form-data
|   field name: file
|
| Response:
|   application/pdf
|--------------------------------------------------------------------------
*/


/* =========================================================
   CONFIGURATION
   ========================================================= */

/*
 * Change this if LibreOffice is installed somewhere else.
 *
 * Common Linux locations:
 *
 * /usr/bin/libreoffice
 * /usr/bin/soffice
 * /usr/local/bin/libreoffice
 *
 * Leave as "auto" to search common locations.
 */
const LIBREOFFICE_PATH = 'auto';


/*
 * Maximum upload size.
 *
 * 50 MB is a reasonable starting point.
 *
 * Also make sure PHP's:
 *
 * upload_max_filesize
 * post_max_size
 *
 * are large enough.
 */
const MAX_FILE_SIZE = 50 * 1024 * 1024;


/*
 * Allowed extensions.
 */
const ALLOWED_EXTENSIONS = [
    'doc',
    'docx',
    'odt',
    'rtf',

    'xls',
    'xlsx',
    'csv',
    'ods',

    'ppt',
    'pptx',
    'odp'
];


/* =========================================================
   RESPONSE HELPERS
   ========================================================= */

function jsonResponse(
    int $status,
    array $data
): never {
    http_response_code($status);

    header(
        'Content-Type: application/json; charset=utf-8'
    );

    echo json_encode(
        $data,
        JSON_UNESCAPED_SLASHES |
        JSON_UNESCAPED_UNICODE
    );

    exit;
}


function errorResponse(
    string $message,
    int $status = 400
): never {
    jsonResponse(
        $status,
        [
            'success' => false,
            'error' => $message
        ]
    );
}


/* =========================================================
   BASIC REQUEST CHECK
   ========================================================= */

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    errorResponse(
        'Only POST requests are allowed.',
        405
    );
}


/* =========================================================
   CHECK UPLOAD
   ========================================================= */

if (
    !isset($_FILES['file']) ||
    !is_array($_FILES['file'])
) {
    errorResponse(
        'No file was uploaded.'
    );
}


$file = $_FILES['file'];


/* =========================================================
   PHP UPLOAD ERROR
   ========================================================= */

if (
    !isset($file['error']) ||
    $file['error'] !== UPLOAD_ERR_OK
) {
    $uploadError =
        $file['error'] ?? -1;

    $message = match ($uploadError) {
        UPLOAD_ERR_INI_SIZE,
        UPLOAD_ERR_FORM_SIZE =>
            'The uploaded file is too large.',

        UPLOAD_ERR_PARTIAL =>
            'The file upload was incomplete.',

        UPLOAD_ERR_NO_FILE =>
            'No file was uploaded.',

        UPLOAD_ERR_NO_TMP_DIR =>
            'The server temporary directory is missing.',

        UPLOAD_ERR_CANT_WRITE =>
            'The server could not save the uploaded file.',

        UPLOAD_ERR_EXTENSION =>
            'The upload was blocked by a server extension.',

        default =>
            'The file upload failed.'
    };

    errorResponse(
        $message
    );
}


/* =========================================================
   TEMPORARY UPLOAD VALIDATION
   ========================================================= */

if (
    !isset($file['tmp_name']) ||
    !is_string($file['tmp_name']) ||
    !is_uploaded_file($file['tmp_name'])
) {
    errorResponse(
        'Invalid uploaded file.'
    );
}


/* =========================================================
   FILE SIZE
   ========================================================= */

$fileSize =
    filesize($file['tmp_name']);

if ($fileSize === false) {
    errorResponse(
        'Unable to determine file size.'
    );
}

if ($fileSize <= 0) {
    errorResponse(
        'The uploaded file is empty.'
    );
}

if ($fileSize > MAX_FILE_SIZE) {
    errorResponse(
        'File exceeds the maximum allowed size of 50 MB.'
    );
}


/* =========================================================
   ORIGINAL FILE NAME
   ========================================================= */

$originalName =
    isset($file['name'])
        ? basename((string) $file['name'])
        : 'uploaded-file';


/*
 * Remove characters that could cause problems.
 *
 * The original filename is not passed directly to a shell
 * command. We create our own random working filename below.
 */
$extension =
    strtolower(
        pathinfo(
            $originalName,
            PATHINFO_EXTENSION
        )
    );


/* =========================================================
   EXTENSION CHECK
   ========================================================= */

if (
    $extension === '' ||
    !in_array(
        $extension,
        ALLOWED_EXTENSIONS,
        true
    )
) {
    errorResponse(
        'This file type is not supported.'
    );
}


/* =========================================================
   MIME CHECK
   ========================================================= */

/*
 * MIME checking is deliberately permissive because Office
 * files are often reported differently by different PHP
 * installations/browsers.
 *
 * The extension allowlist above is the primary check.
 */
$mimeType = '';

if (function_exists('finfo_open')) {
    $finfo =
        finfo_open(FILEINFO_MIME_TYPE);

    if ($finfo !== false) {
        $detectedMime =
            finfo_file(
                $finfo,
                $file['tmp_name']
            );

        if (is_string($detectedMime)) {
            $mimeType =
                $detectedMime;
        }

        finfo_close($finfo);
    }
}


/* =========================================================
   FIND LIBREOFFICE
   ========================================================= */

function findLibreOffice(): ?string
{
    if (
        LIBREOFFICE_PATH !== 'auto' &&
        LIBREOFFICE_PATH !== ''
    ) {
        if (
            is_file(LIBREOFFICE_PATH) &&
            is_executable(LIBREOFFICE_PATH)
        ) {
            return LIBREOFFICE_PATH;
        }

        return null;
    }


    $possiblePaths = [
        '/usr/bin/libreoffice',
        '/usr/bin/soffice',
        '/usr/local/bin/libreoffice',
        '/usr/local/bin/soffice',
        '/opt/libreoffice/program/soffice',
        '/opt/libreoffice*/program/soffice'
    ];


    foreach ($possiblePaths as $path) {

        /*
         * Support simple wildcard paths.
         */
        if (str_contains($path, '*')) {
            $matches =
                glob($path);

            if (is_array($matches)) {
                foreach ($matches as $match) {
                    if (
                        is_file($match) &&
                        is_executable($match)
                    ) {
                        return $match;
                    }
                }
            }

            continue;
        }


        if (
            is_file($path) &&
            is_executable($path)
        ) {
            return $path;
        }
    }


    /*
     * Finally try PATH.
     *
     * "command -v" is only used to locate the executable.
     */
    if (function_exists('shell_exec')) {

        $commands = [
            'command -v libreoffice 2>/dev/null',
            'command -v soffice 2>/dev/null'
        ];

        foreach ($commands as $command) {

            $result =
                shell_exec($command);

            if (
                is_string($result) &&
                trim($result) !== ''
            ) {
                $candidate =
                    trim($result);

                if (
                    is_file($candidate) &&
                    is_executable($candidate)
                ) {
                    return $candidate;
                }
            }
        }
    }

    return null;
}


$libreOffice =
    findLibreOffice();


if ($libreOffice === null) {
    errorResponse(
        'LibreOffice is not installed or is not available to PHP on this server.',
        500
    );
}


/* =========================================================
   CHECK EXECUTION FUNCTIONS
   ========================================================= */

if (!function_exists('exec')) {
    errorResponse(
        'The PHP exec() function is disabled on this server. Office conversion cannot run.',
        500
    );
}


/* =========================================================
   CREATE JOB DIRECTORY
   ========================================================= */

$baseTemp =
    sys_get_temp_dir();

$jobId =
    bin2hex(
        random_bytes(16)
    );

$jobDirectory =
    $baseTemp .
    DIRECTORY_SEPARATOR .
    'office-pdf-' .
    $jobId;


if (
    !mkdir(
        $jobDirectory,
        0700,
        true
    )
) {
    errorResponse(
        'Unable to create a temporary conversion directory.',
        500
    );
}


/* =========================================================
   CLEANUP FUNCTION
   ========================================================= */

function removeDirectory(
    string $directory
): void {

    if (!is_dir($directory)) {
        return;
    }


    $items =
        scandir($directory);

    if ($items === false) {
        @rmdir($directory);
        return;
    }


    foreach ($items as $item) {

        if (
            $item === '.' ||
            $item === '..'
        ) {
            continue;
        }

        $path =
            $directory .
            DIRECTORY_SEPARATOR .
            $item;

        if (is_dir($path)) {
            removeDirectory($path);
        } else {
            @unlink($path);
        }
    }


    @rmdir($directory);
}


/* =========================================================
   REGISTER SHUTDOWN CLEANUP
   ========================================================= */

register_shutdown_function(
    function () use ($jobDirectory): void {
        removeDirectory(
            $jobDirectory
        );
    }
);


/* =========================================================
   CREATE SAFE INPUT FILE
   ========================================================= */

$inputFile =
    $jobDirectory .
    DIRECTORY_SEPARATOR .
    'input.' .
    $extension;


if (
    !move_uploaded_file(
        $file['tmp_name'],
        $inputFile
    )
) {
    errorResponse(
        'Unable to move uploaded file to the conversion directory.',
        500
    );
}


/* =========================================================
   VERIFY MOVED FILE
   ========================================================= */

if (
    !is_file($inputFile) ||
    filesize($inputFile) <= 0
) {
    errorResponse(
        'Uploaded file could not be prepared for conversion.',
        500
    );
}


/* =========================================================
   OUTPUT DIRECTORY
   ========================================================= */

$outputDirectory =
    $jobDirectory .
    DIRECTORY_SEPARATOR .
    'output';


if (
    !mkdir(
        $outputDirectory,
        0700,
        true
    )
) {
    errorResponse(
        'Unable to create the PDF output directory.',
        500
    );
}


/* =========================================================
   LIBREOFFICE USER PROFILE
   ========================================================= */

/*
 * LibreOffice can fail when multiple conversions use the
 * same default user profile simultaneously.
 *
 * A unique profile directory avoids that problem.
 */
$userProfileDirectory =
    $jobDirectory .
    DIRECTORY_SEPARATOR .
    'lo-profile';


if (
    !mkdir(
        $userProfileDirectory,
        0700,
        true
    )
) {
    errorResponse(
        'Unable to create the LibreOffice profile directory.',
        500
    );
}


/* =========================================================
   BUILD COMMAND
   ========================================================= */

/*
 * All dynamic paths are escaped before entering the shell.
 */
$escapedLibreOffice =
    escapeshellarg(
        $libreOffice
    );

$escapedInput =
    escapeshellarg(
        $inputFile
    );

$escapedOutput =
    escapeshellarg(
        $outputDirectory
    );

$escapedProfile =
    escapeshellarg(
        'file://' .
        $userProfileDirectory
    );


$command =
    $escapedLibreOffice .
    ' --headless' .
    ' --invisible' .
    ' --nodefault' .
    ' --nologo' .
    ' --nofirststartwizard' .
    ' -env:UserInstallation=' .
    $escapedProfile .
    ' --convert-to pdf' .
    ' --outdir ' .
    $escapedOutput .
    ' ' .
    $escapedInput .
    ' 2>&1';


/* =========================================================
   RUN LIBREOFFICE
   ========================================================= */

$output = [];
$returnCode = 0;

exec(
    $command,
    $output,
    $returnCode
);


/* =========================================================
   CHECK PROCESS RESULT
   ========================================================= */

if ($returnCode !== 0) {

    error_log(
        'LibreOffice conversion failed: ' .
        implode(
            "\n",
            $output
        )
    );

    errorResponse(
        'LibreOffice could not convert this file to PDF.',
        500
    );
}


/* =========================================================
   FIND GENERATED PDF
   ========================================================= */

$pdfFiles =
    glob(
        $outputDirectory .
        DIRECTORY_SEPARATOR .
        '*.pdf'
    );


if (
    !is_array($pdfFiles) ||
    count($pdfFiles) === 0
) {
    error_log(
        'LibreOffice output: ' .
        implode(
            "\n",
            $output
        )
    );

    errorResponse(
        'No PDF was produced by LibreOffice.',
        500
    );
}


/*
 * We expect one PDF from one input file.
 */
$pdfPath =
    $pdfFiles[0];


/* =========================================================
   VERIFY PDF
   ========================================================= */

if (
    !is_file($pdfPath) ||
    filesize($pdfPath) <= 0
) {
    errorResponse(
        'The generated PDF is empty or invalid.',
        500
    );
}


/* =========================================================
   OUTPUT HEADERS
   ========================================================= */

header(
    'Content-Type: application/pdf'
);

header(
    'Content-Disposition: inline; filename="converted.pdf"'
);

header(
    'Content-Length: ' .
    filesize($pdfPath)
);

header(
    'Cache-Control: no-store, no-cache, must-revalidate, max-age=0'
);

header(
    'Pragma: no-cache'
);

header(
    'X-Content-Type-Options: nosniff'
);


/* =========================================================
   SEND PDF
   ========================================================= */

readfile(
    $pdfPath
);

exit;
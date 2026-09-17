<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");


/*
|--------------------------------------------------------------------------
| Basic configuration
|--------------------------------------------------------------------------
*/

$maxFileSize = 50 * 1024 * 1024; // 50 MB


$allowedExtensions = [

    "doc",
    "docx",
    "odt",

    "xls",
    "xlsx",
    "ods",

    "ppt",
    "pptx",
    "odp"

];


/*
|--------------------------------------------------------------------------
| Check request
|--------------------------------------------------------------------------
*/

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    exit("POST request required.");

}


if (!isset($_FILES["file"])) {

    http_response_code(400);

    exit("No file uploaded.");

}


$file = $_FILES["file"];


if ($file["error"] !== UPLOAD_ERR_OK) {

    http_response_code(400);

    exit("Upload failed.");

}


if ($file["size"] > $maxFileSize) {

    http_response_code(400);

    exit("File is too large.");

}


/*
|--------------------------------------------------------------------------
| Extension
|--------------------------------------------------------------------------
*/

$originalName =
    basename($file["name"]);


$extension =
    strtolower(
        pathinfo(
            $originalName,
            PATHINFO_EXTENSION
        )
    );


if (
    !in_array(
        $extension,
        $allowedExtensions,
        true
    )
) {

    http_response_code(400);

    exit("Unsupported file format.");

}


/*
|--------------------------------------------------------------------------
| Create random working directory
|--------------------------------------------------------------------------
*/

$baseDir =
    dirname(__DIR__);


$inputBase =
    $baseDir . "/temp/input";


$outputBase =
    $baseDir . "/temp/output";


if (!is_dir($inputBase)) {

    mkdir(
        $inputBase,
        0755,
        true
    );

}


if (!is_dir($outputBase)) {

    mkdir(
        $outputBase,
        0755,
        true
    );

}


$jobId =
    bin2hex(
        random_bytes(16)
    );


$jobInput =
    $inputBase .
    "/" .
    $jobId;


$jobOutput =
    $outputBase .
    "/" .
    $jobId;


mkdir(
    $jobInput,
    0700,
    true
);


mkdir(
    $jobOutput,
    0700,
    true
);


/*
|--------------------------------------------------------------------------
| Generate safe filename
|--------------------------------------------------------------------------
*/

$inputFile =
    $jobInput .
    "/input." .
    $extension;


if (
    !move_uploaded_file(
        $file["tmp_name"],
        $inputFile
    )
) {

    cleanup(
        $jobInput,
        $jobOutput
    );

    http_response_code(500);

    exit("Unable to store uploaded file.");

}


/*
|--------------------------------------------------------------------------
| LibreOffice
|--------------------------------------------------------------------------
|
| Depending on your server the executable may be:
|
| libreoffice
| /usr/bin/libreoffice
| /usr/local/bin/libreoffice
|
|--------------------------------------------------------------------------
*/

$libreOffice =
    "libreoffice";


$command =
    $libreOffice .
    " --headless " .
    " --convert-to pdf " .
    " --outdir " .
    escapeshellarg($jobOutput) .
    " " .
    escapeshellarg($inputFile) .
    " 2>&1";


$output = [];

$returnCode = 0;


exec(
    $command,
    $output,
    $returnCode
);


/*
|--------------------------------------------------------------------------
| Find generated PDF
|--------------------------------------------------------------------------
*/

$pdfFile =
    $jobOutput .
    "/input.pdf";


if (
    $returnCode !== 0 ||
    !file_exists($pdfFile)
) {

    cleanup(
        $jobInput,
        $jobOutput
    );


    http_response_code(500);


    echo "Office conversion failed.";

    if (!empty($output)) {

        echo "\n";

        echo implode(
            "\n",
            $output
        );

    }

    exit;

}


/*
|--------------------------------------------------------------------------
| Send PDF
|--------------------------------------------------------------------------
*/

header(
    "Content-Type: application/pdf"
);


header(
    "Content-Disposition: attachment; filename=\"converted.pdf\""
);


header(
    "Content-Length: " .
    filesize($pdfFile)
);


readfile($pdfFile);


/*
|--------------------------------------------------------------------------
| Cleanup
|--------------------------------------------------------------------------
*/

cleanup(
    $jobInput,
    $jobOutput
);


function cleanup(
    $inputDir,
    $outputDir
) {

    deleteDirectory($inputDir);

    deleteDirectory($outputDir);

}


function deleteDirectory($directory) {

    if (!is_dir($directory)) {
        return;
    }


    $items =
        scandir($directory);


    foreach ($items as $item) {

        if (
            $item === "." ||
            $item === ".."
        ) {
            continue;
        }


        $path =
            $directory .
            DIRECTORY_SEPARATOR .
            $item;


        if (is_dir($path)) {

            deleteDirectory($path);

        }

        else {

            @unlink($path);

        }

    }


    @rmdir($directory);

}
?>

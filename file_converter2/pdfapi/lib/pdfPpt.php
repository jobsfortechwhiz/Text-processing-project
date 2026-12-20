<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/vendor2/autoload.php';
require_once __DIR__ . '/PptxSanitizer.php';

use Aspose\Slides\Cloud\Sdk\Api\Configuration;
use Aspose\Slides\Cloud\Sdk\Api\SlidesApi;
use Aspose\Slides\Cloud\Sdk\Model\ExportFormat;

class PdfPpt
{
    private SlidesApi $api;

    public function __construct(array $config)
    {
        if (empty($config['client_id']) || empty($config['client_secret'])) {
            throw new RuntimeException('Aspose credentials are missing.');
        }

        $configuration = new Configuration();
        $configuration->setAppSid($config['client_id']);
        $configuration->setAppKey($config['client_secret']);

        $this->api = new SlidesApi(null, $configuration);
    }

    public function convert(string $pdfPath): string
    {
        if (!is_file($pdfPath) || !is_readable($pdfPath)) {
            throw new RuntimeException('PDF file not found or not readable.');
        }

        // Validate the PDF signature before sending it to Aspose.
        $signature = file_get_contents($pdfPath, false, null, 0, 5);
        if ($signature !== '%PDF-') {
            throw new RuntimeException('The supplied file is not a valid PDF.');
        }

        $stream = fopen($pdfPath, 'rb');
        if ($stream === false) {
            throw new RuntimeException('Unable to open the PDF file.');
        }

        $presentationName = 'pdf_import_' .
            bin2hex(random_bytes(12)) . '.pptx';

        try {
            // Correct Cloud API operation: POST /slides/{name}/fromPdf.
            // Do not use SlidesApi::convert() for this import operation.
            rewind($stream);

            $importResponse = $this->api->importFromPdf(
                $presentationName,
                $stream,
                null, // PdfImportOptions
                null, // password
                null, // folder
                null  // storage
            );
        } catch (Throwable $e) {
            error_log(
                'Aspose PDF import failed: ' .
                get_class($e) . ': ' . $e->getMessage()
            );
            throw new RuntimeException(
                'Aspose could not import the PDF: ' . $e->getMessage(),
                0,
                $e
            );
        } finally {
            if (is_resource($stream)) {
                fclose($stream);
            }
        }

        try {
            // importFromPdf creates a presentation in Aspose Cloud storage.
            // Download that presentation as PPTX.
            $result = $this->api->downloadPresentation(
                $presentationName,
                ExportFormat::PPTX
            );
        } catch (Throwable $e) {
            error_log(
                'Aspose PPTX download failed: ' .
                get_class($e) . ': ' . $e->getMessage()
            );
            throw new RuntimeException(
                'Aspose could not download the imported presentation: ' .
                $e->getMessage(),
                0,
                $e
            );
        }

        if (!$result instanceof SplFileObject) {
            throw new RuntimeException(
                'Aspose returned an unexpected PPTX response.'
            );
        }

        $resultPath = $result->getRealPath();
        if (!$resultPath || !is_file($resultPath) || !is_readable($resultPath)) {
            $resultPath = $result->getPathname();
        }

        if (!is_file($resultPath) || !is_readable($resultPath)) {
            throw new RuntimeException('The generated PPTX file was not found.');
        }

        // ROOT CAUSE FIX:
        // The supplied generated PPTX included embedded .fntdata font parts.
        // PowerPoint asked to repair it; after removing those font parts,
        // the same package opened as a normal 3-slide presentation.
        PptxSanitizer::removeEmbeddedFonts($resultPath);

        $content = file_get_contents($resultPath);
        if ($content === false || strlen($content) < 100) {
            throw new RuntimeException('The generated PPTX is empty or incomplete.');
        }

        // Final package check before returning it to the browser.
        $checkPath = tempnam(sys_get_temp_dir(), 'pptx_check_');
        if ($checkPath === false) {
            throw new RuntimeException('Could not create a PPTX validation file.');
        }

        try {
            if (file_put_contents($checkPath, $content) === false) {
                throw new RuntimeException('Could not write the PPTX validation file.');
            }

            $zip = new ZipArchive();
            if ($zip->open($checkPath) !== true) {
                throw new RuntimeException('Aspose returned an invalid PPTX package.');
            }

            $hasPresentation = $zip->locateName('ppt/presentation.xml') !== false;
            $slideCount = 0;

            for ($i = 0; $i < $zip->numFiles; $i++) {
                $entry = $zip->getNameIndex($i);
                if (
                    is_string($entry) &&
                    preg_match('~^ppt/slides/slide[0-9]+\.xml$~', $entry)
                ) {
                    $slideCount++;
                }
            }

            $zip->close();

            if (!$hasPresentation || $slideCount < 1) {
                throw new RuntimeException(
                    'The generated PPTX does not contain a valid presentation and slides.'
                );
            }
        } finally {
            @unlink($checkPath);
        }

        return $content;
    }
}

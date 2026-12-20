<?php
declare(strict_types=1);

require_once dirname(__DIR__, 2) . '/vendor2/autoload.php';

use Aspose\Words\WordsApi;
use Aspose\Words\Model\Requests\ConvertDocumentRequest;

class PdfWord
{
    private WordsApi $api;

    public function __construct(array $config)
    {
        $this->api = new WordsApi(
            $config['client_id'],
            $config['client_secret']
        );
    }

    public function convert(string $pdfPath): string
    {
        if (!is_file($pdfPath)) {
            throw new RuntimeException('PDF file does not exist.');
        }

        // Convert the uploaded PDF into DOCX.
        $request = new ConvertDocumentRequest(
            $pdfPath,
            'docx',
            null,
            null,
            null,
            null,
            null,
            null,
            null
        );

        $result = $this->api->convertDocument($request);

        // The SDK returns the converted document as a temporary file.
        if ($result instanceof SplFileObject) {
            $result->rewind();
            $content = $result->fread($result->getSize());
        } elseif (is_string($result)) {
            $content = $result;
        } else {
            throw new RuntimeException(
                'Unexpected response received from Aspose.'
            );
        }

     if ($content === '') {
    throw new RuntimeException('Aspose returned an empty DOCX.');
}

error_log('===== PDFWORD DIAGNOSTIC RUNNING =====');

error_log('ASPOSE DOCX SIZE: ' . strlen($content));

error_log(
    'ASPOSE DOCX FIRST BYTES: ' .
    bin2hex(substr($content, 0, 16))
);

error_log(
    'ASPOSE DOCX LAST BYTES: ' .
    bin2hex(substr($content, -32))
);

error_log('===== PDFWORD.PHP RETURNING =====');

error_log(
    'PDFWORD FIRST BYTES: ' .
    bin2hex(substr($content, 0, 16))
);

error_log(
    'PDFWORD CONTENT LENGTH: ' .
    strlen($content)
);

return $content;
    }
}
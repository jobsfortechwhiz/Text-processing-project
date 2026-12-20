
<?php

// Load private credentials stored outside the project directory.
$secretsFile = dirname(__DIR__, 3)
    . '/private/aspose-secrets.php';

if (!is_file($secretsFile)) {
    throw new RuntimeException(
        'Aspose credentials file was not found.'
    );
}

$secrets = require $secretsFile;

return [
    // Aspose credentials
    'client_id' => $secrets['client_id'] ?? '',
    'client_secret' => $secrets['client_secret'] ?? '',

    // Application settings
    'max_upload_mb' => 512,

    'allowed_origin' =>
        'https://YOUR-GITHUB-USERNAME.github.io'
];

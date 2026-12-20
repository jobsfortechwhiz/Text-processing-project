<?php
declare(strict_types=1);

/**
 * Removes embedded font payloads from a PPTX without editing the source ZIP
 * in place. A new archive is built beside the source and then swapped in.
 *
 * This avoids Windows ZipArchive::close() failing while replacing the
 * original archive with its temporary file.
 */
final class PptxSanitizer
{
    public static function removeEmbeddedFonts(string $pptxPath): bool
    {
        if (!is_file($pptxPath) || !is_readable($pptxPath)) {
            throw new RuntimeException('PPTX file is not readable for sanitization.');
        }

        if (!class_exists(ZipArchive::class)) {
            throw new RuntimeException('PHP ZipArchive extension is required.');
        }

        $source = new ZipArchive();
        $openResult = $source->open($pptxPath, ZipArchive::RDONLY);

        if ($openResult !== true) {
            throw new RuntimeException(
                'Could not open generated PPTX. ZipArchive code: ' . (string)$openResult
            );
        }

        $entries = [];
        $changed = false;

        try {
            for ($i = 0; $i < $source->numFiles; $i++) {
                $stat = $source->statIndex($i);
                if (!is_array($stat) || !isset($stat['name'])) {
                    throw new RuntimeException('Could not read a PPTX ZIP entry.');
                }

                $name = (string)$stat['name'];

                // Skip embedded font payloads.
                if (preg_match('~(^|/)fonts/[^/]+\.fntdata$~i', $name)) {
                    $changed = true;
                    continue;
                }

                $contents = $source->getFromIndex($i);
                if ($contents === false) {
                    throw new RuntimeException('Could not read PPTX entry: ' . $name);
                }

                $entries[] = [
                    'name' => $name,
                    'contents' => $contents,
                    'is_dir' => str_ends_with($name, '/'),
                    'mtime' => $stat['mtime'] ?? null,
                    'comp_method' => $stat['comp_method'] ?? ZipArchive::CM_DEFAULT,
                ];
            }
        } finally {
            if (!$source->close()) {
                throw new RuntimeException('Could not close the source PPTX archive.');
            }
        }

        $byName = [];
        foreach ($entries as $entry) {
            $byName[$entry['name']] = $entry['contents'];
        }

        if (!isset($byName['ppt/presentation.xml'])) {
            throw new RuntimeException('Invalid PPTX: ppt/presentation.xml is missing.');
        }

        // Remove embedded font declarations and embedding flags.
        $presentation = $byName['ppt/presentation.xml'];
        $cleanPresentation = preg_replace(
            '~<(?:(?:[A-Za-z_][A-Za-z0-9_.-]*):)?embeddedFontLst\b[^>]*>.*?</(?:(?:[A-Za-z_][A-Za-z0-9_.-]*):)?embeddedFontLst>~s',
            '',
            $presentation,
            -1,
            $removedFontLists
        );

        if (!is_string($cleanPresentation)) {
            throw new RuntimeException('Could not process ppt/presentation.xml.');
        }

        $cleanPresentation = preg_replace(
            '~\s+(?:embedTrueTypeFonts|saveSubsetFonts)="[^"]*"~',
            '',
            $cleanPresentation
        );

        if (!is_string($cleanPresentation)) {
            throw new RuntimeException('Could not remove font embedding flags.');
        }

        if ($cleanPresentation !== $presentation) {
            $byName['ppt/presentation.xml'] = $cleanPresentation;
            $changed = true;
        }

        // Remove relationships targeting embedded font data.
        $relsPath = 'ppt/_rels/presentation.xml.rels';
        if (isset($byName[$relsPath])) {
            $rels = $byName[$relsPath];
            $cleanRels = preg_replace_callback(
                '~<Relationship\b[^>]*/\s*>~i',
                static function (array $match): string {
                    $tag = $match[0];
                    $fontType = preg_match(
                        '~\bType=["\'][^"\']*/font["\']~i',
                        $tag
                    ) === 1;
                    $fontTarget = preg_match(
                        '~\bTarget=["\'][^"\']*\.fntdata["\']~i',
                        $tag
                    ) === 1;

                    return ($fontType || $fontTarget) ? '' : $tag;
                },
                $rels
            );

            if (!is_string($cleanRels)) {
                throw new RuntimeException('Could not process presentation relationships.');
            }

            if ($cleanRels !== $rels) {
                $byName[$relsPath] = $cleanRels;
                $changed = true;
            }
        }

        // Remove the content-type declaration for .fntdata.
        $typesPath = '[Content_Types].xml';
        if (isset($byName[$typesPath])) {
            $types = $byName[$typesPath];
            $cleanTypes = preg_replace(
                '~<Default\b(?=[^>]*\bExtension=["\']fntdata["\'])[^>]*/\s*>~i',
                '',
                $types
            );

            if (!is_string($cleanTypes)) {
                throw new RuntimeException('Could not process PPTX content types.');
            }

            if ($cleanTypes !== $types) {
                $byName[$typesPath] = $cleanTypes;
                $changed = true;
            }
        }

        if (!$changed) {
            // Still validate the existing archive; no rewrite is needed.
            self::validatePackage($pptxPath);
            return false;
        }

        $directory = dirname($pptxPath);
        $tempPath = tempnam($directory, 'pptx_clean_');

        if ($tempPath === false) {
            throw new RuntimeException(
                'Could not create a temporary PPTX in the output directory.'
            );
        }

        $output = new ZipArchive();
        $outputOpen = $output->open(
            $tempPath,
            ZipArchive::CREATE | ZipArchive::OVERWRITE
        );

        if ($outputOpen !== true) {
            @unlink($tempPath);
            throw new RuntimeException(
                'Could not create sanitized PPTX archive. ZipArchive code: ' .
                (string)$outputOpen
            );
        }

        $outputClosed = false;

        try {
            foreach ($entries as $entry) {
                $name = $entry['name'];

                // The rewritten entries come from the modified map.
                $contents = $byName[$name] ?? null;
                if (!is_string($contents)) {
                    continue;
                }

                if ($entry['is_dir']) {
                    if (!$output->addEmptyDir(rtrim($name, '/'))) {
                        throw new RuntimeException('Could not add PPTX directory: ' . $name);
                    }
                } else {
                    if (!$output->addFromString($name, $contents)) {
                        throw new RuntimeException('Could not write PPTX entry: ' . $name);
                    }
                }
            }

            if (!$output->close()) {
                $outputClosed = true; // close was attempted; do not call it again
                throw new RuntimeException('Could not finish writing sanitized PPTX archive.');
            }
            $outputClosed = true;
        } catch (Throwable $e) {
            if (!$outputClosed) {
                // One close attempt only. Preserve the original exception.
                try {
                    $output->close();
                } catch (Throwable $ignored) {
                }
            }
            @unlink($tempPath);
            throw $e;
        }

        try {
            self::validatePackage($tempPath);

            // Swap through a backup because Windows rename() cannot replace
            // an existing destination file reliably.
            $backupPath = $pptxPath . '.before_font_cleanup_' . bin2hex(random_bytes(5));

            if (!@rename($pptxPath, $backupPath)) {
                throw new RuntimeException(
                    'Sanitized PPTX was created, but Windows could not move the original file. ' .
                    'Check whether the PPTX is open or locked by antivirus/indexing software.'
                );
            }

            if (!@rename($tempPath, $pptxPath)) {
                @rename($backupPath, $pptxPath);
                throw new RuntimeException(
                    'Could not install the sanitized PPTX. The original file was restored.'
                );
            }

            @unlink($backupPath);
        } catch (Throwable $e) {
            @unlink($tempPath);
            throw $e;
        }

        self::validatePackage($pptxPath);
        return true;
    }

    private static function validatePackage(string $path): void
    {
        $check = new ZipArchive();
        $opened = $check->open($path, ZipArchive::RDONLY);

        if ($opened !== true) {
            throw new RuntimeException(
                'PPTX ZIP validation failed. ZipArchive code: ' . (string)$opened
            );
        }

        try {
            if ($check->locateName('ppt/presentation.xml') === false) {
                throw new RuntimeException('PPTX is missing ppt/presentation.xml.');
            }

            $hasSlide = false;
            for ($i = 0; $i < $check->numFiles; $i++) {
                $name = $check->getNameIndex($i);

                if (
                    is_string($name) &&
                    preg_match('~^ppt/slides/slide[0-9]+\.xml$~', $name)
                ) {
                    $hasSlide = true;
                }

                if (
                    is_string($name) &&
                    preg_match('~(^|/)fonts/[^/]+\.fntdata$~i', $name)
                ) {
                    throw new RuntimeException('Embedded font payload remains in sanitized PPTX.');
                }
            }

            if (!$hasSlide) {
                throw new RuntimeException('PPTX does not contain any slide XML files.');
            }
        } finally {
            if (!$check->close()) {
                throw new RuntimeException('Could not close PPTX validation archive.');
            }
        }
    }
}
